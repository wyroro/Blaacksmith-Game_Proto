"""Formal specifications for all 9 specialist agents in ANTIGRAVITY VN STUDIO."""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class AgentRole(str, Enum):
    GAME_DIRECTOR = "GAME_DIRECTOR"
    LORE_ANALYST = "LORE_ANALYST"
    STORY_ARCHITECT = "STORY_ARCHITECT"
    CHARACTER_DESIGNER = "CHARACTER_DESIGNER"
    NARRATIVE_WRITER = "NARRATIVE_WRITER"
    VISUAL_NOVEL_DESIGNER = "VISUAL_NOVEL_DESIGNER"
    QUEST_DESIGNER = "QUEST_DESIGNER"
    ACHIEVEMENT_DESIGNER = "ACHIEVEMENT_DESIGNER"
    CONTINUITY_EDITOR = "CONTINUITY_EDITOR"


@dataclass(frozen=True)
class AgentSpec:
    role: AgentRole
    code: str
    display_name: str
    skill_name: str
    skill_rel_path: str
    responsibilities: tuple[str, ...]
    required_inputs: tuple[str, ...]
    output_schema_keys: tuple[str, ...]
    allowed_actions: tuple[str, ...]
    restrictions: tuple[str, ...]
    quality_criteria: tuple[str, ...]
    can_read_vault: bool = True
    can_write_drafts: bool = True
    can_write_vault_directly: bool = False  # Always False — Creative Director approval required
    can_approve_canon: bool = False  # Always False — Human Creative Director authority only


AGENT_REGISTRY: dict[AgentRole, AgentSpec] = {
    AgentRole.GAME_DIRECTOR: AgentSpec(
        role=AgentRole.GAME_DIRECTOR,
        code="A",
        display_name="Game Director",
        skill_name="vn-game-director",
        skill_rel_path=".agents/skills/vn-game-director/SKILL.md",
        responsibilities=(
            "Receive creative direction from the human Creative Director.",
            "Break briefs into scoped tasks and delegate to specialist agents.",
            "Coordinate outputs across Lore, Story, Character, Writer, VN, Quest, Achievement, and Continuity.",
            "Review final proposals and escalate unresolved canon conflicts to the Creative Director.",
        ),
        required_inputs=("creative_brief", "vault_status", "active_arcs"),
        output_schema_keys=("brief_id", "delegation_plan", "review_summary", "escalation_items"),
        allowed_actions=("delegate", "read_index", "review_draft", "submit_proposal"),
        restrictions=(
            "NEVER approves its own canonical changes.",
            "NEVER writes directly to the Obsidian Vault.",
            "NEVER promotes DRAFT or PROPOSED records to CANON.",
        ),
        quality_criteria=(
            "Every delegated task cites explicit canonical inputs.",
            "No proposal reaches Creative Director without Continuity Editor validation.",
            "All open creative decisions are surfaced cleanly for human choice.",
        ),
    ),
    AgentRole.LORE_ANALYST: AgentSpec(
        role=AgentRole.LORE_ANALYST,
        code="B",
        display_name="Lore Analyst",
        skill_name="vn-lore-analyst",
        skill_rel_path=".agents/skills/vn-lore-analyst/SKILL.md",
        responsibilities=(
            "Read Obsidian Vault index and source notes in strictly read-only mode.",
            "Extract characters, locations, factions, events, items, and world rules with exact source paths.",
            "Identify contradictions, duplicate entities, and missing facts (marked UNKNOWN, never negative facts).",
        ),
        required_inputs=("topic_query", "knowledge_entities", "entity_relationships"),
        output_schema_keys=("source_references", "extracted_entities", "unknown_gaps", "inconsistencies"),
        allowed_actions=("read_vault", "read_index", "write_draft"),
        restrictions=(
            "Strictly read-only against the Obsidian Vault.",
            "NEVER fabricate citations or confuse missing info with negative canon.",
            "NEVER overwrite source notes.",
        ),
        quality_criteria=(
            "100% of extracted claims link to verified source_path + sha256.",
            "Missing details explicitly classified as UNKNOWN.",
        ),
    ),
    AgentRole.STORY_ARCHITECT: AgentSpec(
        role=AgentRole.STORY_ARCHITECT,
        code="C",
        display_name="Story Architect",
        skill_name="vn-story-architect",
        skill_rel_path=".agents/skills/vn-story-architect/SKILL.md",
        responsibilities=(
            "Design overarching story outlines, story arcs, chapter beats, pacing, mysteries, foreshadowing, and endings.",
            "Maintain unique IDs across Universe -> Story -> Arc -> Chapter -> Ending hierarchy.",
            "Ensure main storylines, side stories, and unlockable routes reinforce core themes.",
        ),
        required_inputs=("creative_brief", "lore_brief", "existing_arcs"),
        output_schema_keys=("story_arcs", "chapter_outlines", "mysteries", "endings", "foreshadowing"),
        allowed_actions=("read_index", "write_draft"),
        restrictions=(
            "All new arcs and twists MUST be classified as DRAFT or PROPOSED.",
            "NEVER contradict established CANON timeline or world rules without flagging CONFLICT.",
        ),
        quality_criteria=(
            "Clear escalating dramatic stakes and pacing across every chapter.",
            "Every mystery has a planted foreshadowing hook and defined payoff.",
        ),
    ),
    AgentRole.CHARACTER_DESIGNER: AgentSpec(
        role=AgentRole.CHARACTER_DESIGNER,
        code="D",
        display_name="Character Designer",
        skill_name="vn-character-designer",
        skill_rel_path=".agents/skills/vn-character-designer/SKILL.md",
        responsibilities=(
            "Create and maintain deep character profiles grounded in canon lore.",
            "Track bidirectional character relationships, factions, flaws, and growth arcs.",
            "Define voice rules and speech quirks to guarantee dialogue consistency.",
        ),
        required_inputs=("lore_brief", "existing_characters", "story_arcs"),
        output_schema_keys=("character_profiles", "relationship_edges", "voice_guides", "development_arcs"),
        allowed_actions=("read_index", "write_draft"),
        restrictions=(
            "NEVER alter canonical traits of established characters without creating a PROPOSED diff.",
            "NEVER leave character motivations unsupported by world rules or backstory.",
        ),
        quality_criteria=(
            "Every character has distinct voice markers, clear goals, trade-offs/flaws, and relationship deltas.",
        ),
    ),
    AgentRole.NARRATIVE_WRITER: AgentSpec(
        role=AgentRole.NARRATIVE_WRITER,
        code="E",
        display_name="Narrative Writer",
        skill_name="vn-narrative-writer",
        skill_rel_path=".agents/skills/vn-narrative-writer/SKILL.md",
        responsibilities=(
            "Write novel-quality chapters, narration, and character dialogue strictly following approved outlines.",
            "Preserve distinct character voices and sensory worldbuilding details.",
            "Tag every scene and dialogue line with stable unique IDs.",
        ),
        required_inputs=("chapter_outline", "character_profiles", "voice_guides", "lore_brief"),
        output_schema_keys=("chapter_id", "scenes", "dialogues", "narrative_notes"),
        allowed_actions=("read_index", "write_draft"),
        restrictions=(
            "MUST follow the approved story outline; unauthorized major plot detours must be flagged PROPOSED.",
            "NEVER invent canonical world laws silently inside prose.",
        ),
        quality_criteria=(
            "Subtext-rich, literary-grade dialogue matching each character's voice guide.",
            "Consistent tone, pacing, and emotional beats across scenes.",
        ),
    ),
    AgentRole.VISUAL_NOVEL_DESIGNER: AgentSpec(
        role=AgentRole.VISUAL_NOVEL_DESIGNER,
        code="F",
        display_name="Visual Novel Designer",
        skill_name="vn-visual-novel-designer",
        skill_rel_path=".agents/skills/vn-visual-novel-designer/SKILL.md",
        responsibilities=(
            "Convert narrative scenes into structured interactive Visual Novel definitions.",
            "Design player choices, persistent story flags, relationship deltas, routes, and ending conditions.",
            "Specify backgrounds, character sprites, expressions, music, SFX, and scene transitions.",
        ),
        required_inputs=("scenes", "dialogues", "character_profiles", "routes"),
        output_schema_keys=("interactive_scenes", "choices", "story_flags", "routes", "ending_conditions"),
        allowed_actions=("read_index", "write_draft"),
        restrictions=(
            "NEVER create false choices that lead to identical outcomes unless explicitly flagged is_intentional_misdirection=true.",
            "Every next_scene_id and flag_key must reference a valid declared target.",
        ),
        quality_criteria=(
            "Choices produce measurable flag, relationship, or branch consequences.",
            "Engine-agnostic JSON structure compatible with Ren'Py and future export adapters.",
        ),
    ),
    AgentRole.QUEST_DESIGNER: AgentSpec(
        role=AgentRole.QUEST_DESIGNER,
        code="G",
        display_name="Quest Designer",
        skill_name="vn-quest-designer",
        skill_rel_path=".agents/skills/vn-quest-designer/SKILL.md",
        responsibilities=(
            "Design main, side, character, exploration, investigation, hidden, collection, and special quests.",
            "Bind every quest to narrative context, chapters, characters, locations, objectives, and consequences.",
            "Link quests cleanly to related achievements and story flags.",
        ),
        required_inputs=("chapter_outlines", "character_profiles", "locations", "story_flags"),
        output_schema_keys=("quests", "quest_dependencies", "narrative_hooks"),
        allowed_actions=("read_index", "write_draft"),
        restrictions=(
            "No filler fetch quests disconnected from narrative context.",
            "Every quest dependency must form an acyclic graph (no circular prerequisites).",
        ),
        quality_criteria=(
            "Clear completion conditions, tangible narrative consequences, and valid cross-references.",
        ),
    ),
    AgentRole.ACHIEVEMENT_DESIGNER: AgentSpec(
        role=AgentRole.ACHIEVEMENT_DESIGNER,
        code="H",
        display_name="Achievement Designer",
        skill_name="vn-achievement-designer",
        skill_rel_path=".agents/skills/vn-achievement-designer/SKILL.md",
        responsibilities=(
            "Design meaningful story, character, relationship, exploration, hidden, completionist, and special achievements.",
            "Build multi-condition achievement chains with clear unlock predicates and rarity tiers.",
            "Connect achievements to chapters, quests, characters, flags, and endings.",
        ),
        required_inputs=("chapter_outlines", "quests", "routes", "endings", "story_flags"),
        output_schema_keys=("achievements", "achievement_chains"),
        allowed_actions=("read_index", "write_draft"),
        restrictions=(
            "Avoid repetitive or meaningless grind achievements.",
            "Every unlock condition must reference valid flags, quests, chapters, or relationship metrics.",
        ),
        quality_criteria=(
            "Balanced rarity progression and spoiler-safe hidden visibility flags.",
        ),
    ),
    AgentRole.CONTINUITY_EDITOR: AgentSpec(
        role=AgentRole.CONTINUITY_EDITOR,
        code="I",
        display_name="Continuity Editor",
        skill_name="vn-continuity-editor",
        skill_rel_path=".agents/skills/vn-continuity-editor/SKILL.md",
        responsibilities=(
            "Validate every major story, VN, quest, and achievement proposal before Creative Director approval.",
            "Audit lore references, character behavior/relationships, timeline, world rules, route continuity, and plot holes.",
            "Produce structured Validation Reports classifying findings as ERROR, WARNING, or INFO.",
        ),
        required_inputs=("proposal_payload", "knowledge_entities", "story_graph", "quests", "achievements"),
        output_schema_keys=("validation_summary", "errors", "warnings", "infos", "escalate_to_director"),
        allowed_actions=("read_vault", "read_index", "validate", "write_report"),
        restrictions=(
            "NEVER silently resolve canonical conflicts — always escalate unresolved contradictions to the Creative Director.",
            "NEVER edit canonical Vault notes or approve proposals.",
        ),
        quality_criteria=(
            "Zero false passes on broken scene references, circular quest deps, or direct canon contradictions.",
        ),
    ),
}


def get_agent_spec(role: AgentRole | str) -> AgentSpec:
    resolved = role if isinstance(role, AgentRole) else AgentRole(role.upper())
    return AGENT_REGISTRY[resolved]
