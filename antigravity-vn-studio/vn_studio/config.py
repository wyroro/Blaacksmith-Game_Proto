"""Studio configuration management with strict path containment & validation."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any


class PathSecurityError(ValueError):
    """Raised when a path escapes its authorized root boundary."""


@dataclass
class VaultConfig:
    path: Path
    read_only: bool = True
    excluded_dirs: list[str] = field(default_factory=list)
    excluded_files: list[str] = field(default_factory=list)


@dataclass
class StorageConfig:
    db_path: Path
    drafts_dir: Path
    backups_dir: Path
    exports_dir: Path


@dataclass
class StudioDefaults:
    ui_language: str = "en"
    narrative_language: str = "en"
    ai_default_classification: str = "DRAFT"
    require_approval_for_vault_writes: bool = True


@dataclass
class StudioConfig:
    studio_root: Path
    project_name: str
    version: str
    vault: VaultConfig
    storage: StorageConfig
    defaults: StudioDefaults

    def ensure_studio_dirs(self) -> None:
        """Create internal studio data folders (never touches the Obsidian Vault)."""
        for directory in (
            self.storage.db_path.parent,
            self.storage.drafts_dir,
            self.storage.backups_dir,
            self.storage.exports_dir,
        ):
            directory.mkdir(parents=True, exist_ok=True)

    def resolve_safe_vault_path(self, relative_or_abs: str | Path) -> Path:
        """Resolve a path strictly inside the configured Obsidian Vault root."""
        return _resolve_within_root(self.vault.path, relative_or_abs, "Obsidian Vault")

    def resolve_safe_studio_path(self, relative_or_abs: str | Path) -> Path:
        """Resolve a path strictly inside the Studio workspace root."""
        return _resolve_within_root(self.studio_root, relative_or_abs, "Studio workspace")


def _resolve_within_root(root: Path, candidate: str | Path, label: str) -> Path:
    root_resolved = root.resolve()
    cand_path = Path(candidate)
    if not cand_path.is_absolute():
        cand_path = root_resolved / cand_path
    resolved = cand_path.resolve()
    try:
        resolved.relative_to(root_resolved)
    except ValueError as exc:
        raise PathSecurityError(
            f"Path '{candidate}' resolves outside authorized {label} root '{root_resolved}'."
        ) from exc
    return resolved


def load_config(
    config_path: str | Path | None = None,
    *,
    vault_path_override: str | Path | None = None,
    db_path_override: str | Path | None = None,
) -> StudioConfig:
    """Load Studio configuration from JSON with optional env or argument overrides.

    Never assumes a hardcoded Vault path when an override or config value is supplied.
    """
    default_root = Path(__file__).resolve().parent.parent
    cfg_file = Path(config_path) if config_path else default_root / "config" / "studio_config.json"
    if not cfg_file.exists():
        raise FileNotFoundError(f"Studio configuration file not found: {cfg_file}")

    raw: dict[str, Any] = json.loads(cfg_file.read_text(encoding="utf-8"))
    studio_root = cfg_file.resolve().parent.parent

    vault_raw = raw.get("vault", {})
    env_vault = os.environ.get("VN_STUDIO_VAULT_PATH")
    chosen_vault = vault_path_override or env_vault or vault_raw.get("path")
    if not chosen_vault:
        raise ValueError(
            "Obsidian Vault path is not configured. Set vault.path in studio_config.json or VN_STUDIO_VAULT_PATH."
        )

    vault_cfg = VaultConfig(
        path=Path(chosen_vault).resolve(),
        read_only=bool(vault_raw.get("read_only", True)),
        excluded_dirs=list(vault_raw.get("excluded_dirs", [])),
        excluded_files=list(vault_raw.get("excluded_files", [])),
    )

    storage_raw = raw.get("storage", {})

    def _studio_path(rel_or_abs: str | Path) -> Path:
        p = Path(rel_or_abs)
        return p.resolve() if p.is_absolute() else (studio_root / p).resolve()

    storage_cfg = StorageConfig(
        db_path=_studio_path(db_path_override or storage_raw.get("db_path", "data/studio.db")),
        drafts_dir=_studio_path(storage_raw.get("drafts_dir", "data/drafts")),
        backups_dir=_studio_path(storage_raw.get("backups_dir", "data/backups")),
        exports_dir=_studio_path(storage_raw.get("exports_dir", "data/exports")),
    )

    defaults_raw = raw.get("defaults", {})
    defaults_cfg = StudioDefaults(
        ui_language=str(defaults_raw.get("ui_language", "en")),
        narrative_language=str(defaults_raw.get("narrative_language", "en")),
        ai_default_classification=str(defaults_raw.get("ai_default_classification", "DRAFT")),
        require_approval_for_vault_writes=bool(
            defaults_raw.get("require_approval_for_vault_writes", True)
        ),
    )

    return StudioConfig(
        studio_root=studio_root,
        project_name=str(raw.get("project_name", "ANTIGRAVITY VN STUDIO")),
        version=str(raw.get("version", "0.1.0")),
        vault=vault_cfg,
        storage=storage_cfg,
        defaults=defaults_cfg,
    )
