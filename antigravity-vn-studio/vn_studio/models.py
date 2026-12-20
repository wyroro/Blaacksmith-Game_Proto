"""Core enums, classification constants, and shared domain dataclasses."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class KnowledgeStatus(str, Enum):
    """Mandatory 7-tier knowledge classification for canon protection."""

    CANON = "CANON"
    ESTABLISHED_CONTEXT = "ESTABLISHED_CONTEXT"
    PROPOSED = "PROPOSED"
    DRAFT = "DRAFT"
    APPROVED = "APPROVED"
    CONFLICT = "CONFLICT"
    UNKNOWN = "UNKNOWN"


class EntityType(str, Enum):
    """Supported canonical & narrative entity types."""

    CHARACTER = "character"
    LOCATION = "location"
    FACTION = "faction"
    HISTORICAL_EVENT = "historical_event"
    WORLD_RULE = "world_rule"
    STORY_ARC = "story_arc"
    QUEST = "quest"
    ITEM = "item"
    ORGANIZATION = "organization"
    RELATIONSHIP = "relationship"


class ValidationSeverity(str, Enum):
    ERROR = "ERROR"
    WARNING = "WARNING"
    INFO = "INFO"


class ProposalStatus(str, Enum):
    DRAFT = "DRAFT"
    VALIDATED = "VALIDATED"
    PENDING_REVIEW = "PENDING_REVIEW"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    REVISION_REQUESTED = "REVISION_REQUESTED"
    STALE_INVALIDATED = "STALE_INVALIDATED"
    APPLIED = "APPLIED"
    ROLLED_BACK = "ROLLED_BACK"


@dataclass(frozen=True)
class ParsedWikiLink:
    raw: str
    target: str
    heading: str | None = None
    alias: str | None = None


@dataclass
class ParsedMarkdownNote:
    relative_path: str
    absolute_path: str
    file_name: str
    stem: str
    sha256: str
    mtime: float
    size_bytes: int
    title: str
    frontmatter: dict[str, Any] = field(default_factory=dict)
    frontmatter_error: str | None = None
    body: str = ""
    wikilinks: list[ParsedWikiLink] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)
    headings: list[str] = field(default_factory=list)
    summary: str = ""
