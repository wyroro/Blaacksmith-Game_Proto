"""Mandatory Approval Workflow with Unified Diffs, SHA-256 Hash-Binding, File Backups & Rollback."""

from __future__ import annotations

import difflib
import hashlib
import shutil
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from ..agents.contracts import PermissionViolationError
from ..agents.definitions import AgentRole
from ..config import StudioConfig
from ..db.connection import DatabaseManager, utc_now_iso
from ..models import KnowledgeStatus, ProposalStatus
from ..validation.checker import ContinuityValidator

NEW_FILE_MARKER = "<NEW_FILE>"


class ApprovalWorkflowError(RuntimeError):
    """Raised on invalid proposal state transitions."""


class StaleProposalError(ApprovalWorkflowError):
    """Raised when the target Vault file changed after Creative Director review."""


def _sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _sha256_file(path: Path) -> str:
    if not path.exists():
        return NEW_FILE_MARKER
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _make_unified_diff(old_text: str, new_text: str, target_label: str) -> str:
    diff_lines = difflib.unified_diff(
        old_text.splitlines(keepends=True),
        new_text.splitlines(keepends=True),
        fromfile=f"a/{target_label}",
        tofile=f"b/{target_label}",
    )
    return "".join(diff_lines)


class ApprovalManager:
    """Enforces GENERATE -> VALIDATE -> PROPOSE -> REVIEW -> BACKUP -> APPLY -> VERIFY -> AUDIT LOG."""

    def __init__(self, config: StudioConfig, db: DatabaseManager) -> None:
        self.config = config
        self.db = db

    def create_proposal(
        self,
        *,
        title: str,
        proposal_type: str,
        author_agent: str,
        target_kind: str,
        target_path: str | None,
        proposed_content: str,
        parent_proposal_id: str | None = None,
        run_validation: bool = True,
    ) -> dict[str, Any]:
        """Create an isolated proposal bound to the exact SHA-256 of the current target file."""
        self.config.ensure_studio_dirs()
        proposal_id = f"prop_{uuid.uuid4().hex[:10]}"
        now = utc_now_iso()

        # Resolve target safely inside Vault if targeting a vault_note
        existing_text = ""
        target_sha = NEW_FILE_MARKER
        normalized_target = target_path

        if target_kind == "vault_note":
            if not target_path:
                raise ValueError("vault_note proposal requires a non-empty target_path.")
            resolved_target = self.config.resolve_safe_vault_path(target_path)
            normalized_target = resolved_target.relative_to(self.config.vault.path.resolve()).as_posix()
            if resolved_target.exists():
                existing_text = resolved_target.read_text(encoding="utf-8")
                target_sha = _sha256_file(resolved_target)

        source_sha = _sha256_text(proposed_content)
        diff_preview = _make_unified_diff(
            existing_text, proposed_content, normalized_target or f"{proposal_id}.md"
        )

        # Write isolated draft copy inside data/drafts/ (exact UTF-8 bytes, no OS newline translation)
        draft_file = self.config.storage.drafts_dir / f"{proposal_id}.md"
        draft_file.write_bytes(proposed_content.encode("utf-8"))

        # Validate continuity before moving to PENDING_REVIEW
        validation_report_id: str | None = None
        status = ProposalStatus.PENDING_REVIEW
        if run_validation:
            val_report = ContinuityValidator(self.db).validate_project(
                subject_type="proposal", subject_id=proposal_id
            )
            validation_report_id = val_report.report_id
            if not val_report.passed:
                status = ProposalStatus.DRAFT  # Blocked by Continuity ERRORs until resolved

        version_number = 1
        if parent_proposal_id:
            with self.db.connect() as conn:
                prow = conn.execute(
                    "SELECT version_number FROM proposals WHERE proposal_id = ?",
                    (parent_proposal_id,),
                ).fetchone()
                if prow:
                    version_number = int(prow["version_number"]) + 1

        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO proposals (
                    proposal_id, title, proposal_type, author_agent, target_kind, target_path,
                    source_sha256, target_sha256_at_review, draft_content_path, proposed_content,
                    diff_preview, classification, status, version_number, parent_proposal_id,
                    validation_report_id, backup_path, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
                """,
                (
                    proposal_id,
                    title,
                    proposal_type,
                    author_agent,
                    target_kind,
                    normalized_target,
                    source_sha,
                    target_sha,
                    str(draft_file),
                    proposed_content,
                    diff_preview,
                    KnowledgeStatus.PROPOSED.value,
                    status.value,
                    version_number,
                    parent_proposal_id,
                    validation_report_id,
                    now,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=author_agent,
                action="PROPOSAL_CREATED",
                target_type="proposal",
                target_id=proposal_id,
                details={
                    "target_kind": target_kind,
                    "target_path": normalized_target,
                    "status": status.value,
                    "target_sha256_at_review": target_sha,
                    "validation_report_id": validation_report_id,
                },
            )

        return self.get_proposal(proposal_id)  # type: ignore[return-value]

    def review_proposal(
        self,
        proposal_id: str,
        *,
        decision: str,
        reviewer: str = "Creative Director",
        notes: str = "",
    ) -> dict[str, Any]:
        """Record Creative Director decision (APPROVED / REJECTED / REVISION_REQUESTED).

        Hard-blocks any AI specialist agent from self-approving proposals!
        """
        agent_names = {r.value for r in AgentRole}
        if reviewer.strip().upper() in agent_names:
            raise PermissionViolationError(
                f"AI agent '{reviewer}' cannot approve or review proposals. "
                "Only the human Creative Director holds approval authority."
            )

        decision_upper = decision.strip().upper()
        if decision_upper not in {"APPROVED", "REJECTED", "REVISION_REQUESTED"}:
            raise ValueError(f"Unsupported review decision: {decision}")

        proposal = self.get_proposal(proposal_id)
        if not proposal:
            raise KeyError(f"Proposal not found: {proposal_id}")
        if proposal["status"] in {ProposalStatus.APPLIED.value, ProposalStatus.ROLLED_BACK.value}:
            raise ApprovalWorkflowError(f"Proposal '{proposal_id}' is already '{proposal['status']}'.")

        # Re-check target hash at approval moment so review is bound to exact current target
        if proposal["target_kind"] == "vault_note" and proposal["target_path"]:
            resolved_target = self.config.resolve_safe_vault_path(proposal["target_path"])
            live_sha = _sha256_file(resolved_target)
            if live_sha != proposal["target_sha256_at_review"]:
                self._invalidate_stale(proposal_id, live_sha, reviewer)
                raise StaleProposalError(
                    f"Target Vault file '{proposal['target_path']}' changed before review completed. "
                    "Proposal invalidated; create a fresh proposal against the latest file version."
                )

        approval_id = f"apr_{uuid.uuid4().hex[:10]}"
        now = utc_now_iso()
        new_classification = (
            KnowledgeStatus.APPROVED.value
            if decision_upper == "APPROVED"
            else proposal["classification"]
        )

        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO approvals (
                    approval_id, proposal_id, decision, reviewer, notes,
                    reviewed_source_sha256, reviewed_target_sha256, decided_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    approval_id,
                    proposal_id,
                    decision_upper,
                    reviewer,
                    notes,
                    proposal["source_sha256"],
                    proposal["target_sha256_at_review"],
                    now,
                ),
            )
            conn.execute(
                """
                UPDATE proposals
                SET status = ?, classification = ?, updated_at = ?
                WHERE proposal_id = ?
                """,
                (decision_upper, new_classification, now, proposal_id),
            )
            self.db.record_audit(
                conn,
                actor=reviewer,
                action=f"PROPOSAL_{decision_upper}",
                target_type="proposal",
                target_id=proposal_id,
                details={"approval_id": approval_id, "notes": notes},
            )

        return self.get_proposal(proposal_id)  # type: ignore[return-value]

    def apply_proposal(
        self,
        proposal_id: str,
        *,
        executor: str = "Creative Director",
    ) -> dict[str, Any]:
        """Apply an APPROVED proposal after SHA-256 freshness check, file backup, write & hash verify."""
        proposal = self.get_proposal(proposal_id)
        if not proposal:
            raise KeyError(f"Proposal not found: {proposal_id}")
        if proposal["status"] != ProposalStatus.APPROVED.value:
            raise ApprovalWorkflowError(
                f"Cannot apply proposal '{proposal_id}' with status '{proposal['status']}'. "
                "Explicit Creative Director APPROVAL is mandatory."
            )

        with self.db.connect() as conn:
            apr = conn.execute(
                "SELECT * FROM approvals WHERE proposal_id = ? AND decision = 'APPROVED' ORDER BY decided_at DESC LIMIT 1",
                (proposal_id,),
            ).fetchone()
            if not apr:
                raise ApprovalWorkflowError("Missing verified Creative Director approval record.")

        backup_path_str: str | None = None
        if proposal["target_kind"] == "vault_note":
            if not proposal["target_path"]:
                raise ApprovalWorkflowError("Missing target_path on vault_note proposal.")
            resolved_target = self.config.resolve_safe_vault_path(proposal["target_path"])
            live_sha = _sha256_file(resolved_target)

            # MANDATORY STALENESS CHECK: invalidate if target changed after review!
            if live_sha != proposal["target_sha256_at_review"]:
                self._invalidate_stale(proposal_id, live_sha, executor)
                raise StaleProposalError(
                    f"Target '{proposal['target_path']}' was modified after review "
                    f"(expected {proposal['target_sha256_at_review']}, found {live_sha}). "
                    "Approval invalidated; request a new Creative Director review."
                )

            # BACKUP existing file before any write
            if resolved_target.exists():
                ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
                self.config.storage.backups_dir.mkdir(parents=True, exist_ok=True)
                backup_file = self.config.storage.backups_dir / f"{proposal_id}_{ts}_{resolved_target.name}"
                shutil.copy2(resolved_target, backup_file)
                backup_path_str = str(backup_file)
            else:
                resolved_target.parent.mkdir(parents=True, exist_ok=True)

            # APPLY write (exact UTF-8 bytes so post-write SHA-256 verification is byte-exact on all OSes)
            resolved_target.write_bytes(proposal["proposed_content"].encode("utf-8"))

            # VERIFY written bytes match exact reviewed source_sha256
            written_sha = _sha256_file(resolved_target)
            if written_sha != proposal["source_sha256"]:
                raise ApprovalWorkflowError(
                    f"Post-write verification failed for '{resolved_target}': hash mismatch."
                )

        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                UPDATE proposals
                SET status = ?, backup_path = ?, updated_at = ?
                WHERE proposal_id = ?
                """,
                (ProposalStatus.APPLIED.value, backup_path_str, now, proposal_id),
            )
            self.db.record_audit(
                conn,
                actor=executor,
                action="PROPOSAL_APPLIED",
                target_type="proposal",
                target_id=proposal_id,
                details={
                    "target_path": proposal["target_path"],
                    "backup_path": backup_path_str,
                    "verified_sha256": proposal["source_sha256"],
                },
            )

        return self.get_proposal(proposal_id)  # type: ignore[return-value]

    def rollback_proposal(
        self,
        proposal_id: str,
        *,
        executor: str = "Creative Director",
    ) -> dict[str, Any]:
        """Restore the exact file-level backup created prior to applying a vault_note proposal."""
        proposal = self.get_proposal(proposal_id)
        if not proposal:
            raise KeyError(f"Proposal not found: {proposal_id}")
        if proposal["status"] != ProposalStatus.APPLIED.value:
            raise ApprovalWorkflowError(
                f"Cannot rollback proposal '{proposal_id}' with status '{proposal['status']}'."
            )

        if proposal["target_kind"] == "vault_note" and proposal["target_path"]:
            resolved_target = self.config.resolve_safe_vault_path(proposal["target_path"])
            if proposal["backup_path"]:
                backup_file = Path(proposal["backup_path"])
                if not backup_file.exists():
                    raise FileNotFoundError(f"Backup file missing: {backup_file}")
                shutil.copy2(backup_file, resolved_target)
                restored_sha = _sha256_file(resolved_target)
                if restored_sha != proposal["target_sha256_at_review"]:
                    raise ApprovalWorkflowError("Rollback verification failed: restored hash mismatch.")
            elif proposal["target_sha256_at_review"] == NEW_FILE_MARKER:
                # Only remove newly created file if it still matches what we applied
                if resolved_target.exists() and _sha256_file(resolved_target) == proposal["source_sha256"]:
                    resolved_target.unlink()

        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                "UPDATE proposals SET status = ?, updated_at = ? WHERE proposal_id = ?",
                (ProposalStatus.ROLLED_BACK.value, now, proposal_id),
            )
            self.db.record_audit(
                conn,
                actor=executor,
                action="PROPOSAL_ROLLED_BACK",
                target_type="proposal",
                target_id=proposal_id,
                details={"target_path": proposal["target_path"], "backup_path": proposal["backup_path"]},
            )
        return self.get_proposal(proposal_id)  # type: ignore[return-value]

    def _invalidate_stale(self, proposal_id: str, live_sha: str, actor: str) -> None:
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                "UPDATE proposals SET status = ?, updated_at = ? WHERE proposal_id = ?",
                (ProposalStatus.STALE_INVALIDATED.value, now, proposal_id),
            )
            conn.execute(
                """
                INSERT INTO approvals (
                    approval_id, proposal_id, decision, reviewer, notes,
                    reviewed_target_sha256, decided_at
                ) VALUES (?, ?, 'INVALIDATED', ?, ?, ?, ?)
                """,
                (
                    f"apr_{uuid.uuid4().hex[:10]}",
                    proposal_id,
                    actor,
                    f"Target hash changed to {live_sha}; approval automatically invalidated.",
                    live_sha,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="PROPOSAL_STALE_INVALIDATED",
                target_type="proposal",
                target_id=proposal_id,
                details={"live_target_sha256": live_sha},
            )

    def get_proposal(self, proposal_id: str) -> dict[str, Any] | None:
        with self.db.connect() as conn:
            row = conn.execute(
                "SELECT * FROM proposals WHERE proposal_id = ?", (proposal_id,)
            ).fetchone()
            if not row:
                return None
            approvals = [
                dict(a)
                for a in conn.execute(
                    "SELECT * FROM approvals WHERE proposal_id = ? ORDER BY decided_at DESC",
                    (proposal_id,),
                ).fetchall()
            ]
        d = dict(row)
        d["approvals"] = approvals
        return d

    def list_proposals(self, status: str | None = None) -> list[dict[str, Any]]:
        with self.db.connect() as conn:
            if status:
                rows = conn.execute(
                    "SELECT * FROM proposals WHERE status = ? ORDER BY updated_at DESC", (status,)
                ).fetchall()
            else:
                rows = conn.execute("SELECT * FROM proposals ORDER BY updated_at DESC").fetchall()
        return [dict(r) for r in rows]
