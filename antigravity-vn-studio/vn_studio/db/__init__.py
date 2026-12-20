"""Normalized SQLite database package for ANTIGRAVITY VN STUDIO."""

from .connection import DatabaseManager
from .schema import REQUIRED_TABLES, SCHEMA_SQL

__all__ = ["DatabaseManager", "REQUIRED_TABLES", "SCHEMA_SQL"]
