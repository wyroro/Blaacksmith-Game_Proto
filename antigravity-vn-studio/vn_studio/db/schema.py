"""Normalized 21-table SQLite schema enforcing canon separation & referential integrity."""

from __future__ import annotations

KNOWLEDGE_STATUS_CHECK = (
    "('CANON','ESTABLISHED_CONTEXT','PROPOSED','DRAFT','APPROVED','CONFLICT','UNKNOWN')"
)

REQUIRED_TABLES: tuple[str, ...] = (
    "knowledge_sources",
    "knowledge_entities",
    "entity_relationships",
    "characters",
    "locations",
    "factions",
    "story_arcs",
    "chapters",
    "scenes",
    "dialogues",
    "choices",
    "story_flags",
    "routes",
    "endings",
    "quests",
    "achievements",
    "proposals",
    "approvals",
    "validation_reports",
    "audit_logs",
    "sync_state",
)

SCHEMA_SQL = f"""
PRAGMA foreign_keys = ON;

-- 1. Canonical Vault Source Records (strictly read-only mirror of Markdown files)
CREATE TABLE IF NOT EXISTS knowledge_sources (
    source_id TEXT PRIMARY KEY,
    relative_path TEXT NOT NULL UNIQUE,
    absolute_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    stem TEXT NOT NULL,
    title TEXT NOT NULL,
    sha256 TEXT NOT NULL,
    mtime REAL NOT NULL,
    size_bytes INTEGER NOT NULL,
    frontmatter_json TEXT NOT NULL DEFAULT '{{}}',
    frontmatter_error TEXT,
    tags_json TEXT NOT NULL DEFAULT '[]',
    headings_json TEXT NOT NULL DEFAULT '[]',
    wikilinks_json TEXT NOT NULL DEFAULT '[]',
    summary TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    first_seen_at TEXT NOT NULL,
    last_synced_at TEXT NOT NULL
);

-- 2. Indexed Knowledge Entities across all 10 supported types
CREATE TABLE IF NOT EXISTS knowledge_entities (
    entity_id TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    entity_type TEXT NOT NULL CHECK (
        entity_type IN (
            'character','location','faction','historical_event','world_rule',
            'story_arc','quest','item','organization','relationship'
        )
    ),
    classification TEXT NOT NULL DEFAULT 'CANON' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    source_id TEXT REFERENCES knowledge_sources(source_id) ON DELETE SET NULL,
    source_path TEXT,
    summary TEXT NOT NULL DEFAULT '',
    tags_json TEXT NOT NULL DEFAULT '[]',
    aliases_json TEXT NOT NULL DEFAULT '[]',
    attributes_json TEXT NOT NULL DEFAULT '{{}}',
    duplicate_group_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ke_type ON knowledge_entities(entity_type);
CREATE INDEX IF NOT EXISTS idx_ke_slug ON knowledge_entities(slug);
CREATE INDEX IF NOT EXISTS idx_ke_classification ON knowledge_entities(classification);
CREATE INDEX IF NOT EXISTS idx_ke_source ON knowledge_entities(source_id);

-- 3. Directed Entity Relationships (wikilinks, backlinks, faction membership, character bonds)
CREATE TABLE IF NOT EXISTS entity_relationships (
    relationship_id TEXT PRIMARY KEY,
    from_entity_id TEXT NOT NULL REFERENCES knowledge_entities(entity_id) ON DELETE CASCADE,
    to_entity_id TEXT REFERENCES knowledge_entities(entity_id) ON DELETE SET NULL,
    to_target_raw TEXT NOT NULL,
    relation_type TEXT NOT NULL,
    classification TEXT NOT NULL DEFAULT 'ESTABLISHED_CONTEXT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    weight REAL NOT NULL DEFAULT 1.0,
    source_id TEXT REFERENCES knowledge_sources(source_id) ON DELETE SET NULL,
    metadata_json TEXT NOT NULL DEFAULT '{{}}',
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_er_from ON entity_relationships(from_entity_id);
CREATE INDEX IF NOT EXISTS idx_er_to ON entity_relationships(to_entity_id);
CREATE INDEX IF NOT EXISTS idx_er_type ON entity_relationships(relation_type);

-- 4. Characters (typed projection + VN character state/voice metadata)
CREATE TABLE IF NOT EXISTS characters (
    character_id TEXT PRIMARY KEY,
    entity_id TEXT REFERENCES knowledge_entities(entity_id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'UNKNOWN',
    faction_id TEXT,
    race_or_origin TEXT NOT NULL DEFAULT 'UNKNOWN',
    personality_json TEXT NOT NULL DEFAULT '{{}}',
    voice_rules_json TEXT NOT NULL DEFAULT '{{}}',
    relationships_json TEXT NOT NULL DEFAULT '{{}}',
    sprite_manifest_json TEXT NOT NULL DEFAULT '{{}}',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    source_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 5. Locations
CREATE TABLE IF NOT EXISTS locations (
    location_id TEXT PRIMARY KEY,
    entity_id TEXT REFERENCES knowledge_entities(entity_id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    region TEXT NOT NULL DEFAULT 'UNKNOWN',
    biome TEXT NOT NULL DEFAULT 'UNKNOWN',
    controlling_faction_id TEXT,
    background_asset TEXT,
    description TEXT NOT NULL DEFAULT '',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    source_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 6. Factions & Organizations
CREATE TABLE IF NOT EXISTS factions (
    faction_id TEXT PRIMARY KEY,
    entity_id TEXT REFERENCES knowledge_entities(entity_id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    alignment_or_doctrine TEXT NOT NULL DEFAULT 'UNKNOWN',
    headquarters TEXT NOT NULL DEFAULT 'UNKNOWN',
    relations_json TEXT NOT NULL DEFAULT '{{}}',
    description TEXT NOT NULL DEFAULT '',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    source_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 7. Story Arcs (Universe -> Story -> Story Arc)
CREATE TABLE IF NOT EXISTS story_arcs (
    arc_id TEXT PRIMARY KEY,
    universe_id TEXT NOT NULL DEFAULT 'default_universe',
    story_id TEXT NOT NULL DEFAULT 'main_story',
    title TEXT NOT NULL,
    arc_kind TEXT NOT NULL DEFAULT 'main' CHECK (arc_kind IN ('main','side','character_route','hidden','unlockable')),
    sequence_order INTEGER NOT NULL DEFAULT 1,
    premise TEXT NOT NULL DEFAULT '',
    central_conflict TEXT NOT NULL DEFAULT '',
    foreshadowing_json TEXT NOT NULL DEFAULT '[]',
    unlock_conditions_json TEXT NOT NULL DEFAULT '[]',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    source_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 8. Chapters
CREATE TABLE IF NOT EXISTS chapters (
    chapter_id TEXT PRIMARY KEY,
    arc_id TEXT NOT NULL REFERENCES story_arcs(arc_id) ON DELETE CASCADE,
    chapter_code TEXT NOT NULL,
    title TEXT NOT NULL,
    chapter_order INTEGER NOT NULL DEFAULT 1,
    summary TEXT NOT NULL DEFAULT '',
    timeline_marker TEXT NOT NULL DEFAULT 'UNKNOWN',
    unlock_requirements_json TEXT NOT NULL DEFAULT '[]',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chapters_arc ON chapters(arc_id);

-- 9. Visual Novel Scenes
CREATE TABLE IF NOT EXISTS scenes (
    scene_id TEXT PRIMARY KEY,
    chapter_id TEXT NOT NULL REFERENCES chapters(chapter_id) ON DELETE CASCADE,
    scene_order INTEGER NOT NULL DEFAULT 1,
    title TEXT NOT NULL,
    scene_kind TEXT NOT NULL DEFAULT 'standard' CHECK (scene_kind IN ('standard','flashback','hidden','optional','climax','ending')),
    location_id TEXT REFERENCES locations(location_id) ON DELETE SET NULL,
    background_ref TEXT,
    sprites_json TEXT NOT NULL DEFAULT '[]',
    expressions_json TEXT NOT NULL DEFAULT '{{}}',
    music_ref TEXT,
    sfx_refs_json TEXT NOT NULL DEFAULT '[]',
    narration TEXT NOT NULL DEFAULT '',
    conditions_json TEXT NOT NULL DEFAULT '[]',
    flags_set_json TEXT NOT NULL DEFAULT '[]',
    transition_type TEXT NOT NULL DEFAULT 'fade',
    next_scene_id TEXT,
    unlock_requirements_json TEXT NOT NULL DEFAULT '[]',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_scenes_chapter ON scenes(chapter_id);

-- 10. Dialogues (ordered lines inside a scene with optional conditions & expressions)
CREATE TABLE IF NOT EXISTS dialogues (
    dialogue_id TEXT PRIMARY KEY,
    scene_id TEXT NOT NULL REFERENCES scenes(scene_id) ON DELETE CASCADE,
    line_order INTEGER NOT NULL DEFAULT 1,
    speaker_type TEXT NOT NULL CHECK (speaker_type IN ('narrator','player','character')),
    character_id TEXT REFERENCES characters(character_id) ON DELETE SET NULL,
    expression TEXT,
    text TEXT NOT NULL,
    conditions_json TEXT NOT NULL DEFAULT '[]',
    sfx_ref TEXT,
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_dialogues_scene ON dialogues(scene_id);

-- 11. Player Choices (persistent flags, relationship deltas, route impact, next scene)
CREATE TABLE IF NOT EXISTS choices (
    choice_id TEXT PRIMARY KEY,
    scene_id TEXT NOT NULL REFERENCES scenes(scene_id) ON DELETE CASCADE,
    choice_order INTEGER NOT NULL DEFAULT 1,
    prompt_text TEXT NOT NULL,
    sublabel TEXT NOT NULL DEFAULT '',
    conditions_json TEXT NOT NULL DEFAULT '[]',
    flags_delta_json TEXT NOT NULL DEFAULT '{{}}',
    relationship_deltas_json TEXT NOT NULL DEFAULT '{{}}',
    consequences_json TEXT NOT NULL DEFAULT '[]',
    next_scene_id TEXT,
    route_id TEXT,
    is_intentional_misdirection INTEGER NOT NULL DEFAULT 0,
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_choices_scene ON choices(scene_id);

-- 12. Story Flags Registry
CREATE TABLE IF NOT EXISTS story_flags (
    flag_key TEXT PRIMARY KEY,
    flag_type TEXT NOT NULL DEFAULT 'boolean' CHECK (flag_type IN ('boolean','integer','string')),
    default_value_json TEXT NOT NULL DEFAULT 'false',
    description TEXT NOT NULL DEFAULT '',
    scope TEXT NOT NULL DEFAULT 'global',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL
);

-- 13. Routes
CREATE TABLE IF NOT EXISTS routes (
    route_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    route_kind TEXT NOT NULL DEFAULT 'main' CHECK (route_kind IN ('main','character','faction','secret')),
    lead_character_id TEXT REFERENCES characters(character_id) ON DELETE SET NULL,
    entry_conditions_json TEXT NOT NULL DEFAULT '[]',
    required_flags_json TEXT NOT NULL DEFAULT '[]',
    description TEXT NOT NULL DEFAULT '',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 14. Endings
CREATE TABLE IF NOT EXISTS endings (
    ending_id TEXT PRIMARY KEY,
    route_id TEXT REFERENCES routes(route_id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    ending_kind TEXT NOT NULL DEFAULT 'standard' CHECK (ending_kind IN ('true','good','neutral','bad','secret')),
    conditions_json TEXT NOT NULL DEFAULT '[]',
    epilogue_summary TEXT NOT NULL DEFAULT '',
    scene_id TEXT REFERENCES scenes(scene_id) ON DELETE SET NULL,
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 15. Quests (8 quest types with dependencies & consequences)
CREATE TABLE IF NOT EXISTS quests (
    quest_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    quest_type TEXT NOT NULL CHECK (
        quest_type IN (
            'main','side','character','exploration','investigation','hidden','collection','special'
        )
    ),
    chapter_id TEXT REFERENCES chapters(chapter_id) ON DELETE SET NULL,
    narrative_context TEXT NOT NULL DEFAULT '',
    objectives_json TEXT NOT NULL DEFAULT '[]',
    requirements_json TEXT NOT NULL DEFAULT '[]',
    related_characters_json TEXT NOT NULL DEFAULT '[]',
    related_locations_json TEXT NOT NULL DEFAULT '[]',
    completion_conditions_json TEXT NOT NULL DEFAULT '[]',
    consequences_json TEXT NOT NULL DEFAULT '[]',
    rewards_json TEXT NOT NULL DEFAULT '{{}}',
    related_achievements_json TEXT NOT NULL DEFAULT '[]',
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 16. Achievements (7 types + multi-condition chains + hidden visibility)
CREATE TABLE IF NOT EXISTS achievements (
    achievement_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    achievement_type TEXT NOT NULL CHECK (
        achievement_type IN (
            'story','character','relationship','exploration','hidden','completionist','special'
        )
    ),
    unlock_conditions_json TEXT NOT NULL DEFAULT '[]',
    chain_parent_id TEXT REFERENCES achievements(achievement_id) ON DELETE SET NULL,
    rarity TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common','uncommon','rare','epic','legendary','mythic')),
    rewards_json TEXT NOT NULL DEFAULT '{{}}',
    related_chapter_id TEXT REFERENCES chapters(chapter_id) ON DELETE SET NULL,
    related_quest_id TEXT REFERENCES quests(quest_id) ON DELETE SET NULL,
    related_character_id TEXT REFERENCES characters(character_id) ON DELETE SET NULL,
    is_hidden INTEGER NOT NULL DEFAULT 0,
    classification TEXT NOT NULL DEFAULT 'DRAFT' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 17. Proposals (isolated from canonical sources until explicitly approved)
CREATE TABLE IF NOT EXISTS proposals (
    proposal_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    proposal_type TEXT NOT NULL,
    author_agent TEXT NOT NULL,
    target_kind TEXT NOT NULL CHECK (target_kind IN ('vault_note','studio_entity','story_bundle')),
    target_path TEXT,
    source_sha256 TEXT,
    target_sha256_at_review TEXT,
    draft_content_path TEXT,
    proposed_content TEXT NOT NULL DEFAULT '',
    diff_preview TEXT NOT NULL DEFAULT '',
    classification TEXT NOT NULL DEFAULT 'PROPOSED' CHECK (classification IN {KNOWLEDGE_STATUS_CHECK}),
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (
        status IN (
            'DRAFT','VALIDATED','PENDING_REVIEW','APPROVED','REJECTED',
            'REVISION_REQUESTED','STALE_INVALIDATED','APPLIED','ROLLED_BACK'
        )
    ),
    version_number INTEGER NOT NULL DEFAULT 1,
    parent_proposal_id TEXT REFERENCES proposals(proposal_id) ON DELETE SET NULL,
    validation_report_id TEXT,
    backup_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);

-- 18. Creative Director Approvals & Revision History
CREATE TABLE IF NOT EXISTS approvals (
    approval_id TEXT PRIMARY KEY,
    proposal_id TEXT NOT NULL REFERENCES proposals(proposal_id) ON DELETE CASCADE,
    decision TEXT NOT NULL CHECK (decision IN ('APPROVED','REJECTED','REVISION_REQUESTED','INVALIDATED')),
    reviewer TEXT NOT NULL DEFAULT 'Creative Director',
    notes TEXT NOT NULL DEFAULT '',
    reviewed_source_sha256 TEXT,
    reviewed_target_sha256 TEXT,
    decided_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_approvals_proposal ON approvals(proposal_id);

-- 19. Continuity Validation Reports
CREATE TABLE IF NOT EXISTS validation_reports (
    report_id TEXT PRIMARY KEY,
    subject_type TEXT NOT NULL,
    subject_id TEXT NOT NULL,
    validator_agent TEXT NOT NULL DEFAULT 'CONTINUITY_EDITOR',
    error_count INTEGER NOT NULL DEFAULT 0,
    warning_count INTEGER NOT NULL DEFAULT 0,
    info_count INTEGER NOT NULL DEFAULT 0,
    passed INTEGER NOT NULL DEFAULT 0,
    findings_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_vr_subject ON validation_reports(subject_type, subject_id);

-- 20. Immutable Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    audit_id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT,
    details_json TEXT NOT NULL DEFAULT '{{}}'
);
CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_logs(timestamp);

-- 21. Obsidian Vault Sync State
CREATE TABLE IF NOT EXISTS sync_state (
    sync_id TEXT PRIMARY KEY,
    vault_path TEXT NOT NULL,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    status TEXT NOT NULL CHECK (status IN ('RUNNING','SUCCESS','FAILED')),
    files_scanned INTEGER NOT NULL DEFAULT 0,
    files_added INTEGER NOT NULL DEFAULT 0,
    files_modified INTEGER NOT NULL DEFAULT 0,
    files_removed INTEGER NOT NULL DEFAULT 0,
    files_unchanged INTEGER NOT NULL DEFAULT 0,
    duplicates_detected INTEGER NOT NULL DEFAULT 0,
    errors_json TEXT NOT NULL DEFAULT '[]'
);
"""
