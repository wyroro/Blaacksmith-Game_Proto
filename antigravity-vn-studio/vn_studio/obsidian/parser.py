"""Obsidian Markdown, YAML frontmatter, wikilink, heading, and tag parser."""

from __future__ import annotations

import hashlib
import re
from datetime import date, datetime
from pathlib import Path
from typing import Any

import yaml

from ..models import ParsedMarkdownNote, ParsedWikiLink

_FRONTMATTER_RE = re.compile(r"\A---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\Z)", re.DOTALL)
_FENCED_CODE_RE = re.compile(r"```.*?```", re.DOTALL)
_INLINE_CODE_RE = re.compile(r"`[^`\n]+`")
_WIKILINK_RE = re.compile(r"!?\[\[([^\[\]\n]+)\]\]")
_INLINE_TAG_RE = re.compile(r"(?<![\w/&])#([A-Za-z][A-Za-z0-9_/-]{1,63})")
_HEADING_RE = re.compile(r"(?m)^(#{1,3})\s+(.+?)\s*$")


def slugify(text: str) -> str:
    """Stable URL/entity slug preserving alphanumerics with single hyphen separation."""
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", text.strip().lower()).strip("-")
    return cleaned or "unnamed"


def _normalize_yaml_value(value: Any) -> Any:
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, dict):
        return {str(k): _normalize_yaml_value(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_normalize_yaml_value(v) for v in value]
    return value


def _extract_summary(body: str, max_len: int = 240) -> str:
    """Extract first clean prose paragraph without headings, tables, or code fences."""
    cleaned = _FENCED_CODE_RE.sub("", body)
    lines = []
    for raw_line in cleaned.splitlines():
        line = raw_line.strip()
        if not line:
            if lines:
                break
            continue
        if (
            line.startswith("#")
            or line.startswith("---")
            or line.startswith("|")
            or line.startswith("> [!")
        ):
            continue
        if line.startswith(">"):
            line = line.lstrip("> ").strip()
            if not line:
                continue
        # Strip simple markdown emphasis & wikilink brackets for clean plain summary
        line = re.sub(r"\[\[[^\]|]+\|([^\]]+)\]\]", r"\1", line)
        line = re.sub(r"\[\[([^\]]+)\]\]", r"\1", line)
        line = re.sub(r"[*_`]", "", line)
        lines.append(line)
        if sum(len(x) for x in lines) >= max_len:
            break
    summary = " ".join(lines).strip()
    if len(summary) > max_len:
        summary = summary[: max_len - 1].rstrip() + "…"
    return summary


def parse_markdown_text(
    text: str,
    *,
    relative_path: str,
    absolute_path: str,
    mtime: float = 0.0,
    size_bytes: int | None = None,
) -> ParsedMarkdownNote:
    """Parse raw Obsidian Markdown text without performing any filesystem writes."""
    raw_bytes = text.encode("utf-8")
    sha256 = hashlib.sha256(raw_bytes).hexdigest()
    path_obj = Path(relative_path)

    frontmatter: dict[str, Any] = {}
    frontmatter_error: str | None = None
    body = text

    fm_match = _FRONTMATTER_RE.match(text)
    if fm_match:
        fm_raw = fm_match.group(1)
        body = text[fm_match.end() :]
        try:
            loaded = yaml.safe_load(fm_raw)
            if isinstance(loaded, dict):
                frontmatter = _normalize_yaml_value(loaded)
            elif loaded is not None:
                frontmatter_error = "YAML frontmatter root must be a mapping."
        except yaml.YAMLError as exc:
            frontmatter_error = f"YAML parse error: {exc}"

    # Strip code blocks before extracting links & inline tags
    body_no_code = _INLINE_CODE_RE.sub("", _FENCED_CODE_RE.sub("", body))

    # Extract wikilinks
    wikilinks: list[ParsedWikiLink] = []
    seen_links: set[tuple[str, str | None, str | None]] = set()
    for match in _WIKILINK_RE.finditer(body_no_code):
        raw_inner = match.group(1).strip()
        if not raw_inner:
            continue
        # Handle escaped pipe \| inside Markdown tables
        raw_inner = raw_inner.replace(r"\|", "|")
        alias: str | None = None
        if "|" in raw_inner:
            target_part, alias = raw_inner.split("|", 1)
            alias = alias.strip() or None
        else:
            target_part = raw_inner

        heading: str | None = None
        if "#" in target_part:
            target, heading = target_part.split("#", 1)
            heading = heading.strip() or None
        else:
            target = target_part

        target = target.strip()
        if not target:
            continue
        key = (target, heading, alias)
        if key not in seen_links:
            seen_links.add(key)
            wikilinks.append(
                ParsedWikiLink(raw=match.group(0), target=target, heading=heading, alias=alias)
            )

    # Extract tags from YAML + inline #tags
    tags_set: list[str] = []
    seen_tags: set[str] = set()

    def _add_tag(tag_val: str) -> None:
        norm = tag_val.strip().lstrip("#").lower()
        if norm and norm not in seen_tags:
            seen_tags.add(norm)
            tags_set.append(norm)

    fm_tags = frontmatter.get("tags")
    if isinstance(fm_tags, list):
        for t in fm_tags:
            if isinstance(t, str):
                _add_tag(t)
    elif isinstance(fm_tags, str):
        for t in re.split(r"[,\s]+", fm_tags):
            _add_tag(t)

    for m in _INLINE_TAG_RE.finditer(body_no_code):
        _add_tag(m.group(1))

    # Headings
    headings = [m.group(2).strip() for m in _HEADING_RE.finditer(body_no_code)]

    # Title priority: explicit YAML name/title -> first H1 -> file stem
    title = ""
    for title_key in ("title", "npc_name", "metal_name", "item_name", "core_name", "name"):
        val = frontmatter.get(title_key)
        if isinstance(val, str) and val.strip():
            title = val.strip()
            break
    if not title:
        h1_match = re.search(r"(?m)^#\s+(.+?)\s*$", body_no_code)
        if h1_match:
            title = h1_match.group(1).strip()
    if not title:
        title = path_obj.stem

    summary = _extract_summary(body)

    return ParsedMarkdownNote(
        relative_path=relative_path.replace("\\", "/"),
        absolute_path=absolute_path,
        file_name=path_obj.name,
        stem=path_obj.stem,
        sha256=sha256,
        mtime=mtime,
        size_bytes=size_bytes if size_bytes is not None else len(raw_bytes),
        title=title,
        frontmatter=frontmatter,
        frontmatter_error=frontmatter_error,
        body=body,
        wikilinks=wikilinks,
        tags=tags_set,
        headings=headings,
        summary=summary,
    )


def parse_markdown_file(vault_root: Path, file_path: Path) -> ParsedMarkdownNote:
    """Read and parse a single Markdown note inside an Obsidian Vault (read-only)."""
    resolved_root = vault_root.resolve()
    resolved_file = file_path.resolve()
    rel = resolved_file.relative_to(resolved_root).as_posix()
    stat = resolved_file.stat()
    text = resolved_file.read_text(encoding="utf-8", errors="replace")
    return parse_markdown_text(
        text,
        relative_path=rel,
        absolute_path=str(resolved_file),
        mtime=stat.st_mtime,
        size_bytes=stat.st_size,
    )
