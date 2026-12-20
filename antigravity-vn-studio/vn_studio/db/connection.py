"""SQLite connection & transaction manager with WAL mode and strict foreign keys."""

from __future__ import annotations

import json
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

from .schema import REQUIRED_TABLES, SCHEMA_SQL


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


class DatabaseManager:
    """Thin, deterministic SQLite access layer for ANTIGRAVITY VN STUDIO."""

    def __init__(self, db_path: str | Path) -> None:
        self.db_path = Path(db_path)

    def connect(self) -> sqlite3.Connection:
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.execute("PRAGMA journal_mode = WAL;")
        return conn

    @contextmanager
    def transaction(self) -> Iterator[sqlite3.Connection]:
        conn = self.connect()
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def initialize(self) -> list[str]:
        """Apply normalized schema idempotently and return verified table list."""
        with self.transaction() as conn:
            conn.executescript(SCHEMA_SQL)
            rows = conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
            ).fetchall()
            tables = [r["name"] for r in rows]
        missing = [t for t in REQUIRED_TABLES if t not in tables]
        if missing:
            raise RuntimeError(f"Database initialization failed; missing tables: {missing}")
        return tables

    def record_audit(
        self,
        conn: sqlite3.Connection,
        *,
        actor: str,
        action: str,
        target_type: str,
        target_id: str | None = None,
        details: dict[str, Any] | None = None,
    ) -> str:
        audit_id = f"aud_{uuid.uuid4().hex[:12]}"
        conn.execute(
            """
            INSERT INTO audit_logs (audit_id, timestamp, actor, action, target_type, target_id, details_json)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                audit_id,
                utc_now_iso(),
                actor,
                action,
                target_type,
                target_id,
                json.dumps(details or {}, ensure_ascii=False),
            ),
        )
        return audit_id
