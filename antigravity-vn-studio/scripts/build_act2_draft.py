"""Build a complete, canon-grounded, playable DRAFT of Act II: Metal Cold War & The Clockwork Heretic.

Seamlessly chains directly from Act I (scn_01_09_act1_epilogue -> scn_02_01_embargo_squeeze),
preserving all Act I persistent flags and relationship deltas while strictly obeying governance:
- All AI-authored narrative/quest/achievement entries are classified DRAFT or PROPOSED.
- Zero direct writes to the Obsidian Vault (d:/Blacksmith-Engine-Wiki).
- Recommended Vault synthesis is staged exclusively as a PENDING_REVIEW proposal in Approval Center.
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
    # 1. Agent A (Game Director) — Run 9-Agent Orchestration for Act II
    # ------------------------------------------------------------------
    orchestrator = AgentOrchestrator(cfg, db)
    orch_result = orchestrator.run_studio_brief_pipeline(
        "Chronicle of the Fractured Spark — Act II: Metal Cold War & The Clockwork Heretic "
        "(Val-Karos vs Aethel-Spire Embargo, Titanium Courier to Cinder-Rim Outpost, "
        "Unit-00 Body-as-Anvil Kinetic Artifice, Magnar Iron-Lung Flesh Edict Warrant, "
        "Breakthrough Trial II, and Nerissa of the Atoll's Summons)",
        focus_keyword="Unit-00",
    )

    # ------------------------------------------------------------------
    # 2. Agent D (Character Designer) — Enrich Act II Canonical Cast
    # ------------------------------------------------------------------
    cm = CharacterManager(db)

    cm.upsert_character(
        character_id="char_unit-00-the-clockwork-heretic",
        entity_id="ent_85850d5400af",
        name="Unit-00 The Clockwork Heretic",
        role="Kinetic Artificer & Calamity-Tamer (Grandmaster Lvl 70, Crater Scavengers)",
        race_or_origin="Kineti-Construct (The Self-Forged)",
        personality={
            "archetype": "Relentless Pragmatic Genius & Haunted Former Human Smith",
            "core_values": ["Functional efficiency over noble vanity", "Survival through mechanical audacity", "Protecting crater miners"],
            "flaws": ["Detaches emotionally behind torque ratios", "Pushes Anti-Complexity limits dangerously close to catastrophe"],
            "forging_quirk": "Detaches his own Titanium-Iridium left arm to use as an emergency vice/anvil (Body-as-Anvil) and speaks in milliseconds and spring-torque ratios.",
        },
        voice_rules={
            "cadence": "Crisp, rhythmic, clicking with clockwork precision; quantifies emotion in milliseconds and tolerances",
            "verbal_tics": ["According to torque calculation #412...", "Destiny is merely an under-lubricated gear."],
            "forbidden": ["Flowery court etiquette", "Sentimental begging"],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/unit00.png",
            "expressions": ["neutral", "calculating", "amused", "guarded", "grim"],
        },
        classification=KnowledgeStatus.CANON,
        source_path="10-World-and-NPCs/Legendary-NPCs/Unit-00 The Clockwork Heretic.md",
    )

    cm.upsert_character(
        character_id="char_magnar-iron-lung",
        entity_id="ent_d9c8a7373fb7",
        name="Magnar Iron-Lung",
        role="Royal Mythic-Smith & Flesh Edict Enforcer (Lvl 86, Val-Karos Sovereign Courts)",
        race_or_origin="Ferrok-Kin (The Iron-Lunged)",
        personality={
            "archetype": "Iron-Willed Traditionalist Bearing Hidden Grief",
            "core_values": ["Uncompromising metallurgical purity", "Stability of Val-Karos", "Preventing another Era IV Ego Rebellion"],
            "flaws": ["Confuses mechanical innovation with heresy", "Cannot bear seeing his former human partner erased into steel"],
            "forging_quirk": "Brews glowing Magmaite embers in a tungsten cup beside his anvil and hammers T3 steel bare-handed.",
        },
        voice_rules={
            "cadence": "Deep, booming, declarative; invokes Tungsten, Adamantite, and mountain fire",
            "verbal_tics": ["Gears are toys for weak wrists.", "Give me pure steel and mountain fire."],
            "forbidden": ["Meek apologies", "Praise of fragile hinges"],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/magnar.png",
            "expressions": ["stern", "furious", "stoic", "respectful"],
        },
        classification=KnowledgeStatus.CANON,
        source_path="10-World-and-NPCs/Legendary-NPCs/Magnar Iron-Lung.md",
    )

    cm.upsert_character(
        character_id="char_lyraen-of-the-spire",
        entity_id="ent_9a3ee71d6599",
        name="Lyraen of the Spire",
        role="Runesmith & Ego-Whisperer (Mythic-Smith Lvl 89, Aethel-Spire Conclave)",
        race_or_origin="Aethel-Born (The Ley-Veined)",
        personality={
            "archetype": "Brilliant Elitist Guardian of Harmonic Lore",
            "core_values": ["Acoustic and runic perfection", "Protecting Aethel-Born from Void radiation"],
            "flaws": ["Dismissive of non-runic steel", "Secretly prepares an Aethel-only shelter"],
            "forging_quirk": "Handles tools only through Ley-Silk Vine gloves; suffers acute allergic shock near Voidsteel or Calamity Ore.",
        },
        voice_rules={
            "cadence": "Aristocratic, crystalline, musical metaphors of pitch, resonance, and dissonance",
            "verbal_tics": ["Steel without runes is merely a shiny club."],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/lyraen.png",
            "expressions": ["aloof", "intrigued", "severe"],
        },
        classification=KnowledgeStatus.CANON,
        source_path="10-World-and-NPCs/Legendary-NPCs/Lyraen of the Spire.md",
    )

    cm.upsert_character(
        character_id="char_nerissa-of-the-atoll",
        entity_id="ent_5dfdc95337b9",
        name="Nerissa of the Atoll",
        role="Maritime Navigator & Hydrostatic Mythic-Smith (Lvl 82, Leviathan Bone Atoll)",
        race_or_origin="Pelagian (The Tide-Forged)",
        personality={
            "archetype": "Pragmatic Deep-Sea Realist & Coalition Builder",
            "core_values": ["Reading the sea's unseen pressure", "Uniting land and ocean against the Fracture"],
            "forging_quirk": "Never lights an open furnace on land; tempers alloys solely through deep-trench hydrostatic pressure.",
        },
        voice_rules={
            "cadence": "Calm, tidal, observant; compares steel stress to ocean depth and unseen currents",
            "verbal_tics": ["Ten thousand tons of ocean is a hammer no eye can see."],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/nerissa.png",
            "expressions": ["calm", "urgent", "approving"],
        },
        classification=KnowledgeStatus.CANON,
        source_path="10-World-and-NPCs/Legendary-NPCs/Nerissa of the Atoll.md",
    )

    cm.upsert_character(
        character_id="char_inspector_vorn_valkaros",
        name="Inspector Vorn of Val-Anvil",
        role="Val-Karos Flesh Edict Field Commander (Act II Warrant Officer)",
        race_or_origin="Ferrok-Kin (Sovereign Courts Inspectorate)",
        personality={
            "archetype": "Rigid Legalist Loyal to Magnar's Decrees",
            "core_values": ["Letter of The Flesh Edict", "Disciplined command under hazard"],
        },
        voice_rules={
            "cadence": "Clerical-military, cites edicts and seal numbers cleanly",
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/magnar.png",
            "expressions": ["stern", "suspicious", "reluctant"],
        },
        classification=KnowledgeStatus.PROPOSED,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    cm.set_relationship(
        "char_unit-00-the-clockwork-heretic",
        "char_magnar-iron-lung",
        relation_label="Estranged Former Forge-Partner",
        affinity=-20,
        notes="Saved trapped crater miners at the cost of his human body; Magnar hunts him out of grief disguised as law.",
    )
    cm.set_relationship(
        "char_magnar-iron-lung",
        "char_lyraen-of-the-spire",
        relation_label="Metal Cold War Rival",
        affinity=-30,
        notes="Tariff war over Adamantite vs Mana Stones & Philosopher's Dust.",
    )
    cm.set_relationship(
        "char_nerissa-of-the-atoll",
        "char_borin-anvil-heart-kael",
        relation_label="Trusted Maritime Trade Ally",
        affinity=40,
        notes="Fair exchange of Iridium/Adamantite for Abyssal Leviathan-Scale and brine samples.",
    )

    # ------------------------------------------------------------------
    # 3. Agent C / E / F — Act II Arc, Chapters, 9 Scenes, Flags, Routes, Endings
    # ------------------------------------------------------------------
    se = StoryEngine(db)

    arc2_id = se.create_arc(
        arc_id="arc_khorvael_act2",
        title="Act II: Metal Cold War & The Clockwork Heretic (Perang Dingin Logam)",
        arc_kind="main",
        sequence_order=2,
        premise=(
            "Val-Karos chokes heavy steel exports while Aethel-Spire freezes Mana Stone and Flux shipments. "
            "To keep the border smithy alive and identify the unmeltable violet shard from Act I, Borin sends "
            "the newly minted Journeyman into Kawah Hitam (Cinder-Rim Outpost) to deliver Titanium plates to "
            "Unit-00 The Clockwork Heretic—walking straight into a Flesh Edict raid signed by Magnar Iron-Lung."
        ),
        central_conflict=(
            "Tradition vs. radical invention: when royal law criminalizes mechanical survival, will you arm "
            "the Clockwork Heretic, broker a risky truce with seismic proof, or accept Val-Karos's T3 charter?"
        ),
        foreshadowing=[
            "Unit-00 confirms the Act I violet shard is Null-Spindle Void residue from Cataclysm Crater (Act IV payoff).",
            "Magnar's warrant hides his grief over Unit-00's sacrifice as his former human partner (Act IV Grand Relay reconciliation).",
            "Nerissa of the Atoll's salt-stained summons introduces the Abyssal Forge-Trench threat (Act III hook).",
        ],
        unlock_conditions=["flag:journeyman_seal_earned==true"],
        classification=KnowledgeStatus.DRAFT,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    # Register Act II Story Flags
    act2_flags = [
        ("cinder_rim_courier_accepted", "boolean", False, "Accepted Borin's clandestine Titanium delivery to Cinder-Rim Outpost."),
        ("unit00_met", "boolean", False, "Encountered Unit-00 The Clockwork Heretic inside his Iridium Star-Kiln."),
        ("null_spindle_confirmed", "boolean", False, "Unit-00 verified the Act I violet shard as Null-Spindle Void residue."),
        ("act2_prototype_weapon", "string", "none", "Chosen Kinetic Artifice prototype: switch_glaive | ripper_cleaver | titanium_frame."),
        ("act2_unit00_choice", "string", "none", "Major Moral Choice #1 outcome: defend | mediate | seize."),
        ("valkaros_t3_charter", "boolean", False, "Received official Val-Karos T3 crucible license from Magnar's Inspectorate."),
        ("master_artisan_seal_earned", "boolean", False, "Passed Breakthrough Trial II (Journeyman -> Master Artisan)."),
        ("nerissa_summons_received", "boolean", False, "Received Nerissa of the Atoll's sea-blue wax letter opening Act III."),
    ]
    for fk, ftype, fdef, fdesc in act2_flags:
        se.register_flag(
            flag_key=fk,
            flag_type=ftype,
            default_value=fdef,
            description=fdesc,
            scope="global",
            classification=KnowledgeStatus.DRAFT,
        )

    # Add Clockwork Heresy Route (joins existing 3 routes -> 4 routes total!)
    se.create_route(
        route_id="route_clockwork_heresy",
        name="Path of the Clockwork Heresy (Kinetic Artifice)",
        route_kind="character",
        lead_character_id="char_unit-00-the-clockwork-heretic",
        entry_conditions=["flag:act2_unit00_choice==defend"],
        required_flags=["unit00_met", "act2_unit00_choice", "master_artisan_seal_earned"],
        description="Defy Val-Karos's Flesh Edict alongside Unit-00, mastering Kinetic Springs, Gravity-Caltrops, and fearless Kitbashing.",
        classification=KnowledgeStatus.DRAFT,
    )

    # Act II Chapters (4 chapters)
    ch21 = se.create_chapter(
        chapter_id="ch_02_01_embargo",
        arc_id=arc2_id,
        chapter_code="CH-2.1",
        title="Embargo of Two Giants",
        chapter_order=1,
        summary="Magnar Iron-Lung and Lyraen of the Spire lock Khor-Vael in a Metal Cold War. Borin secretly dispatches you to Cinder-Rim Outpost with Titanium plates.",
        timeline_marker="Era V — Week 3, Continental Metal Embargo",
        unlock_requirements=["flag:journeyman_seal_earned==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch22 = se.create_chapter(
        chapter_id="ch_02_02_milliseconds",
        arc_id=arc2_id,
        chapter_code="CH-2.2",
        title="Voice in Milliseconds",
        chapter_order=2,
        summary="Inside Kawah Hitam, Unit-00 detaches his own left arm as an anvil, confirms the Null-Spindle Void omen, and teaches you Kinetic Artifice.",
        timeline_marker="Era V — Week 3, Cinder-Rim Outpost",
        unlock_requirements=["flag:cinder_rim_courier_accepted==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch23 = se.create_chapter(
        chapter_id="ch_02_03_warrant",
        arc_id=arc2_id,
        chapter_code="CH-2.3",
        title="Warrant from Val-Anvil",
        chapter_order=3,
        summary="Val-Karos Flesh Edict inspectors surround the crater rim. Unit-00's tragic past as Magnar's former partner surfaces—forcing Major Moral Choice #1.",
        timeline_marker="Era V — Week 4, Siege of Cinder-Rim",
        unlock_requirements=["flag:unit00_met==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch24 = se.create_chapter(
        chapter_id="ch_02_04_trial2",
        arc_id=arc2_id,
        chapter_code="CH-2.4",
        title="Crater Echoes & Trial II",
        chapter_order=4,
        summary="A Starfall tremor rips the dusk sky. Complete Breakthrough Trial II to become a Master Artisan, and receive Nerissa of the Atoll's urgent maritime summons.",
        timeline_marker="Era V — Week 5, Starfall Tremor Over Kawah Hitam",
        unlock_requirements=["flag:act2_unit00_choice!=none"],
        classification=KnowledgeStatus.DRAFT,
    )

    # Chain Act I Epilogue -> Act II Opening seamlessly
    with db.transaction() as conn:
        conn.execute(
            "UPDATE scenes SET next_scene_id = 'scn_02_01_embargo_squeeze' WHERE scene_id = 'scn_01_09_act1_epilogue'"
        )

    act2_scene_ids = [
        "scn_02_01_embargo_squeeze",
        "scn_02_02_cinder_rim_descent",
        "scn_02_03_unit00_workshop",
        "scn_02_04_void_analysis_kitbash",
        "scn_02_05_valkaros_siege",
        "scn_02_06a_clockwork_escape",
        "scn_02_06b_seismic_truce",
        "scn_02_06c_valkaros_charter",
        "scn_02_07_trial2_and_nerissa",
    ]
    with db.transaction() as conn:
        for sid in act2_scene_ids:
            conn.execute("DELETE FROM dialogues WHERE scene_id = ?", (sid,))
            conn.execute("DELETE FROM choices WHERE scene_id = ?", (sid,))

    # --- SCENE 2.1: EMBARGO SQUEEZE ---
    se.create_scene(
        scene_id="scn_02_01_embargo_squeeze",
        chapter_id=ch21,
        scene_order=1,
        title="Tariffs of Iron, Silence of the Spire",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[{"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "concerned"}],
        expressions={"char_borin-anvil-heart-kael": "concerned"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_parchment_slam", "sfx_anvil_hum"],
        narration=(
            "Three weeks after Thunder Ridge, Ironhearth's market square sits eerily quiet. "
            "Two rival edicts hang side by side on the guild pillar: Magnar Iron-Lung's Val-Karos steel "
            "tariff and Lyraen of the Spire's total Mana Stone & Flux embargo. Inside your smithy, Borin "
            "slides a heavy crate stamped with unmarked Titanium ingots across the bench."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_01_embargo_squeeze",
        line_order=1,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="concerned",
        text="Magnar locks the steel roads; Lyraen starves the flux kilns. Independent border smithies will be bankrupt by month's end unless we find a third anvil.",
    )
    se.add_dialogue(
        scene_id="scn_02_01_embargo_squeeze",
        line_order=2,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="neutral",
        conditions=["flag:void_shard_examined==true"],
        text="And your Drawing Desk notes on that cold violet shard? Only one smith on this continent owns an Iridium Star-Kiln shielded enough to test it: Unit-00 at Cinder-Rim Outpost.",
    )
    se.add_dialogue(
        scene_id="scn_02_01_embargo_squeeze",
        line_order=3,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="stern",
        conditions=["flag:kaelen_deal==smuggled"],
        text="Leave Kaelen's smuggling ledger behind for this trip, Journeyman. Kawah Hitam has enough eyes on it without Caravan smoke trailing behind you.",
    )
    se.add_choice(
        scene_id="scn_02_01_embargo_squeeze",
        choice_order=1,
        choice_id="chc_act2_accept_courier_trust",
        prompt_text="Shoulder the Titanium crate without hesitation—if Borin trusts Unit-00, I will make the drop.",
        sublabel="Sets cinder_rim_courier_accepted=true (+6 Borin)",
        flags_delta={"cinder_rim_courier_accepted": True},
        relationship_deltas={"char_borin-anvil-heart-kael": 6},
        consequences=["Borin hands you a private brass key to Cinder-Rim's lower hatch"],
        next_scene_id="scn_02_02_cinder_rim_descent",
    )
    se.add_choice(
        scene_id="scn_02_01_embargo_squeeze",
        choice_order=2,
        choice_id="chc_act2_accept_courier_cautious",
        prompt_text="Accept the run, but demand Borin explain why a Ferrum Councilor is supplying a Flesh Edict fugitive.",
        sublabel="Cautious pragmatism (+4 Magnar legal awareness, sets courier flag)",
        flags_delta={"cinder_rim_courier_accepted": True},
        relationship_deltas={"char_magnar-iron-lung": 4, "char_borin-anvil-heart-kael": -2},
        consequences=["Borin grimly hints Magnar's hunt is personal, not merely legal"],
        next_scene_id="scn_02_02_cinder_rim_descent",
    )

    # --- SCENE 2.2: CINDER-RIM DESCENT ---
    se.create_scene(
        scene_id="scn_02_02_cinder_rim_descent",
        chapter_id=ch21,
        scene_order=2,
        title="Smoke Along Kawah Hitam",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Mine.mp4",
        sprites=[{"character_id": "char_apprentice_protagonist", "position": "center", "expression": "focused"}],
        expressions={"char_apprentice_protagonist": "focused"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_cinder_wind", "sfx_gears_distant"],
        narration=(
            "Black basalt ribs plunge downward into the steaming scar of Kawah Hitam. Glass-fused rock "
            "crunches beneath your boots while rhythmic piston-beats echo up from Cinder-Rim Outpost—exact "
            "to the fraction of a second, like a giant pocket watch buried in ash."
        ),
        transition_type="dissolve",
        next_scene_id="scn_02_03_unit00_workshop",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_02_cinder_rim_descent",
        line_order=1,
        speaker_type="player",
        character_id="char_apprentice_protagonist",
        expression="awed",
        conditions=["flag:origin_race==construct"],
        text="My chest-plate cipher is vibrating in sync with the piston rhythm below. Whoever signed 'Unit-00' is right behind those Iridium blast doors.",
    )
    se.add_dialogue(
        scene_id="scn_02_02_cinder_rim_descent",
        line_order=2,
        speaker_type="player",
        character_id="char_apprentice_protagonist",
        expression="guarded",
        conditions=["flag:origin_race==ferrok_kin"],
        text="Val-Karos warns every young Ferrok-Kin that Kawah Hitam is a graveyard of heresy. Yet the air smells cleaner here than inside a tax hall.",
    )
    se.add_dialogue(
        scene_id="scn_02_02_cinder_rim_descent",
        line_order=3,
        speaker_type="narrator",
        text="A brass iris shutter slides open in the basalt wall, spilling blue-white Star-Kiln glare across the ledge.",
    )

    # --- SCENE 2.3: UNIT-00 WORKSHOP (BODY-AS-ANVIL) ---
    se.create_scene(
        scene_id="scn_02_03_unit00_workshop",
        chapter_id=ch22,
        scene_order=1,
        title="Body-as-Anvil",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_unit-00-the-clockwork-heretic", "position": "left", "expression": "calculating"}],
        expressions={"char_unit-00-the-clockwork-heretic": "calculating"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_ratchet_click", "sfx_metal_clank"],
        narration=(
            "Inside the Iridium-plated dome, suspended clockwork armatures hum around a scavenged T4 Star-Kiln. "
            "A tall bronze-and-titanium figure turns—optical lenses adjusting with an audible *whir*. Without "
            "greeting, Unit-00 unlocks his own left forearm at the elbow, clamps it flat onto the workbench as a "
            "precision anvil-vice, and taps your Titanium crate with two articulated steel fingers."
        ),
        flags_set=[{"key": "unit00_met", "value": True}],
        transition_type="fade",
        next_scene_id="scn_02_04_void_analysis_kitbash",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_03_unit00_workshop",
        line_order=1,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="calculating",
        text="Delivery variance: forty-two seconds early. Borin's courier discipline remains statistically acceptable. Place the Titanium plates on my detached forearm—the bench vice cracked at 04:11.",
    )
    se.add_dialogue(
        scene_id="scn_02_03_unit00_workshop",
        line_order=2,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="amused",
        conditions=["flag:origin_race==construct"],
        text="Ah. Unserialized chassis. My emergency cipher worked—and Borin kept your joints oiled. Good. Then you already understand why The Flesh Edict is an equation written by frightened men.",
    )
    se.add_dialogue(
        scene_id="scn_02_03_unit00_workshop",
        line_order=3,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="neutral",
        text="Now hand over that violet pebble burning a hole in your leather pouch. Let us measure why Tier-1 fire refused to touch it.",
    )

    # --- SCENE 2.4: VOID ANALYSIS & KINETIC ARTIFICE ---
    se.create_scene(
        scene_id="scn_02_04_void_analysis_kitbash",
        chapter_id=ch22,
        scene_order=2,
        title="Torque Calculation #412",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_unit-00-the-clockwork-heretic", "position": "left", "expression": "grim"}],
        expressions={"char_unit-00-the-clockwork-heretic": "grim"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_void_ping", "sfx_spring_coil"],
        narration=(
            "Under the Star-Kiln's optical spectroscope, the violet shard drinks every beam of light—throwing "
            "jagged purple waves across Unit-00's brass seismograph. Unit-00 goes motionless for three full seconds."
        ),
        flags_set=[{"key": "null_spindle_confirmed", "value": True}],
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_04_void_analysis_kitbash",
        line_order=1,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="grim",
        text="Confirmed at 99.4% confidence: Null-Spindle Void residue. The Cataclysm Crater rift is re-opening beneath the mountain chain. Magnar and Lyraen are fighting an embargo over iron while the floor beneath both palaces cracks.",
    )
    se.add_dialogue(
        scene_id="scn_02_04_void_analysis_kitbash",
        line_order=2,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="calculating",
        text="Static swords will shatter against what climbs out of a Fracture. Let me pay Borin's courier fee in knowledge: assemble a Core-driven Kinetic prototype with me right now. Choose your chassis.",
    )
    se.add_choice(
        scene_id="scn_02_04_void_analysis_kitbash",
        choice_order=1,
        choice_id="chc_act2_proto_glaive",
        prompt_text="Build a Switch-Glaive Pendulum powered by a coiled Kinetic Spring.",
        sublabel="Agile mechanical kitbash (+10 Unit-00)",
        flags_delta={"act2_prototype_weapon": "switch_glaive"},
        relationship_deltas={"char_unit-00-the-clockwork-heretic": 10},
        consequences=["Unlocks Switch-Glaive Pendulum blueprint & Kinetic Spring calibration"],
        next_scene_id="scn_02_05_valkaros_siege",
    )
    se.add_choice(
        scene_id="scn_02_04_void_analysis_kitbash",
        choice_order=2,
        choice_id="chc_act2_proto_cleaver",
        prompt_text="Build a Ripper Gear-Cleaver driven by a micro Aether Turbine.",
        sublabel="High-torque serrated artifice (+12 Unit-00, -4 Magnar ideology)",
        flags_delta={"act2_prototype_weapon": "ripper_cleaver"},
        relationship_deltas={"char_unit-00-the-clockwork-heretic": 12, "char_magnar-iron-lung": -4},
        consequences=["Unlocks Ripper Gear-Cleaver blueprint & high-torque calibration"],
        next_scene_id="scn_02_05_valkaros_siege",
    )
    se.add_choice(
        scene_id="scn_02_04_void_analysis_kitbash",
        choice_order=3,
        choice_id="chc_act2_proto_frame",
        prompt_text="Keep the blade solid Titanium—add only a minimal dampened pommel counterweight.",
        sublabel="Restrained hybrid (+5 Borin, +6 Magnar, +4 Unit-00)",
        flags_delta={"act2_prototype_weapon": "titanium_frame"},
        relationship_deltas={
            "char_borin-anvil-heart-kael": 5,
            "char_magnar-iron-lung": 6,
            "char_unit-00-the-clockwork-heretic": 4,
        },
        consequences=["Preserves traditional silhouette while absorbing Unit-00's balance theory"],
        next_scene_id="scn_02_05_valkaros_siege",
    )

    # --- SCENE 2.5: VAL-KAROS SIEGE (MAJOR MORAL CHOICE #1) ---
    se.create_scene(
        scene_id="scn_02_05_valkaros_siege",
        chapter_id=ch23,
        scene_order=1,
        title="The Tungsten Seal at the Crater Gate",
        scene_kind="climax",
        background_ref="forge-simulator/public/assets/videos/Mine.mp4",
        sprites=[
            {"character_id": "char_inspector_vorn_valkaros", "position": "right", "expression": "stern"},
            {"character_id": "char_unit-00-the-clockwork-heretic", "position": "left", "expression": "grim"},
        ],
        expressions={"char_inspector_vorn_valkaros": "stern", "char_unit-00-the-clockwork-heretic": "grim"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_heavy_boots", "sfx_alarm_bell"],
        narration=(
            "Perimeter sirens chirp in 200-millisecond pulses. Outside the basalt blast door stand twelve "
            "Val-Karos Flesh Edict enforcers in Adamantite half-plate. Inspector Vorn raises a tungsten-sealed "
            "warrant signed personally by Magnar Iron-Lung—calling Unit-00 by a forgotten human name."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_05_valkaros_siege",
        line_order=1,
        speaker_type="character",
        character_id="char_inspector_vorn_valkaros",
        expression="stern",
        text="By decree of Royal Mythic-Smith Magnar Iron-Lung under The Flesh Edict! Surrender all autonomous artifice and illicit Calamity schematics! And you—Journeyman—step clear or be charged with heresy!",
    )
    se.add_dialogue(
        scene_id="scn_02_05_valkaros_siege",
        line_order=2,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="grim",
        text="Magnar still signs my arrest warrants with his own hand... Fifteen years ago, when Cataclysm Crater collapsed on thirty miners, I dragged them out until my lungs and arms burned away. He never forgave me for replacing what the fire took.",
    )
    se.add_dialogue(
        scene_id="scn_02_05_valkaros_siege",
        line_order=3,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="calculating",
        text="Time to breach: forty-five seconds. Your choice, Journeyman—will you arm my non-lethal Gravity-Caltrops, try Borin's diplomacy, or hand over my prototype for Magnar's favor?",
    )
    se.add_choice(
        scene_id="scn_02_05_valkaros_siege",
        choice_order=1,
        choice_id="chc_act2_defend_unit00",
        prompt_text="[Defend Unit-00 — Clockwork Heresy] Rig non-lethal Gravity-Caltrops & smoke turbines so Unit-00 escapes.",
        sublabel="Unlocks Path of the Clockwork Heresy (+25 Unit-00, -15 Magnar)",
        flags_delta={"act2_unit00_choice": "defend"},
        relationship_deltas={"char_unit-00-the-clockwork-heretic": 25, "char_magnar-iron-lung": -15},
        consequences=["Pins Val-Karos enforcers harmlessly in gravity fields; Unit-00 becomes your staunch mentor"],
        next_scene_id="scn_02_06a_clockwork_escape",
        route_id="route_clockwork_heresy",
    )
    se.add_choice(
        scene_id="scn_02_05_valkaros_siege",
        choice_order=2,
        choice_id="chc_act2_mediate_borin",
        prompt_text="[Open Mediation — Borin's Bridge] Step out unarmed with Borin's Guild Seal and the Null-Spindle seismic logs.",
        sublabel="Prevents bloodshed (+15 Borin, +10 Unit-00, +8 Magnar)",
        flags_delta={"act2_unit00_choice": "mediate"},
        relationship_deltas={
            "char_borin-anvil-heart-kael": 15,
            "char_unit-00-the-clockwork-heretic": 10,
            "char_magnar-iron-lung": 8,
        },
        consequences=["Forces Vorn to carry Null-Spindle seismic proof back to Magnar without blood spilled"],
        next_scene_id="scn_02_06b_seismic_truce",
        route_id="route_kintsugi_hearth",
    )
    se.add_choice(
        scene_id="scn_02_05_valkaros_siege",
        choice_order=3,
        choice_id="chc_act2_seize_valkaros",
        prompt_text="[Enforce Val-Karos Law] Confiscate the kinetic prototype for Inspector Vorn in exchange for a Val-Karos T3 Charter.",
        sublabel="Grants Val-Karos T3 License (+25 Magnar, -25 Unit-00)",
        flags_delta={"act2_unit00_choice": "seize", "valkaros_t3_charter": True},
        relationship_deltas={"char_magnar-iron-lung": 25, "char_unit-00-the-clockwork-heretic": -25},
        consequences=["Secures legal T3 crucible backing from Val-Karos; Unit-00 vanishes deep into the crater"],
        next_scene_id="scn_02_06c_valkaros_charter",
        route_id="route_iron_discipline",
    )

    # --- SCENE 2.6A: CLOCKWORK ESCAPE ---
    se.create_scene(
        scene_id="scn_02_06a_clockwork_escape",
        chapter_id=ch23,
        scene_order=2,
        title="Gravity Over Iron",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_unit-00-the-clockwork-heretic", "position": "left", "expression": "amused"}],
        expressions={"char_unit-00-the-clockwork-heretic": "amused"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_gravity_pulse", "sfx_steam_burst"],
        narration=(
            "Three Gravity-Caltrops bloom violet-blue beneath the inspectors' boots, tripling their armor weight "
            "without breaking a single bone. Through the ash tunnel, Unit-00 reattaches his left arm with a sharp click."
        ),
        transition_type="fade",
        next_scene_id="scn_02_07_trial2_and_nerissa",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_06a_clockwork_escape",
        line_order=1,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="amused",
        text="Zero fatalities. Twelve humiliated Adamantite boots. Borin chose wisely—you think faster than royal decrees. Come; my deeper kiln awaits your Breakthrough Trial II.",
    )

    # --- SCENE 2.6B: SEISMIC TRUCE ---
    se.create_scene(
        scene_id="scn_02_06b_seismic_truce",
        chapter_id=ch23,
        scene_order=3,
        title="Proof Above Prejudice",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Mine.mp4",
        sprites=[
            {"character_id": "char_inspector_vorn_valkaros", "position": "right", "expression": "reluctant"},
            {"character_id": "char_unit-00-the-clockwork-heretic", "position": "left", "expression": "neutral"},
        ],
        expressions={"char_inspector_vorn_valkaros": "reluctant", "char_unit-00-the-clockwork-heretic": "neutral"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_seal_clink"],
        narration=(
            "Silence falls across the smoking ledge as Vorn studies the Null-Spindle seismograms alongside "
            "Grandmaster Borin's official Ferrum Council wax seal. Slowly, Vorn lowers his halberd."
        ),
        transition_type="fade",
        next_scene_id="scn_02_07_trial2_and_nerissa",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_06b_seismic_truce",
        line_order=1,
        speaker_type="character",
        character_id="char_inspector_vorn_valkaros",
        expression="reluctant",
        text="If Cataclysm Crater is stirring beneath our western veins, Lord Magnar must see these readings before dawn. I grant a forty-eight-hour stay of arrest—not pardon, Journeyman. Prove your steel holds.",
    )

    # --- SCENE 2.6C: VAL-KAROS CHARTER ---
    se.create_scene(
        scene_id="scn_02_06c_valkaros_charter",
        chapter_id=ch23,
        scene_order=4,
        title="The Sovereign Crucible Charter",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_inspector_vorn_valkaros", "position": "right", "expression": "stern"}],
        expressions={"char_inspector_vorn_valkaros": "stern"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_heavy_lock", "sfx_wax_stamp"],
        narration=(
            "Unit-00 offers no resistance—only a single quiet pause as his optical lenses dim, before dropping "
            "through an emergency ash-chute into the deep crater. Inspector Vorn seals the confiscated kinetic "
            "frame and presses a heavy Val-Karos T3 Crucible Charter into your hand."
        ),
        transition_type="fade",
        next_scene_id="scn_02_07_trial2_and_nerissa",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_06c_valkaros_charter",
        line_order=1,
        speaker_type="character",
        character_id="char_inspector_vorn_valkaros",
        expression="stern",
        text="Law survives only when smiths refuse shortcuts. Lord Magnar approves your T3 crucible supply line—and expects you to pass Trial II with uncorrupted steel.",
    )

    # --- SCENE 2.7: TRIAL II & NERISSA'S SUMMONS (ACT II CLIMAX / ACT III HOOK) ---
    se.create_scene(
        scene_id="scn_02_07_trial2_and_nerissa",
        chapter_id=ch24,
        scene_order=1,
        title="Starfall Tremor & The Sea-Blue Seal",
        scene_kind="ending",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[
            {"character_id": "char_borin-anvil-heart-kael", "position": "left", "expression": "warm"},
            {"character_id": "char_nerissa-of-the-atoll", "position": "right", "expression": "urgent"},
        ],
        expressions={"char_borin-anvil-heart-kael": "warm", "char_nerissa-of-the-atoll": "urgent"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_starfall_boom", "sfx_ocean_horn"],
        narration=(
            "That twilight, a crimson Starfall tremor splits the cloud deck over Khor-Vael. Under its glare, "
            "you complete Breakthrough Trial II—tempering Tier-2 Titanium-Steel to Master Artisan precision. "
            "Before the embers cool, a salt-soaked Pelagian runner delivers a letter sealed in deep-sea blue wax "
            "from Nerissa of the Atoll: the Primordial Leviathans are stirring in The Abyssal Forge-Trench."
        ),
        flags_set=[
            {"key": "master_artisan_seal_earned", "value": True},
            {"key": "nerissa_summons_received", "value": True},
        ],
        transition_type="dissolve",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_02_07_trial2_and_nerissa",
        line_order=1,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="amused",
        conditions=["flag:act2_unit00_choice==defend"],
        text="[Encrypted Brass Transmission] Trial II calibration: 99.8% efficiency. Carry my Iridium pressure seals to Nerissa at the Atoll—she will need them when the deep trench opens.",
    )
    se.add_dialogue(
        scene_id="scn_02_07_trial2_and_nerissa",
        line_order=2,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="warm",
        conditions=["flag:act2_unit00_choice==mediate"],
        text="You kept blood off Kawah Hitam's stones and earned your Master Artisan Seal honestly. Now pack dry wool—Nerissa's courier says the ocean itself is boiling over Abyss-Anchor.",
    )
    se.add_dialogue(
        scene_id="scn_02_07_trial2_and_nerissa",
        line_order=3,
        speaker_type="character",
        character_id="char_magnar-iron-lung",
        expression="respectful",
        conditions=["flag:act2_unit00_choice==seize"],
        text="[Val-Anvil Dispatch] Your Titanium billet held without a single gear or hinge. Wear the Master Artisan Seal with honor—and watch Nerissa's Pelagian ports closely on my behalf.",
    )
    se.add_dialogue(
        scene_id="scn_02_07_trial2_and_nerissa",
        line_order=4,
        speaker_type="character",
        character_id="char_nerissa-of-the-atoll",
        expression="urgent",
        text="[Letter from Leviathan Bone Atoll] Master Artisan—the sky's fracture is bleeding into the ocean floor. Sail south to my docks. Bring your sharpest mind; down here, we forge without fire.",
    )

    # Act II Milestone Endings (transitions into Act III)
    se.create_ending(
        ending_id="end_act2_clockwork_heretic",
        title="Act II Milestone: Ally of the Clockwork Heresy",
        route_id="route_clockwork_heresy",
        ending_kind="good",
        conditions=[
            "flag:act2_unit00_choice==defend",
            "flag:null_spindle_confirmed==true",
            "flag:master_artisan_seal_earned==true",
        ],
        epilogue_summary="You defied Val-Karos with non-lethal ingenuity, unlocking Unit-00's full Kitbashing arsenal as you sail toward Nerissa's Leviathan Bone Atoll in Act III.",
        scene_id="scn_02_07_trial2_and_nerissa",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_act2_bridge_of_proof",
        title="Act II Milestone: Bridge Between Iron & Gears",
        route_id="route_kintsugi_hearth",
        ending_kind="true",
        conditions=[
            "flag:act2_unit00_choice==mediate",
            "flag:null_spindle_confirmed==true",
            "flag:master_artisan_seal_earned==true",
        ],
        epilogue_summary="By halting bloodshed with hard Null-Spindle evidence, you planted the first seed of reconciliation between Magnar Iron-Lung and Unit-00—setting the stage for Act IV's Grand Relay.",
        scene_id="scn_02_07_trial2_and_nerissa",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_act2_sovereign_charter",
        title="Act II Milestone: Bearer of the Val-Karos Charter",
        route_id="route_iron_discipline",
        ending_kind="neutral",
        conditions=[
            "flag:act2_unit00_choice==seize",
            "flag:valkaros_t3_charter==true",
            "flag:master_artisan_seal_earned==true",
        ],
        epilogue_summary="You secured Magnar Iron-Lung's official T3 Crucible Charter for your smithy, entering Act III with Sovereign Courts backing—though Unit-00 watches you warily from the crater shadows.",
        scene_id="scn_02_07_trial2_and_nerissa",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 4. Agent G (Quest Designer) — 5 Act II Quests (DAG linked cleanly to Act I)
    # ------------------------------------------------------------------
    qe = QuestEngine(db)

    qe.upsert_quest(
        quest_id="qst_act2_titanium_courier",
        title="Titanium Across the Embargo",
        quest_type="main",
        chapter_id=ch21,
        narrative_context="With Val-Karos and Aethel-Spire locked in a Metal Cold War, deliver Borin's unmarked Titanium crate to Cinder-Rim Outpost.",
        objectives=[
            "Accept Borin's covert Titanium shipment at Ironhearth",
            "Descend the basalt rim of Kawah Hitam",
            "Make contact with Unit-00 The Clockwork Heretic",
        ],
        requirements=["quest:qst_act1_kintsugi_trial==completed"],
        related_characters=["char_borin-anvil-heart-kael", "char_unit-00-the-clockwork-heretic"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:cinder_rim_courier_accepted==true", "flag:unit00_met==true"],
        consequences=["Opens Cinder-Rim Outpost & Crater Scavengers trade"],
        rewards={"xp": 450, "materials": {"Titanium Ingot": 6}},
        related_achievements=["ach_act2_millisecond_precision"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act2_kinetic_artifice",
        title="Voice in Milliseconds (Kinetic Prototype)",
        quest_type="character",
        chapter_id=ch22,
        narrative_context="Learn Core-driven Kinetic Artifice directly from Unit-00 using his Body-as-Anvil precision workshop.",
        objectives=[
            "Observe Unit-00's spectroscope analysis of the violet shard",
            "Select and calibrate a Core-powered prototype chassis",
        ],
        requirements=["quest:qst_act2_titanium_courier==completed"],
        related_characters=["char_unit-00-the-clockwork-heretic"],
        related_locations=["ent_d4f1cc397c86"],
        completion_conditions=["flag:act2_prototype_weapon!=none"],
        consequences=["Unlocks Core-driven Kitbashing schematics"],
        rewards={"xp": 550, "unlock": "Kinetic Spring & Aether Turbine Assembly"},
        related_achievements=["ach_act2_millisecond_precision"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act2_crater_seismic_survey",
        title="Echo of the Null-Spindle Rift",
        quest_type="investigation",
        chapter_id=ch22,
        narrative_context="Verify the acoustic link between the Act I violet shard and seismic tremors beneath Cataclysm Crater.",
        objectives=[
            "Run the violet shard through Unit-00's Iridium Star-Kiln spectroscope",
            "Log the Null-Spindle Void signature",
        ],
        requirements=["quest:qst_act2_titanium_courier==completed"],
        related_characters=["char_unit-00-the-clockwork-heretic"],
        related_locations=["ent_d4f1cc397c86"],
        completion_conditions=["flag:null_spindle_confirmed==true"],
        consequences=["Provides decisive proof usable during the Val-Karos standoff"],
        rewards={"xp": 400, "lore_note": "Cataclysm Crater Seismogram"},
        related_achievements=["ach_act2_master_artisan_ascended"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act2_flesh_edict_standoff",
        title="Warrant from Val-Anvil",
        quest_type="main",
        chapter_id=ch23,
        narrative_context="Inspector Vorn's Flesh Edict strike team surrounds Cinder-Rim Outpost. Decide Unit-00's fate and your faction alignment.",
        objectives=[
            "Confront Inspector Vorn at Cinder-Rim Gate",
            "Decide: Defend Unit-00, Mediate with Seismic Proof, or Enforce the Val-Karos Warrant",
        ],
        requirements=["quest:qst_act2_kinetic_artifice==completed"],
        related_characters=["char_unit-00-the-clockwork-heretic", "char_magnar-iron-lung", "char_inspector_vorn_valkaros"],
        related_locations=["ent_d4f1cc397c86"],
        completion_conditions=["flag:act2_unit00_choice!=none"],
        consequences=["Permanently alters Val-Karos, Crater Scavenger, and Act IV Grand Relay dynamics"],
        rewards={"xp": 700, "faction_shift": "Major Moral Choice #1"},
        related_achievements=["ach_act2_heretic_shield", "ach_act2_iron_broker", "ach_act2_sovereign_charter"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act2_trial2_master_artisan",
        title="Breakthrough Trial II: Master Artisan",
        quest_type="special",
        chapter_id=ch24,
        narrative_context="Survive the Starfall tremor over Kawah Hitam, forge a T2 Master Artisan weapon, and answer Nerissa of the Atoll's maritime summons.",
        objectives=[
            "Complete Breakthrough Trial II under your chosen Act II mentor",
            "Receive Nerissa of the Atoll's sea-blue wax summons to Leviathan Bone Atoll",
        ],
        requirements=["quest:qst_act2_flesh_edict_standoff==completed"],
        related_characters=["char_borin-anvil-heart-kael", "char_nerissa-of-the-atoll"],
        related_locations=["ent_1b4c919cc852"],
        completion_conditions=["flag:master_artisan_seal_earned==true", "flag:nerissa_summons_received==true"],
        consequences=["Promotes smith to Master Artisan & unlocks Act III Maritime Expedition"],
        rewards={"xp": 900, "title": "Master Artisan", "unlock": "Act III: Leviathan Bone Atoll"},
        related_achievements=["ach_act2_master_artisan_ascended"],
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 5. Agent H (Achievement Designer) — 5 Act II Achievements + Chain
    # ------------------------------------------------------------------
    ae = AchievementEngine(db)

    ae.upsert_achievement(
        achievement_id="ach_act2_millisecond_precision",
        name="Calculated to the Millisecond",
        description="Deliver Titanium across the embargo and calibrate a Kinetic Artifice prototype beside Unit-00.",
        achievement_type="character",
        unlock_conditions=["flag:unit00_met==true", "flag:act2_prototype_weapon!=none"],
        rarity="uncommon",
        rewards={"renown": 60},
        related_chapter_id=ch22,
        related_quest_id="qst_act2_kinetic_artifice",
        related_character_id="char_unit-00-the-clockwork-heretic",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act2_heretic_shield",
        name="Gravity Over Royal Iron",
        description="Defend Unit-00 at Cinder-Rim Outpost using non-lethal Gravity-Caltrops with zero fatalities.",
        achievement_type="story",
        unlock_conditions=["flag:act2_unit00_choice==defend"],
        rarity="rare",
        rewards={"title": "Clockwork Confidant", "renown": 90},
        related_chapter_id=ch23,
        related_quest_id="qst_act2_flesh_edict_standoff",
        related_character_id="char_unit-00-the-clockwork-heretic",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act2_iron_broker",
        name="Proof Above Prejudice",
        description="Halt the Val-Karos raid peacefully using Borin's Guild Seal and Unit-00's Null-Spindle seismograms.",
        achievement_type="relationship",
        unlock_conditions=["flag:act2_unit00_choice==mediate", "flag:null_spindle_confirmed==true"],
        rarity="epic",
        rewards={"title": "Bridge-Forger", "renown": 120},
        related_chapter_id=ch23,
        related_quest_id="qst_act2_flesh_edict_standoff",
        related_character_id="char_borin-anvil-heart-kael",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act2_sovereign_charter",
        name="Seal of the Sovereign Crucible",
        description="Enforce Val-Karos's Flesh Edict at Cinder-Rim Outpost to earn Magnar Iron-Lung's official T3 Charter.",
        achievement_type="hidden",
        unlock_conditions=["flag:act2_unit00_choice==seize", "flag:valkaros_t3_charter==true"],
        rarity="rare",
        rewards={"unlock": "Val-Karos T3 Crucible Tariff Exemption"},
        related_chapter_id=ch23,
        related_quest_id="qst_act2_flesh_edict_standoff",
        related_character_id="char_magnar-iron-lung",
        is_hidden=True,
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act2_master_artisan_ascended",
        name="Master of the Crater & Cold War (Act II Chain)",
        description="Complete Breakthrough Trial II having confirmed the Null-Spindle threat and mastered Unit-00's Kinetic calibration.",
        achievement_type="completionist",
        chain_parent_id="ach_act2_millisecond_precision",
        unlock_conditions=[
            "flag:null_spindle_confirmed==true",
            "flag:master_artisan_seal_earned==true",
            "quest:qst_act2_trial2_master_artisan==completed",
        ],
        rarity="legendary",
        rewards={"title": "Master Artisan of Khor-Vael", "renown": 250},
        related_chapter_id=ch24,
        related_quest_id="qst_act2_trial2_master_artisan",
        related_character_id="char_unit-00-the-clockwork-heretic",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 6. Full Continuous Act I -> Act II Playthrough Verification
    # ------------------------------------------------------------------
    rt = VNRuntime(db)

    def finish_eligible_quests(state: PlaythroughState) -> None:
        progressed = True
        while progressed:
            progressed = False
            for q in qe.evaluate_quests(state):
                if q["status"] == "COMPLETABLE":
                    qe.complete_quest(q["quest_id"], state)
                    progressed = True

    # Continuous Playthrough: Act I Kintsugi -> Act II Mediation Bridge
    st = rt.new_playthrough()
    rt.enter_scene("scn_01_00_fracture_toll", st)
    rt.choose("chc_origin_construct", st)
    rt.enter_scene("scn_01_02_drawing_desk", st)
    rt.choose("chc_desk_study_careful", st)
    rt.choose("chc_kaelen_refuse_honest", st)
    rt.enter_scene("scn_01_06_thunder_crisis", st)
    rt.enter_scene("scn_01_07_quench_fracture", st)
    rt.choose("chc_trial_kintsugi", st)
    rt.choose("chc_inspect_void_shard", st)
    # Seamless Act I -> Act II transition!
    rt.enter_scene("scn_02_01_embargo_squeeze", st)
    rt.choose("chc_act2_accept_courier_trust", st)
    rt.enter_scene("scn_02_03_unit00_workshop", st)
    rt.enter_scene("scn_02_04_void_analysis_kitbash", st)
    rt.choose("chc_act2_proto_glaive", st)
    rt.choose("chc_act2_mediate_borin", st)
    rt.enter_scene("scn_02_07_trial2_and_nerissa", st)

    finish_eligible_quests(st)
    ach_res = ae.evaluate_achievements(st)
    unlocked_endings = [e["ending_id"] for e in rt.evaluate_endings(st) if e["unlocked"]]

    # ------------------------------------------------------------------
    # 7. Agent I (Continuity Editor) — Full Act I + Act II Project Audit
    # ------------------------------------------------------------------
    validator = ContinuityValidator(db)
    val_report = validator.validate_project(subject_type="story_arc", subject_id=arc2_id)

    # ------------------------------------------------------------------
    # 8. Export Engine — Unified Act I + Act II Bundles
    # ------------------------------------------------------------------
    exporter = ExportManager(cfg, db)
    json_export = exporter.export("json", base_name="khor_vael_act1_act2_draft")
    md_export = exporter.export("markdown", base_name="khor_vael_act1_act2_draft")
    rpy_export = exporter.export("renpy", base_name="khor_vael_act1_act2_draft")

    # ------------------------------------------------------------------
    # 9. Approval Center — Stage Act II Synthesis Proposal (PENDING_REVIEW)
    # ------------------------------------------------------------------
    am = ApprovalManager(cfg, db)
    existing_pending = {p["title"] for p in am.list_proposals(status="PENDING_REVIEW")}
    staged_proposals = []

    p_act2_title = "File Compiled Act I–II VN Blueprint & Act II Clockwork Heresy Script into Wiki Syntheses"
    if p_act2_title not in existing_pending:
        act2_wrapped = (
            "---\n"
            'title: "Act II - Metal Cold War & The Clockwork Heretic (VN Script & Route Blueprint)"\n'
            'type: "synthesis"\n'
            'category: "LLM Wiki"\n'
            'status: "Seed"\n'
            'created: "2026-12-16"\n'
            'updated: "2026-12-16"\n'
            "sources:\n"
            '  - "12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Unit-00 The Clockwork Heretic.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Magnar Iron-Lung.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Lyraen of the Spire.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Nerissa of the Atoll.md"\n'
            "source_count: 5\n"
            "tags:\n"
            "  - llm-wiki\n"
            "  - visual-novel\n"
            "  - act-2\n"
            "  - khor-vael\n"
            "---\n\n"
            + md_export.read_text(encoding="utf-8")
        )
        p_act2 = am.create_proposal(
            title=p_act2_title,
            proposal_type="vault_create",
            author_agent="GAME_DIRECTOR",
            target_kind="vault_note",
            target_path="wiki/syntheses/Act II - Metal Cold War & The Clockwork Heretic (VN Script & Route Blueprint).md",
            proposed_content=act2_wrapped,
            run_validation=True,
        )
        staged_proposals.append(p_act2["proposal_id"])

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
        "continuous_act1_to_act2_playthrough": {
            "visited_scenes_count": len(st.visited_scenes),
            "active_route": st.active_route_id,
            "relationships": st.relationships,
            "completed_quests_count": len(st.completed_quests),
            "completed_quests": sorted(st.completed_quests),
            "unlocked_achievements_count": ach_res["total_unlocked"],
            "unlocked_achievements": sorted(st.unlocked_achievements),
            "unlocked_endings": unlocked_endings,
        },
        "exports": {
            "json": str(json_export),
            "markdown": str(md_export),
            "renpy": str(rpy_export),
        },
        "proposals_staged_pending_review": staged_proposals,
    }
    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
