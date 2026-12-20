"""Continuity Validation Engine: lore, characters, timeline, routes, choices, quests & achievements."""

from __future__ import annotations

import json
import re
import uuid
from dataclasses import dataclass, field
from typing import Any

from ..achievements.engine import AchievementEngine
from ..db.connection import DatabaseManager, utc_now_iso
from ..models import ValidationSeverity
from ..quests.engine import QuestEngine
from ..story.engine import StoryEngine

_FLAG_REF_RE = re.compile(r"^flag:([A-Za-z0-9_.:-]+)")


@dataclass
class ValidationFinding:
    severity: ValidationSeverity
    category: str
    code: str
    message: str
    subject_id: str | None = None
    details: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "severity": self.severity.value,
            "category": self.category,
            "code": self.code,
            "message": self.message,
            "subject_id": self.subject_id,
            "details": self.details,
        }


@dataclass
class ValidationReportResult:
    report_id: str
    subject_type: str
    subject_id: str
    passed: bool
    error_count: int
    warning_count: int
    info_count: int
    escalate_to_director: bool
    findings: list[ValidationFinding] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "report_id": self.report_id,
            "subject_type": self.subject_type,
            "subject_id": self.subject_id,
            "passed": self.passed,
            "error_count": self.error_count,
            "warning_count": self.warning_count,
            "info_count": self.info_count,
            "escalate_to_director": self.escalate_to_director,
            "findings": [f.to_dict() for f in self.findings],
        }


class ContinuityValidator:
    """Audits canon consistency, story graphs, choices, quests, and achievements without silent conflict fixes."""

    def __init__(self, db: DatabaseManager) -> None:
        self.db = db

    def validate_project(
        self,
        *,
        subject_type: str = "project",
        subject_id: str = "global",
        actor: str = "CONTINUITY_EDITOR",
    ) -> ValidationReportResult:
        """Run all continuity, canon, graph, quest, and achievement checks and persist ValidationReport."""
        findings: list[ValidationFinding] = []
        story_engine = StoryEngine(self.db)
        quest_engine = QuestEngine(self.db)
        ach_engine = AchievementEngine(self.db)

        with self.db.connect() as conn:
            # 1. Canon Conflicts & Duplicate Entities (NEVER resolved silently)
            conflict_rows = conn.execute(
                "SELECT entity_id, name, source_path FROM knowledge_entities WHERE classification = 'CONFLICT'"
            ).fetchall()
            for r in conflict_rows:
                findings.append(
                    ValidationFinding(
                        severity=ValidationSeverity.ERROR,
                        category="canon",
                        code="CANON_CONFLICT_UNRESOLVED",
                        message=f"Entity '{r['name']}' is marked CONFLICT and requires Creative Director resolution.",
                        subject_id=r["entity_id"],
                        details={"source_path": r["source_path"]},
                    )
                )

            dup_rows = conn.execute(
                """
                SELECT duplicate_group_id, COUNT(*) AS cnt, GROUP_CONCAT(source_path, ', ') AS paths
                FROM knowledge_entities
                WHERE duplicate_group_id IS NOT NULL
                GROUP BY duplicate_group_id
                """
            ).fetchall()
            for r in dup_rows:
                findings.append(
                    ValidationFinding(
                        severity=ValidationSeverity.WARNING,
                        category="lore",
                        code="DUPLICATE_ENTITY_CLUSTER",
                        message=f"Duplicate entity cluster ({r['cnt']} notes): {r['paths']}",
                        subject_id=r["duplicate_group_id"],
                    )
                )

            # 2. Unresolved Lore Wikilinks
            unresolved_cnt = conn.execute(
                "SELECT COUNT(*) AS c FROM entity_relationships WHERE to_entity_id IS NULL"
            ).fetchone()["c"]
            if unresolved_cnt > 0:
                findings.append(
                    ValidationFinding(
                        severity=ValidationSeverity.INFO,
                        category="lore",
                        code="UNRESOLVED_WIKILINKS",
                        message=f"{unresolved_cnt} wikilink reference(s) do not currently resolve to an indexed Vault note.",
                    )
                )

            # Collect known IDs for referential integrity checks
            char_ids = {r["character_id"] for r in conn.execute("SELECT character_id FROM characters").fetchall()}
            chapter_ids = {r["chapter_id"] for r in conn.execute("SELECT chapter_id FROM chapters").fetchall()}
            scene_ids = {r["scene_id"] for r in conn.execute("SELECT scene_id FROM scenes").fetchall()}
            route_ids = {r["route_id"] for r in conn.execute("SELECT route_id FROM routes").fetchall()}
            flag_keys = {r["flag_key"] for r in conn.execute("SELECT flag_key FROM story_flags").fetchall()}
            quest_ids = {r["quest_id"] for r in conn.execute("SELECT quest_id FROM quests").fetchall()}

            # 3. Timeline / Chronology check on chapters
            for ch in conn.execute("SELECT chapter_id, title, timeline_marker FROM chapters").fetchall():
                if ch["timeline_marker"] == "UNKNOWN":
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.WARNING,
                            category="timeline",
                            code="MISSING_TIMELINE_MARKER",
                            message=f"Chapter '{ch['title']}' has timeline_marker='UNKNOWN'.",
                            subject_id=ch["chapter_id"],
                        )
                    )

            # 4. Scene transitions & conditions
            for sc in conn.execute(
                "SELECT scene_id, title, next_scene_id, conditions_json, unlock_requirements_json FROM scenes"
            ).fetchall():
                if sc["next_scene_id"] and sc["next_scene_id"] not in scene_ids:
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.ERROR,
                            category="route_continuity",
                            code="BROKEN_NEXT_SCENE",
                            message=f"Scene '{sc['scene_id']}' points to missing next_scene_id '{sc['next_scene_id']}'.",
                            subject_id=sc["scene_id"],
                        )
                    )
                for cond in json.loads(sc["conditions_json"] or "[]") + json.loads(
                    sc["unlock_requirements_json"] or "[]"
                ):
                    m = _FLAG_REF_RE.match(str(cond).strip())
                    if m and m.group(1) not in flag_keys:
                        findings.append(
                            ValidationFinding(
                                severity=ValidationSeverity.WARNING,
                                category="story_flags",
                                code="UNDECLARED_STORY_FLAG",
                                message=f"Scene '{sc['scene_id']}' references undeclared story flag '{m.group(1)}'.",
                                subject_id=sc["scene_id"],
                            )
                        )

            # 5. Dialogue character & condition checks
            for dlg in conn.execute(
                "SELECT dialogue_id, scene_id, speaker_type, character_id, conditions_json FROM dialogues"
            ).fetchall():
                if dlg["speaker_type"] == "character" and (
                    not dlg["character_id"] or dlg["character_id"] not in char_ids
                ):
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.ERROR,
                            category="character",
                            code="MISSING_DIALOGUE_CHARACTER",
                            message=f"Dialogue '{dlg['dialogue_id']}' references unknown character '{dlg['character_id']}'.",
                            subject_id=dlg["dialogue_id"],
                        )
                    )

            # 6. Choice target, route, flag & character delta checks
            for chc in conn.execute("SELECT * FROM choices").fetchall():
                if chc["next_scene_id"] and chc["next_scene_id"] not in scene_ids:
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.ERROR,
                            category="choices",
                            code="BROKEN_CHOICE_TARGET",
                            message=f"Choice '{chc['choice_id']}' jumps to missing scene '{chc['next_scene_id']}'.",
                            subject_id=chc["choice_id"],
                        )
                    )
                if chc["route_id"] and chc["route_id"] not in route_ids:
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.ERROR,
                            category="route_continuity",
                            code="BROKEN_CHOICE_ROUTE",
                            message=f"Choice '{chc['choice_id']}' locks missing route '{chc['route_id']}'.",
                            subject_id=chc["choice_id"],
                        )
                    )
                for fk in json.loads(chc["flags_delta_json"] or "{}").keys():
                    if fk not in flag_keys:
                        findings.append(
                            ValidationFinding(
                                severity=ValidationSeverity.WARNING,
                                category="story_flags",
                                code="UNDECLARED_CHOICE_FLAG",
                                message=f"Choice '{chc['choice_id']}' mutates undeclared flag '{fk}'.",
                                subject_id=chc["choice_id"],
                            )
                        )
                for cid in json.loads(chc["relationship_deltas_json"] or "{}").keys():
                    if cid not in char_ids:
                        findings.append(
                            ValidationFinding(
                                severity=ValidationSeverity.ERROR,
                                category="character",
                                code="UNKNOWN_RELATIONSHIP_CHARACTER",
                                message=f"Choice '{chc['choice_id']}' alters affinity for unknown character '{cid}'.",
                                subject_id=chc["choice_id"],
                            )
                        )

            # 7. False choice audit
            for fc in story_engine.detect_false_choices():
                findings.append(
                    ValidationFinding(
                        severity=ValidationSeverity.ERROR,
                        category="choices",
                        code="FALSE_CHOICE_DETECTED",
                        message=f"Scene '{fc['scene_id']}' has identical-outcome choices {fc['choice_ids']}.",
                        subject_id=fc["scene_id"],
                        details=fc,
                    )
                )

            # 8. Quest dependencies audit
            q_issues = quest_engine.detect_dependency_issues()
            for cyc in q_issues["cycles"]:
                findings.append(
                    ValidationFinding(
                        severity=ValidationSeverity.ERROR,
                        category="quests",
                        code="CIRCULAR_QUEST_DEPENDENCY",
                        message=f"Circular quest dependency detected: {' -> '.join(cyc)}",
                        subject_id=cyc[0],
                    )
                )
            for mp in q_issues["missing_prerequisites"]:
                findings.append(
                    ValidationFinding(
                        severity=ValidationSeverity.ERROR,
                        category="quests",
                        code="MISSING_QUEST_PREREQUISITE",
                        message=f"Quest '{mp['quest_id']}' requires missing quest '{mp['missing_prerequisite']}'.",
                        subject_id=mp["quest_id"],
                    )
                )

            # 9. Achievement chain & reference audit
            for cyc in ach_engine.detect_chain_cycles():
                findings.append(
                    ValidationFinding(
                        severity=ValidationSeverity.ERROR,
                        category="achievements",
                        code="CIRCULAR_ACHIEVEMENT_CHAIN",
                        message=f"Circular achievement chain detected: {' -> '.join(cyc)}",
                        subject_id=cyc[0],
                    )
                )
            for ach in ach_engine.list_achievements():
                if not ach["unlock_conditions"]:
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.WARNING,
                            category="achievements",
                            code="EMPTY_ACHIEVEMENT_CONDITIONS",
                            message=f"Achievement '{ach['achievement_id']}' has no unlock_conditions.",
                            subject_id=ach["achievement_id"],
                        )
                    )
                if ach["related_quest_id"] and ach["related_quest_id"] not in quest_ids:
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.ERROR,
                            category="achievements",
                            code="BROKEN_ACHIEVEMENT_QUEST",
                            message=f"Achievement '{ach['achievement_id']}' links missing quest '{ach['related_quest_id']}'.",
                            subject_id=ach["achievement_id"],
                        )
                    )
                if ach["related_chapter_id"] and ach["related_chapter_id"] not in chapter_ids:
                    findings.append(
                        ValidationFinding(
                            severity=ValidationSeverity.ERROR,
                            category="achievements",
                            code="BROKEN_ACHIEVEMENT_CHAPTER",
                            message=f"Achievement '{ach['achievement_id']}' links missing chapter '{ach['related_chapter_id']}'.",
                            subject_id=ach["achievement_id"],
                        )
                    )

        err_cnt = sum(1 for f in findings if f.severity == ValidationSeverity.ERROR)
        warn_cnt = sum(1 for f in findings if f.severity == ValidationSeverity.WARNING)
        info_cnt = sum(1 for f in findings if f.severity == ValidationSeverity.INFO)
        passed = err_cnt == 0
        report_id = f"val_{uuid.uuid4().hex[:10]}"

        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO validation_reports (
                    report_id, subject_type, subject_id, validator_agent,
                    error_count, warning_count, info_count, passed, findings_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    report_id,
                    subject_type,
                    subject_id,
                    actor,
                    err_cnt,
                    warn_cnt,
                    info_cnt,
                    1 if passed else 0,
                    json.dumps([f.to_dict() for f in findings], ensure_ascii=False),
                    utc_now_iso(),
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="CONTINUITY_VALIDATION",
                target_type=subject_type,
                target_id=report_id,
                details={"passed": passed, "errors": err_cnt, "warnings": warn_cnt, "infos": info_cnt},
            )

        return ValidationReportResult(
            report_id=report_id,
            subject_type=subject_type,
            subject_id=subject_id,
            passed=passed,
            error_count=err_cnt,
            warning_count=warn_cnt,
            info_count=info_cnt,
            escalate_to_director=(err_cnt > 0 or warn_cnt > 0),
            findings=findings,
        )
