"""Build a complete, canon-grounded, playable DRAFT of Act I: Embers Upon the Ash.

Strictly obeys ANTIGRAVITY VN STUDIO governance:
- All AI-authored story/character/quest/achievement entries are classified DRAFT or PROPOSED.
- Zero direct writes to the Obsidian Vault (d:/Blacksmith-Engine-Wiki).
- Any recommended Vault additions are staged exclusively as PENDING_REVIEW proposals in Approval Center.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(STUDIO_ROOT))

from vn_studio.achievements.engine import AchievementEngine
from vn_studio.agents.orchestrator import AgentOrchestrator
from vn_studio.approval.manager import ApprovalManager
from vn_studio.characters.manager import CharacterManager
from vn_studio.config import load_config
from vn_studio.db.connection import DatabaseManager
from vn_studio.export.adapters import ExportManager
from vn_studio.models import KnowledgeStatus
from vn_studio.quests.engine import QuestEngine
from vn_studio.story.engine import StoryEngine
from vn_studio.validation.checker import ContinuityValidator
from vn_studio.vn.runtime import PlaythroughState, VNRuntime


def main() -> None:
    cfg = load_config()
    db = DatabaseManager(cfg.storage.db_path)
    db.initialize()

    # ------------------------------------------------------------------
    # 0. Clean stale non-character row left from pre-refinement sync
    # ------------------------------------------------------------------
    with db.transaction() as conn:
        conn.execute(
            "DELETE FROM characters WHERE character_id = 'char_sistem-npc-customer-order-bengkel'"
        )

    # ------------------------------------------------------------------
    # 1. Agent A (Game Director) — Run live 9-Agent Orchestration Brief
    # ------------------------------------------------------------------
    orchestrator = AgentOrchestrator(cfg, db)
    orch_result = orchestrator.run_studio_brief_pipeline(
        "Chronicle of the Fractured Spark — Act I: Embers Upon the Ash "
        "(Prologue Racial Hooks, Borin Anvil-Heart Kael's Drawing Desk, "
        "Kaelen 'Lantern' Vex Midnight Crossroads, and the Kintsugi Gilded Militia-Blade Trial)",
        focus_keyword="Borin",
    )

    # ------------------------------------------------------------------
    # 2. Agent D (Character Designer) — Enrich Cast & Voice Guides
    # ------------------------------------------------------------------
    cm = CharacterManager(db)

    cm.upsert_character(
        character_id="char_borin-anvil-heart-kael",
        entity_id="ent_beaacd3c8df0",
        name="Borin Anvil-Heart Kael",
        role="Act I–V Mentor & Moral Compass (Grandmaster Lvl 68, Ironbound Guild)",
        race_or_origin="Human (The Tempered)",
        personality={
            "archetype": "Steady Craft-Mentor & Bridge-Builder",
            "core_values": ["Discipline before strength", "Kintsugi resilience", "Cross-race solidarity"],
            "flaws": ["Bears quiet guilt over the previous smith's disappearance", "Hides his secret supply lines to Unit-00"],
            "forging_quirk": "Closes his eyes on the final three hammer strikes to listen to the iron's memory; repairs fractures with molten gold instead of scrapping.",
        },
        voice_rules={
            "cadence": "Measured, warm, grounded in tactile metallurgy metaphors",
            "verbal_tics": ["Listen to the steel before you strike it.", "A crack is not an ending."],
            "forbidden": ["Snobbish elitism", "Reckless praise of shortcuts"],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/borin.png",
            "expressions": ["neutral", "warm", "stern", "reverent", "concerned"],
        },
        classification=KnowledgeStatus.CANON,
        source_path="10-World-and-NPCs/Legendary-NPCs/Borin Anvil-Heart Kael.md",
    )

    cm.upsert_character(
        character_id="char_kaelen-lantern-vex",
        name='Kaelen "Lantern" Vex',
        role="Shadow Caravan Master & Catalyst of Temptation (Act I–IV)",
        race_or_origin="Human (Borderland Caravan Syndicate)",
        personality={
            "archetype": "Pragmatic Black-Market Broker with a Buried Conscience",
            "core_values": ["Survival through leverage", "Information as currency", "Hidden line against Soul-Shard taboo"],
            "flaws": ["Treats morality as a ledger until Act III forces his hand", "Addicted to working in the margins"],
        },
        voice_rules={
            "cadence": "Quick, velvet-edged, conversational; speaks in weights, margins, and lantern-light idioms",
            "verbal_tics": ["Every embargo has a side door.", "Gold melts cleaner than pride."],
            "forbidden": ["Comic-book villain monologues", "Open cruelty"],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/caravan-master.png",
            "expressions": ["neutral", "smirk", "cautious", "serious"],
        },
        classification=KnowledgeStatus.PROPOSED,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    cm.upsert_character(
        character_id="char_apprentice_protagonist",
        name="The Apprentice (Heir of the Cracked Anvil)",
        role="Player Protagonist — Level 1 Borderland Blacksmith",
        race_or_origin="Selectable (Human / Ferrok-Kin / Aethel-Born / Kineti-Construct / Pelagian / Star-Scarred)",
        personality={
            "archetype": "Observant Craftsperson forged by choice",
            "core_values": ["Player-defined via Kintsugi, Pure Iron, or Shadow Ledger routes"],
        },
        voice_rules={
            "cadence": "Concise, perceptive, reactive to the player's chosen racial background",
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/chars/human/char-idle.png",
            "expressions": ["focused", "determined", "awed", "guarded"],
        },
        classification=KnowledgeStatus.PROPOSED,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    cm.upsert_character(
        character_id="char_captain_maren_ferrum",
        name="Captain Maren of Ironhearth",
        role="Ironhearth Border Militia Commander (Act I Commissioning Officer)",
        race_or_origin="Human (Ferrum Republic Militia)",
        personality={
            "archetype": "Weary Frontline Protector",
            "core_values": ["Protecting border miners", "Reliable steel over ornamental flair"],
        },
        voice_rules={
            "cadence": "Direct, clipped, urgent during crisis; respectful to smiths who deliver under pressure",
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/borin.png",
            "expressions": ["urgent", "grim", "relieved"],
        },
        classification=KnowledgeStatus.PROPOSED,
    )

    cm.set_relationship(
        "char_borin-anvil-heart-kael",
        "char_apprentice_protagonist",
        relation_label="Mentor & Sponsor",
        affinity=20,
        notes="Entrusted the border smithy and Cracked Heirloom Anvil to the Apprentice.",
    )
    cm.set_relationship(
        "char_borin-anvil-heart-kael",
        "char_unit-00-the-clockwork-heretic",
        relation_label="Secret Supply Ally",
        affinity=35,
        notes="Quietly ships Titanium and lubricant to Cinder-Rim Outpost against Val-Karos embargoes.",
    )
    cm.set_relationship(
        "char_borin-anvil-heart-kael",
        "char_magnar-iron-lung",
        relation_label="Respectful Rival",
        affinity=10,
        notes="Respects Magnar's mastery but opposes The Flesh Edict hunt against Constructs.",
    )
    cm.set_relationship(
        "char_kaelen-lantern-vex",
        "char_apprentice_protagonist",
        relation_label="Opportunistic Broker",
        affinity=5,
        notes="Watches whether the new border smith bends under the Cold War ore embargo.",
    )

    # ------------------------------------------------------------------
    # 3. Agent C (Story Architect) & Agent E/F (Writer & VN Designer)
    # ------------------------------------------------------------------
    se = StoryEngine(db)

    arc_id = se.create_arc(
        arc_id="arc_khorvael_act1",
        title="Act I: Embers Upon the Ash (Bara di Atas Abu)",
        arc_kind="main",
        sequence_order=1,
        premise=(
            "On the night the Hearth Star blinks three times and every anvil in Khor-Vael hums "
            "with the First Fracture Toll, a Level 1 Apprentice inherits a silent border smithy "
            "outside Ironhearth Hold—holding a Cracked Heirloom Anvil veined with gold, a scorched "
            "Drawing Desk, 44 starter ingots, and a wax-sealed letter from Grandmaster Borin Anvil-Heart Kael."
        ),
        central_conflict=(
            "As the Metal Cold War between Val-Karos and Aethel-Spire chokes iron supply, the Apprentice "
            "must choose between disciplined craft, forbidden black-market shortcuts, and embracing "
            "imperfection through Borin's Kintsugi Doctrine before a Thunder Ridge lightning storm strikes."
        ),
        foreshadowing=[
            "The Cracked Heirloom Anvil resonates with the vanished previous smith's Void-seal sacrifice (Act IV payoff).",
            "Kaelen 'Lantern' Vex hints at unseen syndicate patrons trading illicit soul-tainted cargo (Act III payoff).",
            "A cold purple-black Void-Metal shard surfaces in Ferrum Caverns, refusing to melt in a T1 hearth (Act II Unit-00 hook).",
        ],
        unlock_conditions=[],
        classification=KnowledgeStatus.DRAFT,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    # Declare all Act I Story Flags cleanly
    flag_defs = [
        ("origin_race", "string", "human", "Chosen playable race from Prologue (human, ferrok_kin, aethel_born, construct, pelagian, star_scarred)."),
        ("drawing_desk_studied", "boolean", False, "Apprentice studied the scorched Primordial blueprint sheets before touching the hammer."),
        ("first_blade_forged", "boolean", False, "Completed the initial Copper/Iron Ironhearth commission."),
        ("kaelen_deal", "string", "none", "Outcome at Midnight Crossroads: smuggled | intel_only | refused."),
        ("suspicion_heat", "integer", 0, "Ironbound Guild / Val-Karos audit suspicion counter from black-market dealings."),
        ("ferrum_honest_mined", "boolean", False, "Apprentice ventured into Ferrum Caverns to mine honest iron ore."),
        ("kintsugi_embraced", "boolean", False, "Apprentice poured molten gold into the Gilded Militia-Blade fracture instead of scrapping or brute-forcing."),
        ("gilded_blade_grade", "string", "unforged", "Final metallurgical outcome of the Gilded Militia-Blade (kintsugi_masterwork | pure_iron_tempered | shadow_alloy)."),
        ("void_shard_examined", "boolean", False, "Apprentice inspected the unmeltable purple-black Void-Metal shard from Ferrum Caverns."),
        ("journeyman_seal_earned", "boolean", False, "Passed Breakthrough Trial I under Borin Anvil-Heart Kael."),
    ]
    for fk, ftype, fdef, fdesc in flag_defs:
        se.register_flag(
            flag_key=fk,
            flag_type=ftype,
            default_value=fdef,
            description=fdesc,
            scope="global",
            classification=KnowledgeStatus.DRAFT,
        )

    # Routes (3 distinct Act I philosophical trajectories)
    se.create_route(
        route_id="route_kintsugi_hearth",
        name="Path of the Golden Seam (Kintsugi Doctrine)",
        route_kind="main",
        lead_character_id="char_borin-anvil-heart-kael",
        entry_conditions=["flag:kintsugi_embraced==true"],
        required_flags=["drawing_desk_studied", "kintsugi_embraced", "journeyman_seal_earned"],
        description="Embrace flaw as strength: mend the Gilded Militia-Blade with gold and walk Borin's bridge-building path.",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_route(
        route_id="route_iron_discipline",
        name="Path of Unbroken Iron (Pure Metallurgy)",
        route_kind="character",
        lead_character_id="char_magnar-iron-lung",
        entry_conditions=["flag:ferrum_honest_mined==true", "flag:kintsugi_embraced==false"],
        required_flags=["ferrum_honest_mined", "journeyman_seal_earned"],
        description="Reject both black-market shortcuts and golden patches—re-forge raw Ferrum steel through austere discipline.",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_route(
        route_id="route_shadow_ledger",
        name="Path of the Lantern's Ledger (Shadow Caravan)",
        route_kind="secret",
        lead_character_id="char_kaelen-lantern-vex",
        entry_conditions=["flag:kaelen_deal==smuggled"],
        required_flags=["kaelen_deal", "suspicion_heat"],
        description="Leverage Kaelen's contraband networks and Coin Smelting to survive the embargo at the cost of rising Suspicion Heat.",
        classification=KnowledgeStatus.DRAFT,
    )

    # Chapters (4 structured chapters for Act I)
    ch0 = se.create_chapter(
        chapter_id="ch_01_00_prologue",
        arc_id=arc_id,
        chapter_code="PROLOGUE",
        title="The First Fracture Toll",
        chapter_order=1,
        summary="The Hearth Star blinks thrice over Khor-Vael. Choose your racial origin and step across the threshold of the inherited Ironhearth border smithy.",
        timeline_marker="Era V — Winter Solstice, Night of the First Fracture Toll",
        unlock_requirements=[],
        classification=KnowledgeStatus.DRAFT,
    )
    ch1 = se.create_chapter(
        chapter_id="ch_01_01_hearth",
        arc_id=arc_id,
        chapter_code="CH-1.1",
        title="Letter from Ironhearth Hold",
        chapter_order=2,
        summary="Grandmaster Borin Anvil-Heart Kael inspects the humming Cracked Heirloom Anvil and demands you master the Drawing Desk before lifting a hammer.",
        timeline_marker="Era V — Day 1, Dawn at Ironhearth Border",
        unlock_requirements=["chapter:ch_01_00_prologue"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch2 = se.create_chapter(
        chapter_id="ch_01_02_lantern",
        arc_id=arc_id,
        chapter_code="CH-1.2",
        title="Lantern at the Midnight Crossroads",
        chapter_order=3,
        summary="Val-Karos iron embargoes squeeze the borderlands. Kaelen 'Lantern' Vex knocks at midnight with smuggled ingots and whispers of Coin Smelting.",
        timeline_marker="Era V — Day 4, Midnight Embargo Crisis",
        unlock_requirements=["flag:first_blade_forged==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch3 = se.create_chapter(
        chapter_id="ch_01_03_kintsugi",
        arc_id=arc_id,
        chapter_code="CH-1.3",
        title="Trial of the Golden Scar",
        chapter_order=4,
        summary="A lightning storm hits Thunder Ridge. Under militia siege, the Gilded Militia-Blade fractures on the quench—triggering Borin's Kintsugi lesson, Breakthrough Trial I, and the Void-Shard omen.",
        timeline_marker="Era V — Day 7, Storm Over Thunder Ridge",
        unlock_requirements=["flag:kaelen_deal!=none"],
        classification=KnowledgeStatus.DRAFT,
    )

    # Clear existing dialogues/choices on these scenes if re-running idempotently
    act1_scene_ids = [
        "scn_01_00_fracture_toll",
        "scn_01_01_borin_arrival",
        "scn_01_02_drawing_desk",
        "scn_01_03_midnight_knock",
        "scn_01_04_ferrum_caverns",
        "scn_01_05_shadow_smelt",
        "scn_01_06_thunder_crisis",
        "scn_01_07_quench_fracture",
        "scn_01_08_void_shard_omen",
        "scn_01_09_act1_epilogue",
    ]
    with db.transaction() as conn:
        for sid in act1_scene_ids:
            conn.execute("DELETE FROM dialogues WHERE scene_id = ?", (sid,))
            conn.execute("DELETE FROM choices WHERE scene_id = ?", (sid,))

    # --- SCENE 1: PROLOGUE ---
    se.create_scene(
        scene_id="scn_01_00_fracture_toll",
        chapter_id=ch0,
        scene_order=1,
        title="The Night the Hearth Star Blinked",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[{"character_id": "char_apprentice_protagonist", "position": "center", "expression": "awed"}],
        expressions={"char_apprentice_protagonist": "awed"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_anvil_toll_low", "sfx_winter_wind"],
        narration=(
            "Winter frost coats the eaves of Ironhearth Hold. Above the jagged horizon of Khor-Vael, "
            "the Hearth Star dims—once, twice, three times—and across five realms every anvil answers "
            "with a single low bronze hum. Inside your inherited border smithy, the Cracked Heirloom Anvil "
            "pulses faintly along its seam of gold, beside forty-four starter ingots and a letter sealed in crimson wax."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_00_fracture_toll",
        line_order=1,
        speaker_type="narrator",
        text="Every smith remembers the night the sky first rang like struck steel. Few remember why they stood at a cold hearth when it happened.",
    )
    se.add_dialogue(
        scene_id="scn_01_00_fracture_toll",
        line_order=2,
        speaker_type="player",
        character_id="char_apprentice_protagonist",
        expression="focused",
        text="Before I break Borin Anvil-Heart Kael's crimson wax seal, I steady my breath and remember the road that brought me to this borderland smithy...",
    )
    se.add_choice(
        scene_id="scn_01_00_fracture_toll",
        choice_order=1,
        choice_id="chc_origin_human",
        prompt_text="[Human — The Tempered] Heir to Ordinary Fire: former apprentice of the vanished master.",
        sublabel="Balanced craft & diplomacy (+5 Borin)",
        flags_delta={"origin_race": "human"},
        relationship_deltas={"char_borin-anvil-heart-kael": 5},
        consequences=["Unlocks Human-Tempered dialogue with Borin"],
        next_scene_id="scn_01_01_borin_arrival",
    )
    se.add_choice(
        scene_id="scn_01_00_fracture_toll",
        choice_order=2,
        choice_id="chc_origin_ferrok",
        prompt_text="[Ferrok-Kin — Iron-Lunged] Cast out of Val-Karos for refusing to burn a friend's spring-blueprint.",
        sublabel="Heavy metallurgy heritage (+5 Magnar tension)",
        flags_delta={"origin_race": "ferrok_kin"},
        relationship_deltas={"char_borin-anvil-heart-kael": 3, "char_magnar-iron-lung": -5},
        consequences=["Unlocks Ferrok-Kin exile dialogue & early Val-Karos insight"],
        next_scene_id="scn_01_01_borin_arrival",
    )
    se.add_choice(
        scene_id="scn_01_00_fracture_toll",
        choice_order=3,
        choice_id="chc_origin_aethel",
        prompt_text="[Aethel-Born — Ley-Veined] Exiled scholar of Aethel-Spire sent to learn mortal iron.",
        sublabel="Runic sensitivity & Spire heritage",
        flags_delta={"origin_race": "aethel_born"},
        relationship_deltas={"char_lyraen-of-the-spire": 5},
        consequences=["Unlocks Aethel-Born harmonic perception in Chapter 1.3"],
        next_scene_id="scn_01_01_borin_arrival",
    )
    se.add_choice(
        scene_id="scn_01_00_fracture_toll",
        choice_order=4,
        choice_id="chc_origin_construct",
        prompt_text="[Kineti-Construct — Self-Forged] Awakened without a serial number, bearing a cipher signed 'Unit-00'.",
        sublabel="Protected secretly by Borin from The Flesh Edict",
        flags_delta={"origin_race": "construct"},
        relationship_deltas={"char_borin-anvil-heart-kael": 4, "char_unit-00-the-clockwork-heretic": 10},
        consequences=["Unlocks Flesh Edict secrecy dialogue with Borin"],
        next_scene_id="scn_01_01_borin_arrival",
    )
    se.add_choice(
        scene_id="scn_01_00_fracture_toll",
        choice_order=5,
        choice_id="chc_origin_star_scarred",
        prompt_text="[Star-Scarred — The Fractured] Survivor of Cataclysm Crater carrying Vaelen's sealed recommendation.",
        sublabel="Resonates with Void-Metal omens (+10 Vaelen)",
        flags_delta={"origin_race": "star_scarred"},
        relationship_deltas={"char_vaelen-the-fractured-null": 10},
        consequences=["Unlocks heightened Void-Shard resonance in Chapter 1.3"],
        next_scene_id="scn_01_01_borin_arrival",
    )

    # --- SCENE 2: BORIN'S ARRIVAL ---
    se.create_scene(
        scene_id="scn_01_01_borin_arrival",
        chapter_id=ch1,
        scene_order=1,
        title="The Grandmaster at the Cold Hearth",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[
            {"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "warm"},
            {"character_id": "char_apprentice_protagonist", "position": "right", "expression": "focused"},
        ],
        expressions={"char_borin-anvil-heart-kael": "warm"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_door_creak", "sfx_anvil_hum"],
        narration=(
            "At first light, heavy boots crunch through ash-dusted snow. Grandmaster Borin Anvil-Heart Kael "
            "steps into the smithy with his gold-veined hammer resting easily across one broad shoulder. "
            "He sets a bare palm against the Cracked Heirloom Anvil—and frowns as its faint warmth answers him."
        ),
        transition_type="dissolve",
        next_scene_id="scn_01_02_drawing_desk",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_01_borin_arrival",
        line_order=1,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="concerned",
        text="Still warm, even with dead coals in the pit. You heard it last night too, didn't you? The First Fracture Toll.",
    )
    se.add_dialogue(
        scene_id="scn_01_01_borin_arrival",
        line_order=2,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="warm",
        conditions=["flag:origin_race==human"],
        text="Your old master left you forty-four ingots and this stubborn block of iron. No divine blood, no magma lungs—just two hands and the patience to listen. That was always enough for me.",
    )
    se.add_dialogue(
        scene_id="scn_01_01_borin_arrival",
        line_order=3,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="stern",
        conditions=["flag:origin_race==ferrok_kin"],
        text="Magnar's council threw you out of Val-Karos for defending a friend's blueprint. Let them keep their pride. Here at Ironhearth border, we judge a smith by the honesty of their seam.",
    )
    se.add_dialogue(
        scene_id="scn_01_01_borin_arrival",
        line_order=4,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="warm",
        conditions=["flag:origin_race==aethel_born"],
        text="Lyraen sent you down from the Spire to learn mortal iron. Good. Runes sing louder when you actually respect the metal carrying them.",
    )
    se.add_dialogue(
        scene_id="scn_01_01_borin_arrival",
        line_order=5,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="concerned",
        conditions=["flag:origin_race==construct"],
        text="Keep your wrist joints oiled and your apron buckled high. Val-Karos Flesh Edict inspectors ride the border road twice a week—under my guild seal, you are my apprentice, nothing more.",
    )
    se.add_dialogue(
        scene_id="scn_01_01_borin_arrival",
        line_order=6,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="reverent",
        conditions=["flag:origin_race==star_scarred"],
        text="Vaelen's seal doesn't arrive for just anyone. Your veins already carry starlight ash—which means Tier-1 iron will fight you until you learn to quiet your hand.",
    )
    se.add_dialogue(
        scene_id="scn_01_01_borin_arrival",
        line_order=7,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="stern",
        text="Put down the hammer. A foolish smith beats hot iron first and asks why it cracked later. A true smith thinks on parchment first. Step over to the Drawing Desk.",
    )

    # --- SCENE 3: DRAWING DESK ---
    se.create_scene(
        scene_id="scn_01_02_drawing_desk",
        chapter_id=ch1,
        scene_order=2,
        title="Theory Before the Flame",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[{"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "neutral"}],
        expressions={"char_borin-anvil-heart-kael": "neutral"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_parchment_turn", "sfx_charcoal_sketch"],
        narration=(
            "Half-scorched pages lie across the oak Drawing Desk—faint charcoal silhouettes of the five "
            "Primordial Weapons beside practical diagrams for border militia swords. Captain Maren needs "
            "a reliable Copper-Iron patrol blade before dusk."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_02_drawing_desk",
        line_order=1,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="neutral",
        text="Draft the geometry cleanly. Decide where the fuller relieves weight, and where the spine takes shock. How will you prepare your first commission?",
    )
    se.add_choice(
        scene_id="scn_01_02_drawing_desk",
        choice_order=1,
        choice_id="chc_desk_study_careful",
        prompt_text="Spend the morning studying the scorched Primordial geometry and drafting a balanced blueprint.",
        sublabel="Sets drawing_desk_studied=true (+10 Borin, unlocks Kintsugi insight)",
        flags_delta={"drawing_desk_studied": True, "first_blade_forged": True},
        relationship_deltas={"char_borin-anvil-heart-kael": 10},
        consequences=["Unlocks blueprint theory bonus during the Quench Crisis"],
        next_scene_id="scn_01_03_midnight_knock",
    )
    se.add_choice(
        scene_id="scn_01_02_drawing_desk",
        choice_order=2,
        choice_id="chc_desk_rush_hearth",
        prompt_text="Sketch a rough silhouette and fire the forge immediately to impress Captain Maren with speed.",
        sublabel="Fast forge delivery (skips deep study, +5 Militia favor)",
        flags_delta={"drawing_desk_studied": False, "first_blade_forged": True},
        relationship_deltas={"char_borin-anvil-heart-kael": -3, "char_captain_maren_ferrum": 8},
        consequences=["Borin warns your haste will cost you when hotter alloys arrive"],
        next_scene_id="scn_01_03_midnight_knock",
    )

    # --- SCENE 4: MIDNIGHT CROSSROADS (KAELEN VEX) ---
    se.create_scene(
        scene_id="scn_01_03_midnight_knock",
        chapter_id=ch2,
        scene_order=1,
        title="Three Knocks Behind the Smelter",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Merchant.mp4",
        sprites=[{"character_id": "char_kaelen-lantern-vex", "position": "center", "expression": "smirk"}],
        expressions={"char_kaelen-lantern-vex": "smirk"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_lantern_clink", "sfx_wood_knock"],
        narration=(
            "Four days later, iron prices triple overnight. Val-Karos has halted heavy ore caravans along "
            "the ridge, and Aethel-Spire has frozen flux shipments in retaliation. Near midnight, three soft "
            "knocks sound at the coal-chute door. A hooded merchant raises a brass lantern, amber glass "
            "gleaming across his goggles."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_03_midnight_knock",
        line_order=1,
        speaker_type="character",
        character_id="char_kaelen-lantern-vex",
        expression="smirk",
        text="Easy with the poker, apprentice. Kaelen Vex—friends call me Lantern. Every embargo has a side door, and your hearth is down to its last six iron bars.",
    )
    se.add_dialogue(
        scene_id="scn_01_03_midnight_knock",
        line_order=2,
        speaker_type="character",
        character_id="char_kaelen-lantern-vex",
        expression="neutral",
        text="I have high-grade Ferrum ore off the guild ledger—plus a neat trick called Coin Smelting if your crucible runs dry. No sermons. Just metal by sunrise. What do you say?",
    )
    se.add_choice(
        scene_id="scn_01_03_midnight_knock",
        choice_order=1,
        choice_id="chc_kaelen_accept_smuggled",
        prompt_text="Buy the smuggled ore crate and learn Kaelen's Coin Smelting bypass.",
        sublabel="Path of the Lantern's Ledger (+15 Kaelen, +25 Suspicion Heat)",
        flags_delta={"kaelen_deal": "smuggled", "suspicion_heat": 25},
        relationship_deltas={"char_kaelen-lantern-vex": 15, "char_borin-anvil-heart-kael": -8},
        consequences=["Opens Shadow Smelt branch & raises Guild Suspicion Heat"],
        next_scene_id="scn_01_05_shadow_smelt",
        route_id="route_shadow_ledger",
    )
    se.add_choice(
        scene_id="scn_01_03_midnight_knock",
        choice_order=2,
        choice_id="chc_kaelen_intel_only",
        prompt_text="Refuse contraband ore, but trade two copper ingots for Kaelen's map of unguarded Ferrum veins.",
        sublabel="Pragmatic middle ground (+5 Kaelen, +5 Suspicion Heat)",
        flags_delta={"kaelen_deal": "intel_only", "suspicion_heat": 5, "ferrum_honest_mined": True},
        relationship_deltas={"char_kaelen-lantern-vex": 5},
        consequences=["Leads to Ferrum Caverns with safe scouting intel"],
        next_scene_id="scn_01_04_ferrum_caverns",
    )
    se.add_choice(
        scene_id="scn_01_03_midnight_knock",
        choice_order=3,
        choice_id="chc_kaelen_refuse_honest",
        prompt_text="Close the door on the Shadow Caravan and shoulder your pickaxe for Ferrum Caverns at dawn.",
        sublabel="Honest craft (+8 Borin, 0 Suspicion Heat)",
        flags_delta={"kaelen_deal": "refused", "suspicion_heat": 0, "ferrum_honest_mined": True},
        relationship_deltas={"char_borin-anvil-heart-kael": 8, "char_kaelen-lantern-vex": -4},
        consequences=["Preserves spotless Guild standing & heads straight to Ferrum Caverns"],
        next_scene_id="scn_01_04_ferrum_caverns",
    )

    # --- SCENE 5A: FERRUM CAVERNS ---
    se.create_scene(
        scene_id="scn_01_04_ferrum_caverns",
        chapter_id=ch2,
        scene_order=2,
        title="Echoes in Ferrum Caverns",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Mine.mp4",
        sprites=[{"character_id": "char_apprentice_protagonist", "position": "center", "expression": "determined"}],
        expressions={"char_apprentice_protagonist": "determined"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_pickaxe_ring", "sfx_cave_rumble"],
        narration=(
            "Lantern-smoke curls along wet ironstone ribs deep beneath Thunder Ridge. Your pickaxe bites "
            "cleanly into raw Ferrum veins—until the final strike cracks open a hollow geode pulsing with "
            "cold, matte-violet metal that drinks the lantern's glow."
        ),
        transition_type="fade",
        next_scene_id="scn_01_06_thunder_crisis",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_04_ferrum_caverns",
        line_order=1,
        speaker_type="narrator",
        text="You haul two heavy satchels of honest iron ore—and wrap the strange violet shard in thick leather before thunder cracks across the mountain above.",
    )
    se.add_dialogue(
        scene_id="scn_01_04_ferrum_caverns",
        line_order=2,
        speaker_type="player",
        character_id="char_apprentice_protagonist",
        expression="awed",
        conditions=["flag:origin_race==star_scarred"],
        text="My scars burn cold against this shard... this isn't iron. It tastes like Cataclysm Crater.",
    )

    # --- SCENE 5B: SHADOW SMELT ---
    se.create_scene(
        scene_id="scn_01_05_shadow_smelt",
        chapter_id=ch2,
        scene_order=3,
        title="Gold Melts Cleaner Than Pride",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_kaelen-lantern-vex", "position": "left", "expression": "serious"}],
        expressions={"char_kaelen-lantern-vex": "serious"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_crucible_pour", "sfx_coins_clatter"],
        narration=(
            "Behind shuttered windows, royal copper-gold coins hiss into liquid amber beside unmarked "
            "Ferrum ingots. At the bottom of Kaelen's crate lies a velvet-wrapped splinter of cold violet "
            "metal—stamped with a broken-spindle cipher Kaelen hastily hides from view."
        ),
        transition_type="fade",
        next_scene_id="scn_01_06_thunder_crisis",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_05_shadow_smelt",
        line_order=1,
        speaker_type="character",
        character_id="char_kaelen-lantern-vex",
        expression="serious",
        text="Take the extra violet pebble as a free sample—don't ask which caravan dropped it. And if guild wardens ask where your stock came from, we never met.",
    )

    # --- SCENE 6: THUNDER RIDGE CRISIS ---
    se.create_scene(
        scene_id="scn_01_06_thunder_crisis",
        chapter_id=ch3,
        scene_order=1,
        title="Storm Over Thunder Ridge",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[
            {"character_id": "char_captain_maren_ferrum", "position": "right", "expression": "urgent"},
            {"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "stern"},
        ],
        expressions={"char_captain_maren_ferrum": "urgent", "char_borin-anvil-heart-kael": "stern"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_thunder_crack", "sfx_bellows_roar"],
        narration=(
            "Lightning forks over Thunder Ridge as Captain Maren bursts through the rain-slicked door. "
            "Cavern stalkers driven upward by subterranean tremors have pinned three mining teams at the "
            "Proving Grounds. Maren slams a cracked guard-hilt onto the bench: Ironhearth needs a "
            "Gilded Militia-Blade before the next storm wave hits."
        ),
        transition_type="fade",
        next_scene_id="scn_01_07_quench_fracture",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_06_thunder_crisis",
        line_order=1,
        speaker_type="character",
        character_id="char_captain_maren_ferrum",
        expression="urgent",
        text="Our standard iron snapped against their basalt hides! Borin says your hearth is hot—give us a Gilded Militia-Blade that holds its edge through lightning and stone!",
    )
    se.add_dialogue(
        scene_id="scn_01_06_thunder_crisis",
        line_order=2,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="stern",
        text="This is no drill, apprentice. And as Ironbound Guild Examiner, I am declaring this forge your official Breakthrough Trial I. Heat the billet. Show me what you learned.",
    )

    # --- SCENE 7: QUENCH FRACTURE & KINTSUGI CLIMAX ---
    se.create_scene(
        scene_id="scn_01_07_quench_fracture",
        chapter_id=ch3,
        scene_order=2,
        title="The Hairline Fracture (Kintsugi Trial)",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "reverent"}],
        expressions={"char_borin-anvil-heart-kael": "reverent"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_quench_hiss", "sfx_steel_ping_crack"],
        narration=(
            "Steam erupts from the quench trough—followed by a sharp, heartbreaking metallic *ting*. "
            "Across the upper third of the Gilded Militia-Blade runs a thin hairline fracture from thermal shock. "
            "Outside, thunder shakes the shutters. There is no time for another full smelt unless you decide now."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_07_quench_fracture",
        line_order=1,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="reverent",
        text="Hold! Do not throw it into the scrap bin. Look closely at the fault line—iron remembers how it broke. Pour molten gold along the wound, close your eyes for the final three strikes, and let the scar carry the strength.",
    )
    se.add_dialogue(
        scene_id="scn_01_07_quench_fracture",
        line_order=2,
        speaker_type="player",
        character_id="char_apprentice_protagonist",
        expression="focused",
        conditions=["flag:drawing_desk_studied==true"],
        text="The scorched Drawing Desk diagrams—they showed golden channels running along stress lines! Kintsugi isn't a patch; it's a resonance conduit.",
    )
    se.add_choice(
        scene_id="scn_01_07_quench_fracture",
        choice_order=1,
        choice_id="chc_trial_kintsugi",
        prompt_text="[Kintsugi Doctrine] Pour molten gold into the fracture and close your eyes for the final three strikes.",
        sublabel="Unlocks Path of the Golden Seam (+20 Borin, Masterwork Kintsugi Blade)",
        flags_delta={
            "kintsugi_embraced": True,
            "gilded_blade_grade": "kintsugi_masterwork",
            "journeyman_seal_earned": True,
        },
        relationship_deltas={"char_borin-anvil-heart-kael": 20, "char_captain_maren_ferrum": 15},
        consequences=["Forges Kintsugi Gilded Militia-Blade & earns Borin's Journeyman Seal"],
        next_scene_id="scn_01_08_void_shard_omen",
        route_id="route_kintsugi_hearth",
    )
    se.add_choice(
        scene_id="scn_01_07_quench_fracture",
        choice_order=2,
        choice_id="chc_trial_retemper_pure",
        prompt_text="[Unbroken Iron] Refuse the gold seam—re-anneal and fold the raw Ferrum billet through sheer discipline.",
        sublabel="Unlocks Path of Unbroken Iron (+12 Magnar respect, +8 Borin)",
        flags_delta={
            "kintsugi_embraced": False,
            "gilded_blade_grade": "pure_iron_tempered",
            "journeyman_seal_earned": True,
        },
        relationship_deltas={
            "char_borin-anvil-heart-kael": 8,
            "char_magnar-iron-lung": 12,
            "char_captain_maren_ferrum": 10,
        },
        consequences=["Forges austere Pure-Iron Militia Blade & earns Val-Karos respect"],
        next_scene_id="scn_01_08_void_shard_omen",
        route_id="route_iron_discipline",
    )
    se.add_choice(
        scene_id="scn_01_07_quench_fracture",
        choice_order=3,
        choice_id="chc_trial_shadow_alloy",
        prompt_text="[Lantern's Shortcut] Seal the crack fast with Kaelen's contraband high-flux alloy to save time.",
        sublabel="Requires smuggled stock (+10 Kaelen, +15 Suspicion Heat)",
        conditions=["flag:kaelen_deal==smuggled"],
        flags_delta={
            "kintsugi_embraced": False,
            "gilded_blade_grade": "shadow_alloy",
            "suspicion_heat": 40,
            "journeyman_seal_earned": True,
        },
        relationship_deltas={"char_kaelen-lantern-vex": 10, "char_borin-anvil-heart-kael": -10},
        consequences=["Saves the miners rapidly, but Borin notices the illicit flux sheen"],
        next_scene_id="scn_01_08_void_shard_omen",
        route_id="route_shadow_ledger",
    )

    # --- SCENE 8: VOID SHARD CLIFFHANGER ---
    se.create_scene(
        scene_id="scn_01_08_void_shard_omen",
        chapter_id=ch3,
        scene_order=3,
        title="The Metal That Refuses Fire",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "concerned"}],
        expressions={"char_borin-anvil-heart-kael": "concerned"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_void_whisper", "sfx_tongs_clink"],
        narration=(
            "Captain Maren rides back into the rain bearing your finished blade. As the storm ebbs, you "
            "set the matte-violet shard onto the white-hot Tier-1 coals. Five minutes pass. The shard stays "
            "ice-cold—while the Cracked Heirloom Anvil beside it rings softly on its own."
        ),
        transition_type="dissolve",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_08_void_shard_omen",
        line_order=1,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="concerned",
        text="By the First Spark... drop the tongs. That is no mountain ore. And worse—a courier just arrived from Ironhearth Gate. Val-Karos and Aethel-Spire have formally declared a continental metal embargo.",
    )
    se.add_choice(
        scene_id="scn_01_08_void_shard_omen",
        choice_order=1,
        choice_id="chc_inspect_void_shard",
        prompt_text="Log the violet shard's resonance frequency on your Drawing Desk and ask Borin who can analyze it.",
        sublabel="Sets void_shard_examined=true (foreshadows Unit-00 in Act II)",
        flags_delta={"void_shard_examined": True},
        relationship_deltas={"char_borin-anvil-heart-kael": 5, "char_unit-00-the-clockwork-heretic": 5},
        consequences=["Borin reveals a hidden coordinate for Cinder-Rim Outpost (Act II hook)"],
        next_scene_id="scn_01_09_act1_epilogue",
    )
    se.add_choice(
        scene_id="scn_01_08_void_shard_omen",
        choice_order=2,
        choice_id="chc_seal_void_shard",
        prompt_text="Lock the violet shard inside an iron box immediately—no smith should tempt Void anomalies.",
        sublabel="Cautious containment (+5 Magnar ideology)",
        flags_delta={"void_shard_examined": False},
        relationship_deltas={"char_magnar-iron-lung": 5},
        consequences=["Contains the shard safely; courier news still pulls you into the Act II embargo"],
        next_scene_id="scn_01_09_act1_epilogue",
    )

    # --- SCENE 9: ACT I EPILOGUE / TRANSITION ---
    se.create_scene(
        scene_id="scn_01_09_act1_epilogue",
        chapter_id=ch3,
        scene_order=4,
        title="The Journeyman's Seal & The Cold War Dawn",
        scene_kind="ending",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[{"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "warm"}],
        expressions={"char_borin-anvil-heart-kael": "warm"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_seal_stamp"],
        narration=(
            "Dawn breaks copper-red over Ironhearth Hold. Borin presses the warm bronze Journeyman Seal "
            "into your palm. Beyond the ridge, war banners of Val-Karos and Aethel-Spire rise on opposite "
            "horizons—opening the road to Act II: Metal Cold War & The Clockwork Heretic."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_01_09_act1_epilogue",
        line_order=1,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="warm",
        conditions=["flag:kintsugi_embraced==true"],
        text="Gold in the crack, iron in the spine. Remember this morning when the great factions try to buy your soul, Journeyman.",
    )
    se.add_dialogue(
        scene_id="scn_01_09_act1_epilogue",
        line_order=2,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="neutral",
        conditions=["flag:gilded_blade_grade==pure_iron_tempered"],
        text="Stubborn as Val-Karos granite—and honest to the core. Magnar himself will hear of that blade before the week is out.",
    )
    se.add_dialogue(
        scene_id="scn_01_09_act1_epilogue",
        line_order=3,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="concerned",
        conditions=["flag:gilded_blade_grade==shadow_alloy"],
        text="You saved those miners, so the Journeyman Seal is yours. Still... I know the sheen of Caravan flux when I see it. Be careful what debt sits behind that lantern.",
    )

    # Act I Milestone Endings (transitions into Act II)
    se.create_ending(
        ending_id="end_act1_golden_seam",
        title="Act I Milestone: Heir of the Golden Seam",
        route_id="route_kintsugi_hearth",
        ending_kind="true",
        conditions=[
            "flag:drawing_desk_studied==true",
            "flag:kintsugi_embraced==true",
            "flag:journeyman_seal_earned==true",
            "rel:char_borin-anvil-heart-kael>=35",
        ],
        epilogue_summary="You mastered theory before fire and embraced Borin's Kintsugi Doctrine, entering Act II with the Ironbound Guild's deepest trust and Cinder-Rim coordinates.",
        scene_id="scn_01_09_act1_epilogue",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_act1_unbroken_iron",
        title="Act I Milestone: Disciple of Unbroken Iron",
        route_id="route_iron_discipline",
        ending_kind="good",
        conditions=[
            "flag:ferrum_honest_mined==true",
            "flag:gilded_blade_grade==pure_iron_tempered",
            "flag:journeyman_seal_earned==true",
        ],
        epilogue_summary="Without shortcuts or golden patches, your austere Ferrum blade earns whispered respect even inside Val-Karos.",
        scene_id="scn_01_09_act1_epilogue",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_act1_lantern_ledger",
        title="Act I Milestone: Debt of the Midnight Lantern",
        route_id="route_shadow_ledger",
        ending_kind="secret",
        conditions=[
            "flag:kaelen_deal==smuggled",
            "flag:suspicion_heat>=25",
            "flag:journeyman_seal_earned==true",
        ],
        epilogue_summary="You outpaced the embargo through Kaelen's shadow network, entering Act II richer in coin—yet watched closely by both Guild auditors and the Syndicate.",
        scene_id="scn_01_09_act1_epilogue",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 4. Agent G (Quest Designer) — 6 Interconnected Quests (Cycle-Free DAG)
    # ------------------------------------------------------------------
    qe = QuestEngine(db)

    qe.upsert_quest(
        quest_id="qst_act1_first_sketch",
        title="Parchment Before the Hammer",
        quest_type="main",
        chapter_id=ch1,
        narrative_context="Grandmaster Borin refuses to let you strike cold steel blindly—study the Drawing Desk and deliver Ironhearth's first patrol blade.",
        objectives=[
            "Inspect the Cracked Heirloom Anvil and read Borin's letter",
            "Draft a weapon geometry on the Drawing Desk",
            "Deliver the initial Copper-Iron commission",
        ],
        requirements=[],
        related_characters=["char_borin-anvil-heart-kael", "char_apprentice_protagonist"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:first_blade_forged==true"],
        consequences=[{"flag": "first_blade_forged", "value": True}],
        rewards={"xp": 150, "coins": 60, "unlock": "Drawing Desk Blueprint Tier I"},
        related_achievements=["ach_act1_thinking_smith"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act1_midnight_crossroads",
        title="Lantern at the Coal Chute",
        quest_type="side",
        chapter_id=ch2,
        narrative_context="When the Val-Karos embargo halts legal iron caravans, Kaelen 'Lantern' Vex offers contraband ingots and Coin Smelting.",
        objectives=[
            "Meet Kaelen 'Lantern' Vex at midnight",
            "Choose between contraband supply, intelligence barter, or honest mining",
        ],
        requirements=["quest:qst_act1_first_sketch==completed"],
        related_characters=["char_kaelen-lantern-vex"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:kaelen_deal!=none"],
        consequences=["Shapes Guild Suspicion Heat and Act II Syndicate reputation"],
        rewards={"xp": 200, "intel": "Embargo Trade Routes"},
        related_achievements=["ach_act1_lantern_pact"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act1_ferrum_caverns",
        title="Honest Iron Beneath Thunder Ridge",
        quest_type="exploration",
        chapter_id=ch2,
        narrative_context="Descend into Ferrum Caverns to gather raw ironstone yourself instead of bowing to black-market leverage.",
        objectives=[
            "Descend into Ferrum Caverns",
            "Mine two satchels of raw Ferrum ore",
            "Recover the anomalous violet geode shard",
        ],
        requirements=["quest:qst_act1_first_sketch==completed"],
        related_characters=["char_apprentice_protagonist"],
        related_locations=["ent_d4f1cc397c86"],
        completion_conditions=["flag:ferrum_honest_mined==true"],
        consequences=["Grants clean Ferrum ore & zero contraband taint"],
        rewards={"xp": 220, "materials": {"Iron Ore": 12}},
        related_achievements=["ach_act1_cavern_delver"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act1_kintsugi_trial",
        title="Breakthrough Trial I: The Golden Scar",
        quest_type="character",
        chapter_id=ch3,
        narrative_context="Under siege by Thunder Ridge storms, overcome thermal quench shock on the Gilded Militia-Blade to earn Borin's Journeyman Seal.",
        objectives=[
            "Accept Captain Maren's emergency commission",
            "Resolve the hairline quench fracture at the anvil",
            "Earn Grandmaster Borin's Journeyman Seal",
        ],
        requirements=["quest:qst_act1_midnight_crossroads==completed"],
        related_characters=["char_borin-anvil-heart-kael", "char_captain_maren_ferrum"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:journeyman_seal_earned==true"],
        consequences=["Unlocks Journeyman Rank & opens Act II road"],
        rewards={"xp": 500, "title": "Journeyman Smith", "relic": "Gilded Militia-Blade"},
        related_achievements=["ach_act1_kintsugi_initiate", "ach_act1_journeyman_master"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act1_void_shard",
        title="The Metal That Refuses Fire",
        quest_type="investigation",
        chapter_id=ch3,
        narrative_context="Investigate why the matte-violet splinter stays ice-cold inside white-hot coals and makes the Cracked Heirloom Anvil resonate.",
        objectives=[
            "Test the violet shard in the Tier-1 crucible",
            "Record its acoustic resonance on the Drawing Desk",
            "Obtain Borin's encrypted Cinder-Rim coordinates for Act II",
        ],
        requirements=["quest:qst_act1_kintsugi_trial==completed"],
        related_characters=["char_borin-anvil-heart-kael", "char_unit-00-the-clockwork-heretic"],
        related_locations=["ent_d4f1cc397c86"],
        completion_conditions=["flag:void_shard_examined==true"],
        consequences=["Unlocks early Unit-00 dialogue hook in Act II"],
        rewards={"xp": 300, "lore_note": "Null-Spindle Residue Sketch"},
        related_achievements=["ach_act1_cold_star_omen"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act1_hidden_coin_smelt",
        title="Ash on the Royal Stamp",
        quest_type="hidden",
        chapter_id=ch2,
        narrative_context="Hidden syndicate path triggered only if you accept Kaelen's contraband crate and melt royal currency behind closed shutters.",
        objectives=[
            "Accept Kaelen's smuggled crate at midnight",
            "Complete an illicit Coin Smelt without tripping an immediate raid",
        ],
        requirements=["quest:qst_act1_first_sketch==completed"],
        related_characters=["char_kaelen-lantern-vex"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:kaelen_deal==smuggled", "flag:suspicion_heat>=25"],
        consequences=["Marks your ledger with the Shadow Caravan Syndicate"],
        rewards={"coins": 350, "suspicion_heat": 25},
        related_achievements=["ach_act1_lantern_pact"],
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 5. Agent H (Achievement Designer) — 7 Achievements + Multi-Condition Chain
    # ------------------------------------------------------------------
    ae = AchievementEngine(db)

    ae.upsert_achievement(
        achievement_id="ach_act1_thinking_smith",
        name="Ink Before Ember",
        description="Study the scorched Primordial geometry at the Drawing Desk before forging your first Ironhearth commission.",
        achievement_type="story",
        unlock_conditions=["flag:drawing_desk_studied==true", "flag:first_blade_forged==true"],
        rarity="common",
        rewards={"renown": 25},
        related_chapter_id=ch1,
        related_quest_id="qst_act1_first_sketch",
        related_character_id="char_borin-anvil-heart-kael",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act1_cavern_delver",
        name="Honest Pickaxe",
        description="Refuse contraband iron and mine raw Ferrum ore directly inside Ferrum Caverns.",
        achievement_type="exploration",
        unlock_conditions=["flag:ferrum_honest_mined==true", "flag:suspicion_heat<=5"],
        rarity="uncommon",
        rewards={"renown": 40},
        related_chapter_id=ch2,
        related_quest_id="qst_act1_ferrum_caverns",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act1_kintsugi_initiate",
        name="Strength in the Golden Seam",
        description="Repair the Gilded Militia-Blade's quench fracture with molten gold, embracing Borin's Kintsugi Doctrine.",
        achievement_type="character",
        unlock_conditions=["flag:kintsugi_embraced==true", "flag:journeyman_seal_earned==true"],
        rarity="rare",
        rewards={"title": "Kintsugi Initiate", "renown": 75},
        related_chapter_id=ch3,
        related_quest_id="qst_act1_kintsugi_trial",
        related_character_id="char_borin-anvil-heart-kael",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act1_borin_bond",
        name="Eyes Closed on the Third Strike",
        description="Earn Grandmaster Borin Anvil-Heart Kael's deep trust (35+ Affinity) across Act I.",
        achievement_type="relationship",
        unlock_conditions=["rel:char_borin-anvil-heart-kael>=35"],
        rarity="rare",
        rewards={"bonus": "Borin Mentor Discount (-10% T2 Flux)"},
        related_chapter_id=ch3,
        related_character_id="char_borin-anvil-heart-kael",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act1_lantern_pact",
        name="Gold Melts Cleaner Than Pride",
        description="Strike a midnight pact with Kaelen 'Lantern' Vex and complete a Coin Smelting bypass.",
        achievement_type="hidden",
        unlock_conditions=["flag:kaelen_deal==smuggled", "flag:suspicion_heat>=25"],
        rarity="epic",
        rewards={"black_market_access": True},
        related_chapter_id=ch2,
        related_quest_id="qst_act1_hidden_coin_smelt",
        related_character_id="char_kaelen-lantern-vex",
        is_hidden=True,
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act1_cold_star_omen",
        name="Echo of the Null-Spindle",
        description="Examine the unmeltable violet shard in white-hot coals and record its acoustic hum for Act II.",
        achievement_type="special",
        unlock_conditions=["flag:void_shard_examined==true"],
        rarity="rare",
        rewards={"lore_unlock": "Null-Spindle Resonance Note"},
        related_chapter_id=ch3,
        related_quest_id="qst_act1_void_shard",
        is_hidden=True,
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act1_journeyman_master",
        name="True Heir of Ironhearth (Act I Chain)",
        description="Complete Act I having studied the Drawing Desk, embraced Kintsugi, earned Borin's deepest trust, and investigated the Void-Shard omen.",
        achievement_type="completionist",
        chain_parent_id="ach_act1_kintsugi_initiate",
        unlock_conditions=[
            "achievement:ach_act1_thinking_smith",
            "achievement:ach_act1_borin_bond",
            "achievement:ach_act1_cold_star_omen",
            "quest:qst_act1_kintsugi_trial==completed",
        ],
        rarity="legendary",
        rewards={"title": "Heir of the Golden Seam", "renown": 200},
        related_chapter_id=ch3,
        related_quest_id="qst_act1_kintsugi_trial",
        related_character_id="char_borin-anvil-heart-kael",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 6. Verify Playthrough Simulation Across 2 Distinct Routes
    # ------------------------------------------------------------------
    runtime = VNRuntime(db)

    # Playthrough A: True Kintsugi Golden Seam Route
    st_a = PlaythroughState(current_scene_id="scn_01_00_fracture_toll", relationships={"char_borin-anvil-heart-kael": 0})
    runtime.enter_scene("scn_01_00_fracture_toll", st_a)
    runtime.choose("chc_origin_human", st_a)
    runtime.enter_scene("scn_01_01_borin_arrival", st_a)
    runtime.enter_scene("scn_01_02_drawing_desk", st_a)
    runtime.choose("chc_desk_study_careful", st_a)
    runtime.enter_scene("scn_01_03_midnight_knock", st_a)
    runtime.choose("chc_kaelen_refuse_honest", st_a)
    runtime.enter_scene("scn_01_04_ferrum_caverns", st_a)
    runtime.enter_scene("scn_01_06_thunder_crisis", st_a)
    runtime.enter_scene("scn_01_07_quench_fracture", st_a)
    runtime.choose("chc_trial_kintsugi", st_a)
    runtime.enter_scene("scn_01_08_void_shard_omen", st_a)
    runtime.choose("chc_inspect_void_shard", st_a)
    runtime.enter_scene("scn_01_09_act1_epilogue", st_a)

    def finish_eligible_quests(state: PlaythroughState) -> None:
        progressed = True
        while progressed:
            progressed = False
            for q in qe.evaluate_quests(state):
                if q["status"] == "COMPLETABLE":
                    qe.complete_quest(q["quest_id"], state)
                    progressed = True

    finish_eligible_quests(st_a)
    unlocked_a = ae.evaluate_achievements(st_a)
    endings_a = [e["ending_id"] for e in runtime.evaluate_endings(st_a)]

    # Playthrough B: Shadow Caravan Route
    st_b = runtime.new_playthrough()
    runtime.enter_scene("scn_01_00_fracture_toll", st_b)
    runtime.choose("chc_origin_star_scarred", st_b)
    runtime.enter_scene("scn_01_02_drawing_desk", st_b)
    runtime.choose("chc_desk_rush_hearth", st_b)
    runtime.choose("chc_kaelen_accept_smuggled", st_b)
    runtime.enter_scene("scn_01_06_thunder_crisis", st_b)
    runtime.enter_scene("scn_01_07_quench_fracture", st_b)
    runtime.choose("chc_trial_shadow_alloy", st_b)
    runtime.choose("chc_seal_void_shard", st_b)
    finish_eligible_quests(st_b)
    unlocked_b = ae.evaluate_achievements(st_b)
    endings_b = [e["ending_id"] for e in runtime.evaluate_endings(st_b)]

    # ------------------------------------------------------------------
    # 7. Agent I (Continuity Editor) — Full Project Validation Audit
    # ------------------------------------------------------------------
    validator = ContinuityValidator(db)
    val_report = validator.validate_project(subject_type="story_arc", subject_id=arc_id)

    # ------------------------------------------------------------------
    # 8. Export Engine — Ready-to-Inspect JSON, Markdown, and Ren'Py
    # ------------------------------------------------------------------
    exporter = ExportManager(cfg, db)
    json_export = exporter.export("json", base_name="khor_vael_act1_draft")
    md_export = exporter.export("markdown", base_name="khor_vael_act1_draft")
    rpy_export = exporter.export("renpy", base_name="khor_vael_act1_draft")

    # ------------------------------------------------------------------
    # 9. Approval Center — Stage 2 Real Proposals (PENDING_REVIEW ONLY!)
    # ------------------------------------------------------------------
    am = ApprovalManager(cfg, db)
    existing_pending = {p["title"] for p in am.list_proposals(status="PENDING_REVIEW")}

    created_proposals = []

    p1_title = "Add Canonical NPC Dossier: Kaelen 'Lantern' Vex (Shadow Caravan Master)"
    if p1_title not in existing_pending:
        kaelen_md = """---
npc_name: "Kaelen 'Lantern' Vex"
race: "Manusia (The Tempered)"
level: 42
rank: "Master Broker (Shadow Caravan)"
specialization:
  - "Smuggling & Embargo Logistics"
  - "Coin Smelting & Assaying"
  - "Flux & Contraband Sourcing"
guild_or_location: "Jalur Perbatasan Ironhearth — Shadow Caravan Network"
signature_creation: "Lantern-Alloy Flux & Purifier's Silver Signet Blueprint"
max_thermal_tier: "T3"
forging_quirk: "Menimbang kemurnian koin dan bijih hanya dari bunyi dentingnya di kaca lentera kuningan."
tags:
  - npc
  - merchant
  - shadow-caravan
  - story-mode
  - human
---

# Kaelen "Lantern" Vex

> [!quote] Moto Karavan Malam
> *"Setiap embargo punya pintu samping. Dan di masa perang dingin logam, emas sering kali meleleh jauh lebih bersih daripada harga diri."*

## 1. Profil & Peran Naratif
- **Peran**: Katalis dilema moral Act I–III (*Chronicle of the Fractured Spark*), penghubung jalur *Coin Smelting* & bijih gelap di perbatasan *Ironhearth Hold*.
- **Latar & Arc**: Pedagang karavan berjubah tudung dengan lentera kuningan dan kacamata uji logam. Meski memperdagangkan bijih di luar buku *Ironbound Guild*, ia menarik garis tegas terhadap pelanggaran *The Flesh Edict* (*Condensed Soul-Shard*) dan dapat berbalik membantu pemain pada klimaks Act III jika *Renown* tinggi.
- **Sumber Terkait**: [[10 - Story Mode & Kampanye Naratif Khor-Vael]], [[Borin Anvil-Heart Kael]], [[Sistem Ekonomi & Lokasi Mining]].
"""
        p1 = am.create_proposal(
            title=p1_title,
            proposal_type="vault_create",
            author_agent="CHARACTER_DESIGNER",
            target_kind="vault_note",
            target_path="10-World-and-NPCs/Legendary-NPCs/Kaelen Lantern Vex.md",
            proposed_content=kaelen_md,
            run_validation=True,
        )
        created_proposals.append(p1["proposal_id"])

    p2_title = "File Compiled Act I VN Blueprint & Branching Script into Wiki Syntheses"
    if p2_title not in existing_pending:
        act1_synthesis_md = md_export.read_text(encoding="utf-8")
        wrapped_md = (
            "---\n"
            'title: "Act I - Embers Upon the Ash (VN Script & Route Blueprint)"\n'
            'type: "synthesis"\n'
            'category: "LLM Wiki"\n'
            'status: "Seed"\n'
            'created: "2026-12-16"\n'
            'updated: "2026-12-16"\n'
            "sources:\n"
            '  - "12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Borin Anvil-Heart Kael.md"\n'
            "source_count: 2\n"
            "tags:\n"
            "  - llm-wiki\n"
            "  - visual-novel\n"
            "  - act-1\n"
            "  - khor-vael\n"
            "---\n\n"
            + act1_synthesis_md
        )
        p2 = am.create_proposal(
            title=p2_title,
            proposal_type="vault_create",
            author_agent="GAME_DIRECTOR",
            target_kind="vault_note",
            target_path="wiki/syntheses/Act I - Embers Upon the Ash (VN Script & Route Blueprint).md",
            proposed_content=wrapped_md,
            run_validation=True,
        )
        created_proposals.append(p2["proposal_id"])

    summary = {
        "orchestration_run_id": orch_result.run_id,
        "validation": {
            "report_id": val_report.report_id,
            "passed": val_report.passed,
            "errors": val_report.error_count,
            "warnings": val_report.warning_count,
            "infos": val_report.info_count,
            "escalate_to_director": val_report.escalate_to_director,
        },
        "playthrough_kintsugi": {
            "route": st_a.active_route_id,
            "borin_affinity": st_a.relationships.get("char_borin-anvil-heart-kael"),
            "completed_quests": sorted(st_a.completed_quests),
            "unlocked_achievements": sorted(st_a.unlocked_achievements),
            "endings": endings_a,
        },
        "playthrough_shadow": {
            "route": st_b.active_route_id,
            "suspicion_heat": st_b.flags.get("suspicion_heat"),
            "completed_quests": sorted(st_b.completed_quests),
            "unlocked_achievements": sorted(st_b.unlocked_achievements),
            "endings": endings_b,
        },
        "exports": {
            "json": str(json_export),
            "markdown": str(md_export),
            "renpy": str(rpy_export),
        },
        "proposals_staged_pending_review": created_proposals,
    }
    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
