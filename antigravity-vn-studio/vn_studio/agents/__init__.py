"""Multi-agent orchestration package for ANTIGRAVITY VN STUDIO."""

from .contracts import AgentOutput, AgentTask, PermissionViolationError, validate_agent_output
from .definitions import AGENT_REGISTRY, AgentRole, AgentSpec, get_agent_spec
from .orchestrator import AgentOrchestrator, PipelineRunResult

__all__ = [
    "AGENT_REGISTRY",
    "AgentOrchestrator",
    "AgentOutput",
    "AgentRole",
    "AgentSpec",
    "AgentTask",
    "PermissionViolationError",
    "PipelineRunResult",
    "get_agent_spec",
    "validate_agent_output",
]
