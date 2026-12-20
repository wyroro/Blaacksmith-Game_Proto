"""Structured Agent I/O contracts, validation, and strict permission enforcement."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from ..models import KnowledgeStatus
from .definitions import AgentRole, get_agent_spec


class PermissionViolationError(PermissionError):
    """Raised when an agent attempts an unauthorized action (e.g. self-approving canon)."""


class AgentContractError(ValueError):
    """Raised when an agent output violates its structured schema or classification rules."""


@dataclass
class AgentTask:
    task_id: str
    assigned_to: AgentRole
    delegated_by: AgentRole
    title: str
    instructions: str
    inputs: dict[str, Any] = field(default_factory=dict)
    created_at: str = ""


@dataclass
class AgentOutput:
    task_id: str
    agent: AgentRole
    classification: KnowledgeStatus
    payload: dict[str, Any]
    source_references: list[str] = field(default_factory=list)
    quality_checks: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    created_at: str = ""


def enforce_agent_permission(role: AgentRole, action: str) -> None:
    """Enforce hard security boundaries for every specialist agent."""
    spec = get_agent_spec(role)

    if action == "approve_canon":
        raise PermissionViolationError(
            f"Agent '{role.value}' is forbidden from approving canonical changes. "
            "Only the human Creative Director may approve canon."
        )

    if action == "write_vault":
        raise PermissionViolationError(
            f"Agent '{role.value}' cannot write directly to the Obsidian Vault. "
            "All Vault mutations must pass through the Creative Director Approval Center."
        )

    if action not in spec.allowed_actions:
        raise PermissionViolationError(
            f"Action '{action}' is not permitted for agent '{role.value}'. "
            f"Allowed actions: {', '.join(spec.allowed_actions)}."
        )


def validate_agent_output(output: AgentOutput) -> None:
    """Validate that an agent output matches its required schema and canon rules."""
    spec = get_agent_spec(output.agent)

    # AI-generated creative outputs can NEVER self-promote to CANON or APPROVED
    if output.agent != AgentRole.LORE_ANALYST and output.classification in {
        KnowledgeStatus.CANON,
        KnowledgeStatus.APPROVED,
    }:
        raise AgentContractError(
            f"Agent '{output.agent.value}' produced forbidden classification '{output.classification.value}'. "
            "AI-generated ideas must remain DRAFT, PROPOSED, or CONFLICT until Creative Director approval."
        )

    missing_keys = [k for k in spec.output_schema_keys if k not in output.payload]
    if missing_keys:
        raise AgentContractError(
            f"Agent '{output.agent.value}' output is missing required schema keys: {missing_keys}"
        )
