"""Read-only Obsidian Vault connector with incremental change detection."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

from ..config import StudioConfig
from ..models import ParsedMarkdownNote
from .parser import parse_markdown_file


@dataclass
class VaultScanDiff:
    notes: list[ParsedMarkdownNote] = field(default_factory=list)
    added: list[str] = field(default_factory=list)
    modified: list[str] = field(default_factory=list)
    unchanged: list[str] = field(default_factory=list)
    removed: list[str] = field(default_factory=list)
    parse_errors: list[dict[str, str]] = field(default_factory=list)


class ObsidianVaultConnector:
    """Strictly READ-ONLY connector for scanning and parsing an Obsidian Vault."""

    def __init__(self, config: StudioConfig) -> None:
        self.config = config
        self.vault_path: Path = config.vault.path
        self.excluded_dirs: set[str] = {d.lower() for d in config.vault.excluded_dirs}
        self.excluded_files: set[str] = {f.lower() for f in config.vault.excluded_files}

    def validate_vault(self) -> dict[str, object]:
        """Inspect Vault presence without modifying any files."""
        exists = self.vault_path.exists() and self.vault_path.is_dir()
        has_obsidian = exists and (self.vault_path / ".obsidian").is_dir()
        return {
            "vault_path": str(self.vault_path),
            "exists": exists,
            "has_obsidian_dir": has_obsidian,
            "read_only": self.config.vault.read_only,
        }

    def discover_markdown_files(self) -> list[Path]:
        """Walk the Obsidian Vault read-only, skipping excluded folders & files."""
        if not self.vault_path.exists() or not self.vault_path.is_dir():
            raise FileNotFoundError(f"Configured Obsidian Vault not found: {self.vault_path}")

        discovered: list[Path] = []
        root_resolved = self.vault_path.resolve()

        for dirpath, dirnames, filenames in os.walk(root_resolved):
            # Prune excluded directories in-place
            dirnames[:] = sorted(
                d for d in dirnames if d.lower() not in self.excluded_dirs and not d.startswith(".")
            )
            for fname in sorted(filenames):
                if not fname.lower().endswith(".md"):
                    continue
                if fname.lower() in self.excluded_files:
                    continue
                discovered.append(Path(dirpath) / fname)

        return discovered

    def scan_with_diff(self, previous_hashes: dict[str, str]) -> VaultScanDiff:
        """Scan all Vault notes and compute added/modified/unchanged/removed relative paths."""
        files = self.discover_markdown_files()
        diff = VaultScanDiff()
        seen_paths: set[str] = set()

        for fp in files:
            note = parse_markdown_file(self.vault_path, fp)
            diff.notes.append(note)
            seen_paths.add(note.relative_path)

            if note.frontmatter_error:
                diff.parse_errors.append(
                    {"relative_path": note.relative_path, "error": note.frontmatter_error}
                )

            prev_sha = previous_hashes.get(note.relative_path)
            if prev_sha is None:
                diff.added.append(note.relative_path)
            elif prev_sha != note.sha256:
                diff.modified.append(note.relative_path)
            else:
                diff.unchanged.append(note.relative_path)

        for old_path in sorted(previous_hashes.keys()):
            if old_path not in seen_paths:
                diff.removed.append(old_path)

        return diff
