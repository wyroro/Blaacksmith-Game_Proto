"""Build a complete, canon-grounded, playable DRAFT of Act III: Echoes of the Trench & Song of the Spire.

Seamlessly chains directly from Act II (scn_02_07_trial2_and_nerissa -> scn_03_01_leviathan_atoll),
carrying forward Act I & Act II choices while strictly obeying ANTIGRAVITY VN STUDIO governance:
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
    # 1. Agent A (Game Director) — Run 9-Agent Orchestration for Act III
    # ------------------------------------------------------------------
    orchestrator = AgentOrchestrator(cfg, db)
    orch_result = orchestrator.run_studio_brief_pipeline(
        "Chronicle of the Fractured Spark — Act III: Echoes of the Trench & Song of the Spire "
        "(Nerissa of the Atoll Hydrostatic Tempering, Calamity-Diver Suit into The Abyssal Forge-Trench, "
        "Abyss-Anchor Discovery, Lyraen of the Spire Anomaly Forging & Aethel-Weave Secret, "
        "Border Summit Condensed Soul-Shard Ego Rebellion, Kaelen's Redemption, Trials III-IV, "
        "and Vaelen The Fractured Null's Call to Astral Citadel)",
        focus_keyword="Lyraen",
    )

    # ------------------------------------------------------------------
    # 2. Agent D (Character Designer) — Complete Canonical Cast Dossiers
    # ------------------------------------------------------------------
    cm = CharacterManager(db)

    cm.upsert_character(
        character_id="char_vaelen-the-fractured-null",
        entity_id="ent_e4c6ccfbee4c",
        name="Vaelen The Fractured Null",
        role="Forge-Ascendant & Keeper of the World Singularity Registry (Lvl 98, Astral Citadel)",
        race_or_origin="Star-Scarred (The Fractured)",
        personality={
            "archetype": "Solitary Sentinel Carrying the Weight of Cosmic Time",
            "core_values": ["Protecting Khor-Vael from Dimensional Fracture", "Respecting the Laws of Singularity"],
            "flaws": ["Too fractured by Chronosteel to stand before Valkor alone", "Isolates himself to spare others from Void decay"],
            "forging_quirk": "Never touches Tier-1 iron (it crumbles to ash in his palm); his voice often echoes a fraction of a second late due to Chronosteel exposure.",
        },
        voice_rules={
            "cadence": "Quiet, resonant, slightly out-of-phase with mortal haste; speaks in celestial distances and fracture lines",
            "verbal_tics": ["Village iron will not hold the sky together.", "The hammer is too cold in my hand alone."],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/vaelen.png",
            "expressions": ["stoic", "weary", "solemn", "hopeful"],
        },
        classification=KnowledgeStatus.CANON,
        source_path="10-World-and-NPCs/Legendary-NPCs/Vaelen The Fractured Null.md",
    )

    cm.upsert_character(
        character_id="char_valkor-the-first-smith",
        entity_id="ent_b7027e0912c3",
        name="Valkor, The First Smith",
        role="Primordial Sovereign & Judge of The Akashic Anvil (Beyond Lvl 100)",
        race_or_origin="Primordial Entity (God of Blacksmiths)",
        personality={
            "archetype": "Impartial Creator & Final Arbiter of Sacrifice",
            "core_values": ["Creation born through limitation", "Honest sacrifice equal to ambition"],
            "forging_quirk": "Rarely speaks in mortal language—judges a challenger's entire truth from the resonance of a single hammer strike on The Akashic Anvil.",
        },
        voice_rules={
            "cadence": "Elemental, spare, thunderous stillness; asks questions that weigh the cost of creation",
            "verbal_tics": ["Show me what you are willing to sacrifice when the fire asks an equal price."],
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/valkor.png",
            "expressions": ["primordial", "judging", "approving"],
        },
        classification=KnowledgeStatus.CANON,
        source_path="10-World-and-NPCs/Legendary-NPCs/Valkor, The First Smith.md",
    )

    cm.upsert_character(
        character_id="char_syndicate_archon_morr",
        name="Archon Morr of the Ashen Syndicate",
        role="Shadow Syndicate Mastermind Behind the Condensed Soul-Shard Terror (Act III Antagonist)",
        race_or_origin="Human (Underworld Relic Syndicate)",
        personality={
            "archetype": "Cold Profiteer Who Weaponizes Forbidden Taboo",
            "core_values": ["Monopolizing panic during continental wars", "Treating souls as high-yield catalysts"],
        },
        voice_rules={
            "cadence": "Silky, theatrical, mocking faction pride while concealing ruthlessness",
        },
        sprite_manifest={
            "portrait": "forge-simulator/public/assets/npcs/caravan-master.png",
            "expressions": ["smug", "manic", "cornered"],
        },
        classification=KnowledgeStatus.PROPOSED,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    cm.set_relationship(
        "char_lyraen-of-the-spire",
        "char_nerissa-of-the-atoll",
        relation_label="Maritime Research Partner",
        affinity=30,
        notes="Funds Pelagian deep dives toward The Glass Spire & Sunken Ruins for Fulgurite-Gold.",
    )
    cm.set_relationship(
        "char_vaelen-the-fractured-null",
        "char_nerissa-of-the-atoll",
        relation_label="Star-Chart Correspondent",
        affinity=25,
        notes="Shares Mirror Sea star charts tracking Abyss-Anchor and Dimensional Fracture ripples.",
    )
    cm.set_relationship(
        "char_kaelen-lantern-vex",
        "char_syndicate_archon_morr",
        relation_label="Betrayed Former Operative",
        affinity=-50,
        notes="Turns against Morr the instant Morr violates The Flesh Edict with a Condensed Soul-Shard.",
    )

    # ------------------------------------------------------------------
    # 3. Agent C / E / F — Act III Arc, 3 Chapters, 7 Scenes, Flags, Route, Endings
    # ------------------------------------------------------------------
    se = StoryEngine(db)

    arc3_id = se.create_arc(
        arc_id="arc_khorvael_act3",
        title="Act III: Echoes of the Trench & Song of the Spire (Gema Palung & Nyanyian Menara)",
        arc_kind="main",
        sequence_order=3,
        premise=(
            "Sailing south to Leviathan Bone Atoll at Nerissa's call, the Master Artisan learns Hydrostatic "
            "Tempering without fire and descends into The Abyssal Forge-Trench—discovering the corroding "
            "Primordial anchor Abyss-Anchor. Seeking harmonic stabilization at Aethel-Spire with Lyraen, "
            "you uncover her secret dome plan before a Syndicate Condensed Soul-Shard triggers a deadly "
            "Ego Rebellion at the Five-Faction Border Summit."
        ),
        central_conflict=(
            "Uniting opposing poles (Magmaite vs. Froststeel, Val-Karos vs. Aethel-Spire) while resisting "
            "the ultimate taboo of The Flesh Edict when a cursed Soul-Shard weapon threatens to annihilate the summit."
        ),
        foreshadowing=[
            "Abyss-Anchor's rust proves the five Primordial Weapons are failing simultaneously across sky and sea.",
            "Lyraen's hidden Aethel-Weave expedition tests whether she will sacrifice Spire selfishness for the Grand Relay in Act IV.",
            "Breaking or upholding The Flesh Edict during Ego Rebellion directly gates Ending IV (The Ashen Crown) in Act V.",
        ],
        unlock_conditions=["flag:master_artisan_seal_earned==true"],
        classification=KnowledgeStatus.DRAFT,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    # Register Act III Story Flags
    act3_flags = [
        ("diver_suit_variant", "string", "none", "Calamity-Diver Suit build: iridium_carapace | unit00_gravity_valve | adamantite_shell."),
        ("abyss_anchor_witnessed", "boolean", False, "Witnessed Abyss-Anchor, The Sunken Crown corroding inside The Abyssal Forge-Trench."),
        ("trial3_nerissa_passed", "boolean", False, "Passed Breakthrough Trial III (Hydrostatic Armor & Pressure Mastery) under Nerissa."),
        ("anomaly_forging_learned", "boolean", False, "Mastered Dual-Polarity Anomaly Forging (Magmaite x Froststeel) at Aethel-Spire."),
        ("lyraen_secret_response", "string", "none", "Reaction to Lyraen's Aethel-Weave dome secret: confronted | recorded | aligned."),
        ("act3_ego_resolution", "string", "none", "Resolution of Summit Ego Rebellion: purified_relay | shattered_steel | siphoned_taboo."),
        ("flesh_edict_broken", "boolean", False, "Whether the protagonist violated The Flesh Edict by siphoning the Condensed Soul-Shard."),
        ("cold_war_broken", "boolean", False, "Metal Cold War between Val-Karos and Aethel-Spire ended after the Summit Crisis."),
        ("grandmaster_trial4_passed", "boolean", False, "Earned Grandmaster Rank via joint Trial IV approval from Magnar & Lyraen."),
        ("vaelen_summons_received", "boolean", False, "Received Vaelen The Fractured Null's crystal summons to Astral Citadel (Act IV hook)."),
    ]
    for fk, ftype, fdef, fdesc in act3_flags:
        se.register_flag(
            flag_key=fk,
            flag_type=ftype,
            default_value=fdef,
            description=fdesc,
            scope="global",
            classification=KnowledgeStatus.DRAFT,
        )

    # Add 5th Route: Harmonic Confluence (Lyraen / Nerissa Anomaly Synthesis)
    se.create_route(
        route_id="route_harmonic_confluence",
        name="Path of the Singing Horizon (Anomaly & Resonance)",
        route_kind="character",
        lead_character_id="char_lyraen-of-the-spire",
        entry_conditions=["flag:anomaly_forging_learned==true"],
        required_flags=["anomaly_forging_learned", "cold_war_broken", "grandmaster_trial4_passed"],
        description="Unite incompatible poles—fire and frost, spire and ocean, steel and song—forging Khor-Vael toward an Age of Endless Invention.",
        classification=KnowledgeStatus.DRAFT,
    )

    # Act III Chapters (3 chapters)
    ch31 = se.create_chapter(
        chapter_id="ch_03_01_atoll",
        arc_id=arc3_id,
        chapter_code="CH-3.1",
        title="The Invisible Hammer at Leviathan Atoll",
        chapter_order=1,
        summary="Forge the Calamity-Diver Suit under Nerissa of the Atoll's hydrostatic baths, dive into The Abyssal Forge-Trench, witness Abyss-Anchor, and pass Trial III.",
        timeline_marker="Era V — Month 2, Leviathan Bone Atoll & Abyssal Trench",
        unlock_requirements=["flag:nerissa_summons_received==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch32 = se.create_chapter(
        chapter_id="ch_03_02_spire",
        arc_id=arc3_id,
        chapter_code="CH-3.2",
        title="Silence at the Summit of Aethel-Spire",
        chapter_order=2,
        summary="Learn Dual-Polarity Anomaly Forging (Eclipse Twin-Sabers) from Lyraen of the Spire—and uncover her covert plan to shelter only the Aethel Conclave.",
        timeline_marker="Era V — Month 2, Aethel-Spire Conclave",
        unlock_requirements=["flag:trial3_nerissa_passed==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch33 = se.create_chapter(
        chapter_id="ch_03_03_ego_rebellion",
        arc_id=arc3_id,
        chapter_code="CH-3.3",
        title="Tragedy of the Auction & Ego Rebellion",
        chapter_order=3,
        summary="At the Five-Faction Border Summit, Syndicate Archon Morr unleashes a forbidden Condensed Soul-Shard weapon. Kaelen 'Lantern' Vex risks everything to aid you in subduing the Ego Rebellion, breaking the Metal Cold War and unlocking Vaelen's call.",
        timeline_marker="Era V — Month 3, Val-Karos Border Summit Hall",
        unlock_requirements=["flag:anomaly_forging_learned==true"],
        classification=KnowledgeStatus.DRAFT,
    )

    # Chain Act II Finale -> Act III Opening seamlessly
    with db.transaction() as conn:
        conn.execute(
            "UPDATE scenes SET next_scene_id = 'scn_03_01_leviathan_atoll' WHERE scene_id = 'scn_02_07_trial2_and_nerissa'"
        )

    act3_scene_ids = [
        "scn_03_01_leviathan_atoll",
        "scn_03_02_abyssal_trench",
        "scn_03_03_aethel_spire_audience",
        "scn_03_04_lyraen_secret_archive",
        "scn_03_05_border_summit_ambush",
        "scn_03_06_kaelen_redemption",
        "scn_03_07_cold_war_thaw_and_vaelen",
    ]
    with db.transaction() as conn:
        for sid in act3_scene_ids:
            conn.execute("DELETE FROM dialogues WHERE scene_id = ?", (sid,))
            conn.execute("DELETE FROM choices WHERE scene_id = ?", (sid,))

    # --- SCENE 3.1: LEVIATHAN BONE ATOLL ---
    se.create_scene(
        scene_id="scn_03_01_leviathan_atoll",
        chapter_id=ch31,
        scene_order=1,
        title="Forging Without Fire",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Merchant.mp4",
        sprites=[{"character_id": "char_nerissa-of-the-atoll", "position": "left", "expression": "calm"}],
        expressions={"char_nerissa-of-the-atoll": "calm"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_ocean_surf", "sfx_pressure_valve"],
        narration=(
            "Curved white ribs of an ancient leviathan arch above salt-misted docks. Not a single chimney "
            "smokes across Leviathan Bone Atoll. Nerissa of the Atoll waits beside pressurized brine cauldrons "
            "where raw Thalassite plates sing softly under crushing hydraulic seals."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_03_01_leviathan_atoll",
        line_order=1,
        speaker_type="character",
        character_id="char_nerissa-of-the-atoll",
        expression="calm",
        text="Land-smiths believe only flame bends metal. Bring your alloy down to The Abyssal Forge-Trench where ten thousand tons of black ocean press every inch—and you will meet the invisible hammer.",
    )
    se.add_dialogue(
        scene_id="scn_03_01_leviathan_atoll",
        line_order=2,
        speaker_type="character",
        character_id="char_nerissa-of-the-atoll",
        expression="urgent",
        text="We dive at dusk. Before we drop into the trench, assemble our Calamity-Diver Suit shell. How will you reinforce the pressure seams?",
    )
    se.add_choice(
        scene_id="scn_03_01_leviathan_atoll",
        choice_order=1,
        choice_id="chc_act3_suit_iridium_carapace",
        prompt_text="Layer Pelagian Basalt-Turtle Carapace over corrosion-proof Iridium plates.",
        sublabel="Hydrostatic textbook craft (+12 Nerissa)",
        flags_delta={"diver_suit_variant": "iridium_carapace"},
        relationship_deltas={"char_nerissa-of-the-atoll": 12},
        consequences=["Balances flexibility and anti-corrosion endurance for Trial III"],
        next_scene_id="scn_03_02_abyssal_trench",
    )
    se.add_choice(
        scene_id="scn_03_01_leviathan_atoll",
        choice_order=2,
        choice_id="chc_act3_suit_unit00_valve",
        prompt_text="Integrate Unit-00's Iridium Gravity-Valve regulators into the diving harness.",
        sublabel="Requires Act II Unit-00 alliance (+10 Nerissa, +8 Unit-00)",
        conditions=["flag:act2_unit00_choice==defend"],
        flags_delta={"diver_suit_variant": "unit00_gravity_valve"},
        relationship_deltas={"char_nerissa-of-the-atoll": 10, "char_unit-00-the-clockwork-heretic": 8},
        consequences=["Equalizes trench depth shock automatically; impresses Nerissa with Kitbashing"],
        next_scene_id="scn_03_02_abyssal_trench",
    )
    se.add_choice(
        scene_id="scn_03_01_leviathan_atoll",
        choice_order=3,
        choice_id="chc_act3_suit_adamantite_shell",
        prompt_text="Rivet a thick Val-Karos Adamantite bulkhead shell to brute-force the abyssal pressure.",
        sublabel="Heavy metallurgical armor (+8 Magnar reputation, +5 Nerissa)",
        flags_delta={"diver_suit_variant": "adamantite_shell"},
        relationship_deltas={"char_magnar-iron-lung": 8, "char_nerissa-of-the-atoll": 5},
        consequences=["Heavy descent, zero seam buckling under thermal vent bursts"],
        next_scene_id="scn_03_02_abyssal_trench",
    )

    # --- SCENE 3.2: THE ABYSSAL FORGE-TRENCH & TRIAL III ---
    se.create_scene(
        scene_id="scn_03_02_abyssal_trench",
        chapter_id=ch31,
        scene_order=2,
        title="Abyss-Anchor, The Sunken Crown",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Mine.mp4",
        sprites=[{"character_id": "char_nerissa-of-the-atoll", "position": "left", "expression": "urgent"}],
        expressions={"char_nerissa-of-the-atoll": "urgent"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_deep_sonar", "sfx_leviathan_groan"],
        narration=(
            "Four leagues down, hydrothermal chimneys glow like submerged crucibles. Through the helmet glass, "
            "a towering silhouette emerges from the trench wall: Abyss-Anchor, The Sunken Crown—one of Valkor's "
            "five Primordial pegs—bleeding violet Void rust into the sea while distant Primordial Leviathans stir "
            "in the black. Your Calamity-Diver Suit groans—and holds."
        ),
        flags_set=[
            {"key": "abyss_anchor_witnessed", "value": True},
            {"key": "trial3_nerissa_passed", "value": True},
        ],
        transition_type="dissolve",
        next_scene_id="scn_03_03_aethel_spire_audience",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_03_02_abyssal_trench",
        line_order=1,
        speaker_type="character",
        character_id="char_nerissa-of-the-atoll",
        expression="approving",
        text="Your seams held at eleven thousand atmospheres—Breakthrough Trial III is yours, Master Artisan. Take this vial of raw Thalassite and Magmaite vent-crust. Only one mind left on land can stop them from tearing each other apart: Lyraen of Aethel-Spire.",
    )

    # --- SCENE 3.3: AETHEL-SPIRE & ANOMALY FORGING ---
    se.create_scene(
        scene_id="scn_03_03_aethel_spire_audience",
        chapter_id=ch32,
        scene_order=1,
        title="Harmonic Chaining in the Silent Tower",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[
            {"character_id": "char_lyraen-of-the-spire", "position": "left", "expression": "aloof"},
            {"character_id": "char_nerissa-of-the-atoll", "position": "right", "expression": "calm"},
        ],
        expressions={"char_lyraen-of-the-spire": "aloof", "char_nerissa-of-the-atoll": "calm"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_crystal_chime", "sfx_rune_hum"],
        narration=(
            "Inside the upper sanctuary of Aethel-Spire, wind never whistles—every crystal arch is tuned to "
            "acoustic perfection. Mythic-Smith Lyraen turns slowly, fingers sheathed in pale Ley-Silk Vine gloves. "
            "Her icy composure cracks only when you open your inherited Drawing Desk sketch of the five Primordial Weapons."
        ),
        flags_set=[{"key": "anomaly_forging_learned", "value": True}],
        transition_type="fade",
        next_scene_id="scn_03_04_lyraen_secret_archive",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_03_03_aethel_spire_audience",
        line_order=1,
        speaker_type="character",
        character_id="char_lyraen-of-the-spire",
        expression="aloof",
        text="Steel without runes is merely a shiny club. Yet... those charcoal geometries in your sketchbook are Pre-Fracture harmonic ratios. Where did a border smith acquire them?",
    )
    se.add_dialogue(
        scene_id="scn_03_03_aethel_spire_audience",
        line_order=2,
        speaker_type="character",
        character_id="char_lyraen-of-the-spire",
        expression="severe",
        conditions=["flag:origin_race==star_scarred"],
        text="Stand two paces back from the crystal bench. Your veins carry faint Void ash—one careless breath of it burns Aethel nerves like acid. Keep your hands steady while I demonstrate.",
    )
    se.add_dialogue(
        scene_id="scn_03_03_aethel_spire_audience",
        line_order=3,
        speaker_type="character",
        character_id="char_lyraen-of-the-spire",
        expression="intrigued",
        conditions=["flag:origin_race==aethel_born"],
        text="You returned from mortal iron with calloused palms instead of arrogance. Perhaps exile served you better than the academy ever did.",
    )
    se.add_dialogue(
        scene_id="scn_03_03_aethel_spire_audience",
        line_order=4,
        speaker_type="character",
        character_id="char_lyraen-of-the-spire",
        expression="intrigued",
        text="Watch closely. To fuse hating opposites—Magmaite and Froststeel, like the Eclipse Twin-Sabers—you never crush them with Magnar's brute force. You thread Fulgurite-Gold between them using Resonance Signet Harmony until two dissonant notes become one chord.",
    )

    # --- SCENE 3.4: LYRAEN'S SECRET ARCHIVE ---
    se.create_scene(
        scene_id="scn_03_04_lyraen_secret_archive",
        chapter_id=ch32,
        scene_order=2,
        title="The Exclusive Dome of Aethel-Weave",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[{"character_id": "char_lyraen-of-the-spire", "position": "left", "expression": "severe"}],
        expressions={"char_lyraen-of-the-spire": "severe"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_parchment_rustle"],
        narration=(
            "While fetching Fulgurite-Gold thread from the side lectern, your sleeve brushes open an unsealed "
            "Conclave expedition charter. Lyraen has been quietly racing to recover the Primordial relic "
            "Aethel-Weave—not to heal Khor-Vael's sky, but to raise a sealed harmonic dome protecting ONLY "
            "Aethel-Spire when the mainland collapses."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_03_04_lyraen_secret_archive",
        line_order=1,
        speaker_type="character",
        character_id="char_lyraen-of-the-spire",
        expression="severe",
        text="You were not invited to read Conclave Contingency Charts, Master Artisan. My people die if Void ash floods the valleys. Why should Aethel-Spire drown for Val-Karos's stubbornness?",
    )
    se.add_choice(
        scene_id="scn_03_04_lyraen_secret_archive",
        choice_order=1,
        choice_id="chc_act3_lyraen_confront",
        prompt_text="Confront her plainly: if the mainland ley-roots collapse, Aethel-Spire falls into the chasm too.",
        sublabel="Honest challenge (+15 Lyraen respect, +10 Nerissa)",
        flags_delta={"lyraen_secret_response": "confronted"},
        relationship_deltas={"char_lyraen-of-the-spire": 15, "char_nerissa-of-the-atoll": 10},
        consequences=["Forces Lyraen to attend the Emergency Five-Faction Border Summit in person"],
        next_scene_id="scn_03_05_border_summit_ambush",
        route_id="route_harmonic_confluence",
    )
    se.add_choice(
        scene_id="scn_03_04_lyraen_secret_archive",
        choice_order=2,
        choice_id="chc_act3_lyraen_silent_record",
        prompt_text="Close the charter without argument—quietly memorize the Sunken Ruins coordinates for Borin and Nerissa.",
        sublabel="Strategic leverage (+10 Borin, +8 Nerissa, -5 Lyraen trust)",
        flags_delta={"lyraen_secret_response": "recorded"},
        relationship_deltas={
            "char_borin-anvil-heart-kael": 10,
            "char_nerissa-of-the-atoll": 8,
            "char_lyraen-of-the-spire": -5,
        },
        consequences=["Keeps peace in the tower while arming your allies with Conclave intelligence"],
        next_scene_id="scn_03_05_border_summit_ambush",
    )
    se.add_choice(
        scene_id="scn_03_04_lyraen_secret_archive",
        choice_order=3,
        choice_id="chc_act3_lyraen_align_spire",
        prompt_text="Offer to co-calibrate the Aethel-Weave harmonics—on condition the dome blueprint can expand outward.",
        sublabel="Deepens Singing Horizon bond (+20 Lyraen, -6 Borin concern)",
        flags_delta={"lyraen_secret_response": "aligned"},
        relationship_deltas={"char_lyraen-of-the-spire": 20, "char_borin-anvil-heart-kael": -6},
        consequences=["Unlocks Lyraen's deeper Ego-Whisperer acoustic theory ahead of the Summit"],
        next_scene_id="scn_03_05_border_summit_ambush",
        route_id="route_harmonic_confluence",
    )

    # --- SCENE 3.5: BORDER SUMMIT & EGO REBELLION TWIST ---
    se.create_scene(
        scene_id="scn_03_05_border_summit_ambush",
        chapter_id=ch33,
        scene_order=1,
        title="The Cursed Auction & Ego Rebellion",
        scene_kind="climax",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[
            {"character_id": "char_syndicate_archon_morr", "position": "center", "expression": "manic"},
            {"character_id": "char_magnar-iron-lung", "position": "left", "expression": "furious"},
            {"character_id": "char_lyraen-of-the-spire", "position": "right", "expression": "severe"},
        ],
        expressions={
            "char_syndicate_archon_morr": "manic",
            "char_magnar-iron-lung": "furious",
            "char_lyraen-of-the-spire": "severe",
        },
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_glass_shatter", "sfx_ego_scream", "sfx_alarm_bell"],
        narration=(
            "At the Val-Karos Border Trade Hall, Magnar Iron-Lung, Lyraen of the Spire, Nerissa, and Borin "
            "gather over emergency supply ledgers. Before the first toast is poured, hooded auctioneer Archon Morr "
            "rips the velvet shroud off an illicit display case: a screaming greatsword powered by a forbidden "
            "Condensed Soul-Shard! The blade triggers an immediate Ego Rebellion—devouring every mana crystal in "
            "the room and splashing Calamity residue straight across Lyraen, dropping her paralyzed to the tiles!"
        ),
        transition_type="fade",
        next_scene_id="scn_03_06_kaelen_redemption",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_03_05_border_summit_ambush",
        line_order=1,
        speaker_type="character",
        character_id="char_syndicate_archon_morr",
        expression="manic",
        text="You great houses hoarded steel and runes while selling scraps to the borderlands! Watch your precious Flesh Edict burn when a living weapon drinks both your empires dry!",
    )
    se.add_dialogue(
        scene_id="scn_03_05_border_summit_ambush",
        line_order=2,
        speaker_type="character",
        character_id="char_magnar-iron-lung",
        expression="furious",
        text="A Condensed Soul-Shard?! Borin—shield Lyraen! If that Ego tears through the pillars, the entire summit hall collapses!",
    )

    # --- SCENE 3.6: KAELEN'S REDEMPTION & MAJOR MORAL CHOICE #2 ---
    se.create_scene(
        scene_id="scn_03_06_kaelen_redemption",
        chapter_id=ch33,
        scene_order=2,
        title="The Lantern Against the Dark",
        scene_kind="climax",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[
            {"character_id": "char_kaelen-lantern-vex", "position": "left", "expression": "serious"},
            {"character_id": "char_borin-anvil-heart-kael", "position": "right", "expression": "stern"},
        ],
        expressions={"char_kaelen-lantern-vex": "serious", "char_borin-anvil-heart-kael": "stern"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_bellows_roar", "sfx_anvil_clang_epic"],
        narration=(
            "A shattered brass lantern skids across the marble. Kaelen 'Lantern' Vex leaps over the overturned "
            "auction dais, coat singed by purple flame, slamming an oil-stained schematic onto the demonstration "
            "forge—the blueprint for an Anti-Rad Core & Purifier's Silver Signet."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_03_06_kaelen_redemption",
        line_order=1,
        speaker_type="character",
        character_id="char_kaelen-lantern-vex",
        expression="serious",
        text="I smuggled iron and melted coins—I NEVER signed onto Soul-Shards! Morr lied to every caravan captain! Forge this Purifier's Silver Signet now—it starves an Ego Rebellion without detonating the hall!",
    )
    se.add_dialogue(
        scene_id="scn_03_06_kaelen_redemption",
        line_order=2,
        speaker_type="character",
        character_id="char_kaelen-lantern-vex",
        expression="serious",
        conditions=["flag:kaelen_deal==smuggled"],
        text="You trusted my crate back at Ironhearth when no one else would. Trust me one last time—let me pay that ledger clean!",
    )
    se.add_choice(
        scene_id="scn_03_06_kaelen_redemption",
        choice_order=1,
        choice_id="chc_act3_forge_purifier_relay",
        prompt_text="[Grandmaster Relay] Combine Magnar's Adamantite brace, Lyraen's harmonic rune, and Kaelen's Purifier Signet.",
        sublabel="True Unity — saves hall, redeems Kaelen & breaks Cold War (+20 Borin, +20 Kaelen, +15 Lyraen, +15 Magnar)",
        flags_delta={
            "act3_ego_resolution": "purified_relay",
            "flesh_edict_broken": False,
            "cold_war_broken": True,
            "grandmaster_trial4_passed": True,
        },
        relationship_deltas={
            "char_borin-anvil-heart-kael": 20,
            "char_kaelen-lantern-vex": 20,
            "char_lyraen-of-the-spire": 15,
            "char_magnar-iron-lung": 15,
        },
        consequences=["Silences the Ego Rebellion cleanly, redeems Kaelen, and shatters the Metal Cold War"],
        next_scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        route_id="route_kintsugi_hearth",
    )
    se.add_choice(
        scene_id="scn_03_06_kaelen_redemption",
        choice_order=2,
        choice_id="chc_act3_forge_brutal_shatter",
        prompt_text="[Unbroken Iron Shatter] Reject Syndicate schematics—forge a raw Tungsten-Adamantite breaker with Magnar to crush the core.",
        sublabel="Pure Steel Mastery (+20 Magnar, -15 Kaelen, upholds Flesh Edict)",
        flags_delta={
            "act3_ego_resolution": "shattered_steel",
            "flesh_edict_broken": False,
            "cold_war_broken": True,
            "grandmaster_trial4_passed": True,
        },
        relationship_deltas={"char_magnar-iron-lung": 20, "char_kaelen-lantern-vex": -15, "char_lyraen-of-the-spire": 5},
        consequences=["Destroys the cursed core by sheer physical metallurgy; Kaelen flees under arrest"],
        next_scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        route_id="route_iron_discipline",
    )
    se.add_choice(
        scene_id="scn_03_06_kaelen_redemption",
        choice_order=3,
        choice_id="chc_act3_siphon_calamity_taboo",
        prompt_text="[TABOO — Calamity Vessel] Break The Flesh Edict: siphon the Condensed Soul-Shard's raw power into your own blade.",
        sublabel="FORBIDDEN PATH — sets flesh_edict_broken=true (-25 Borin, -20 Magnar, opens Ashen Crown Ending)",
        flags_delta={
            "act3_ego_resolution": "siphoned_taboo",
            "flesh_edict_broken": True,
            "cold_war_broken": True,
            "grandmaster_trial4_passed": True,
            "suspicion_heat": 80,
        },
        relationship_deltas={"char_borin-anvil-heart-kael": -25, "char_magnar-iron-lung": -20, "char_lyraen-of-the-spire": -10},
        consequences=["Dominates the Ego weapon through forbidden Calamity resonance; every master recoils in dread"],
        next_scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        route_id="route_shadow_ledger",
    )

    # --- SCENE 3.7: COLD WAR THAW, TRIAL IV & VAELEN'S CALL (ACT IV HOOK) ---
    se.create_scene(
        scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        chapter_id=ch33,
        scene_order=3,
        title="The Frost Breaks & The Delayed Voice",
        scene_kind="ending",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[
            {"character_id": "char_magnar-iron-lung", "position": "left", "expression": "respectful"},
            {"character_id": "char_lyraen-of-the-spire", "position": "right", "expression": "intrigued"},
            {"character_id": "char_vaelen-the-fractured-null", "position": "center", "expression": "solemn"},
        ],
        expressions={
            "char_magnar-iron-lung": "respectful",
            "char_lyraen-of-the-spire": "intrigued",
            "char_vaelen-the-fractured-null": "solemn",
        },
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_starfall_chime", "sfx_wax_stamp"],
        narration=(
            "Ash settles across the border hall. Archon Morr lies in chains. With reluctant mutual respect, "
            "Magnar Iron-Lung and a bandaged Lyraen of the Spire lift their embargoes and co-sign your "
            "Breakthrough Trial IV Grandmaster Seal. Suddenly, the skylight turns deep astral violet—a crystal "
            "projection of Vaelen The Fractured Null (Lvl 98) shimmers into focus, his voice arriving a heartbeat "
            "behind his lips."
        ),
        flags_set=[{"key": "vaelen_summons_received", "value": True}],
        transition_type="dissolve",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        line_order=1,
        speaker_type="character",
        character_id="char_lyraen-of-the-spire",
        expression="intrigued",
        conditions=["flag:flesh_edict_broken==false"],
        text="You bound Val-Karos steel to Spire harmonics in the middle of a firestorm. My private dome was cowardice—Aethel-Spire stands with the continent now, Grandmaster.",
    )
    se.add_dialogue(
        scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        line_order=2,
        speaker_type="character",
        character_id="char_borin-anvil-heart-kael",
        expression="concerned",
        conditions=["flag:flesh_edict_broken==true"],
        text="You saved our lives... by swallowing the very poison The Flesh Edict swore to bury. Look at your hands, Grandmaster. Even the gold on your anvil is turning ash-gray.",
    )
    se.add_dialogue(
        scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        line_order=3,
        speaker_type="character",
        character_id="char_vaelen-the-fractured-null",
        expression="solemn",
        text="Grandmaster of the Cracked Anvil... the Great Dimensional Fracture has torn open above Astral Citadel. No single smith can forge a Tier-5 Singularity Anvil alone. Bring all five masters north—and learn who truly left you that anvil.",
    )

    # Act III Milestone Endings (transitions into Act IV)
    se.create_ending(
        ending_id="end_act3_grandmaster_peacemaker",
        title="Act III Milestone: Breaker of the Metal Cold War",
        route_id="route_kintsugi_hearth",
        ending_kind="true",
        conditions=[
            "flag:act3_ego_resolution==purified_relay",
            "flag:flesh_edict_broken==false",
            "flag:grandmaster_trial4_passed==true",
        ],
        epilogue_summary="Through a living Relay of Val-Karos steel, Aethel runes, and Kaelen's redeemed Purifier Signet, you shattered the Metal Cold War and united the continent ahead of Act IV's Grand Relay.",
        scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_act3_harmonic_vanguard",
        title="Act III Milestone: Vanguard of the Singing Horizon",
        route_id="route_harmonic_confluence",
        ending_kind="good",
        conditions=[
            "flag:anomaly_forging_learned==true",
            "flag:flesh_edict_broken==false",
            "flag:grandmaster_trial4_passed==true",
            "rel:char_lyraen-of-the-spire>=15",
        ],
        epilogue_summary="Mastering Nerissa's deep-trench alloys and Lyraen's Dual-Polarity runes, you carry the united wisdom of Spire and Ocean northward to Astral Citadel.",
        scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_act3_ashen_vessel",
        title="Act III Milestone: Vessel of the Forbidden Ember",
        route_id="route_shadow_ledger",
        ending_kind="bad",
        conditions=[
            "flag:flesh_edict_broken==true",
            "flag:grandmaster_trial4_passed==true",
        ],
        epilogue_summary="You broke The Flesh Edict and drank the Condensed Soul-Shard's fury into your craft. The masters fear what you are becoming—yet Vaelen still needs your terrible power at Astral Citadel.",
        scene_id="scn_03_07_cold_war_thaw_and_vaelen",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 4. Agent G (Quest Designer) — 5 Act III Quests (Clean DAG from Act II)
    # ------------------------------------------------------------------
    qe = QuestEngine(db)

    qe.upsert_quest(
        quest_id="qst_act3_calamity_diver",
        title="The Invisible Hammer of Leviathan Atoll",
        quest_type="main",
        chapter_id=ch31,
        narrative_context="Sail to Leviathan Bone Atoll and assemble a pressure-proof Calamity-Diver Suit under Nerissa of the Atoll's hydrostatic baths.",
        objectives=[
            "Arrive at Leviathan Bone Atoll",
            "Select and temper the Calamity-Diver Suit pressure reinforcement",
        ],
        requirements=["quest:qst_act2_trial2_master_artisan==completed"],
        related_characters=["char_nerissa-of-the-atoll"],
        related_locations=["ent_1b4c919cc852"],
        completion_conditions=["flag:diver_suit_variant!=none"],
        consequences=["Enables deep-trench dive into The Abyssal Forge-Trench"],
        rewards={"xp": 800, "blueprint": "Calamity-Diver Suit"},
        related_achievements=["ach_act3_invisible_hammer"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act3_abyss_anchor_discovery",
        title="Breakthrough Trial III: Abyss-Anchor",
        quest_type="exploration",
        chapter_id=ch31,
        narrative_context="Dive four leagues into The Abyssal Forge-Trench, witness the corroding Primordial anchor Abyss-Anchor, and prove your armor survives crushing ocean pressure.",
        objectives=[
            "Descend into The Abyssal Forge-Trench",
            "Observe Abyss-Anchor, The Sunken Crown",
            "Pass Nerissa's Breakthrough Trial III",
        ],
        requirements=["quest:qst_act3_calamity_diver==completed"],
        related_characters=["char_nerissa-of-the-atoll"],
        related_locations=["ent_1b4c919cc852"],
        completion_conditions=["flag:abyss_anchor_witnessed==true", "flag:trial3_nerissa_passed==true"],
        consequences=["Unlocks Thalassite & Pelagium ocean metallurgy"],
        rewards={"xp": 1000, "materials": {"Thalassite": 4, "Pelagium": 2}},
        related_achievements=["ach_act3_invisible_hammer"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act3_anomaly_eclipse",
        title="Song of Two Opposites (Anomaly Forging)",
        quest_type="character",
        chapter_id=ch32,
        narrative_context="Ascend Aethel-Spire to learn Dual-Polarity Anomaly Forging (Magmaite x Froststeel) from Lyraen and confront the truth behind her Aethel-Weave charter.",
        objectives=[
            "Master Resonance Signet Harmony with Lyraen",
            "Respond to Lyraen's secret Aethel-Weave dome plan",
        ],
        requirements=["quest:qst_act3_abyss_anchor_discovery==completed"],
        related_characters=["char_lyraen-of-the-spire", "char_nerissa-of-the-atoll"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:anomaly_forging_learned==true", "flag:lyraen_secret_response!=none"],
        consequences=["Unlocks Anomaly Forging & brings Lyraen to the Border Summit"],
        rewards={"xp": 1100, "blueprint": "Eclipse Twin-Sabers & Resonance Signet Harmony"},
        related_achievements=["ach_act3_dual_polarity"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act3_ego_rebellion_climax",
        title="Breakthrough Trial IV: Quelling the Ego Rebellion",
        quest_type="main",
        chapter_id=ch33,
        narrative_context="Stop Archon Morr's Condensed Soul-Shard weapon at the Five-Faction Border Summit, end the Metal Cold War, and earn Grandmaster Rank.",
        objectives=[
            "Survive the Syndicate ambush at Val-Karos Border Hall",
            "Resolve the Ego Rebellion crisis",
            "Receive joint Trial IV Grandmaster endorsement & Vaelen's call",
        ],
        requirements=["quest:qst_act3_anomaly_eclipse==completed"],
        related_characters=[
            "char_borin-anvil-heart-kael",
            "char_magnar-iron-lung",
            "char_lyraen-of-the-spire",
            "char_kaelen-lantern-vex",
            "char_vaelen-the-fractured-null",
        ],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:cold_war_broken==true", "flag:grandmaster_trial4_passed==true"],
        consequences=["Ends the Metal Cold War & opens Act IV: Astral Citadel"],
        rewards={"xp": 1500, "title": "Grandmaster Smith", "unlock": "Act IV: Astral Citadel"},
        related_achievements=["ach_act3_lantern_redeemed", "ach_act3_grandmaster_peacemaker"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act3_taboo_whisper",
        title="Shattering The Flesh Edict",
        quest_type="hidden",
        chapter_id=ch33,
        narrative_context="Hidden taboo path triggered only if you siphon the Condensed Soul-Shard during the Ego Rebellion instead of purifying or destroying it.",
        objectives=[
            "Channel the Condensed Soul-Shard directly into your smithing resonance",
            "Subjugate the cursed blade through forbidden Calamity Vessel mastery",
        ],
        requirements=["quest:qst_act3_anomaly_eclipse==completed"],
        related_characters=["char_syndicate_archon_morr"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:flesh_edict_broken==true"],
        consequences=["Marks your save for Ending IV: The Ashen Crown in Act V"],
        rewards={"xp": 1200, "keystone_omen": "Calamity Vessel"},
        related_achievements=["ach_act3_flesh_edict_breaker"],
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 5. Agent H (Achievement Designer) — 5 Act III Achievements + Chain
    # ------------------------------------------------------------------
    ae = AchievementEngine(db)

    ae.upsert_achievement(
        achievement_id="ach_act3_invisible_hammer",
        name="Ten Thousand Tons of Ocean",
        description="Survive The Abyssal Forge-Trench, witness Abyss-Anchor, and pass Nerissa's Breakthrough Trial III.",
        achievement_type="exploration",
        unlock_conditions=["flag:abyss_anchor_witnessed==true", "flag:trial3_nerissa_passed==true"],
        rarity="rare",
        rewards={"renown": 110},
        related_chapter_id=ch31,
        related_quest_id="qst_act3_abyss_anchor_discovery",
        related_character_id="char_nerissa-of-the-atoll",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act3_dual_polarity",
        name="Harmony of Fire & Frost",
        description="Master Dual-Polarity Anomaly Forging under Lyraen of the Spire and confront her Aethel-Weave secret.",
        achievement_type="character",
        unlock_conditions=["flag:anomaly_forging_learned==true", "flag:lyraen_secret_response!=none"],
        rarity="rare",
        rewards={"renown": 120},
        related_chapter_id=ch32,
        related_quest_id="qst_act3_anomaly_eclipse",
        related_character_id="char_lyraen-of-the-spire",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act3_lantern_redeemed",
        name="A Clean Ledger in the Fire",
        description="Trust Kaelen 'Lantern' Vex's Purifier schematic during the Ego Rebellion and break the Metal Cold War together.",
        achievement_type="relationship",
        unlock_conditions=["flag:act3_ego_resolution==purified_relay", "flag:cold_war_broken==true"],
        rarity="epic",
        rewards={"title": "Keeper of the Clean Ledger", "renown": 180},
        related_chapter_id=ch33,
        related_quest_id="qst_act3_ego_rebellion_climax",
        related_character_id="char_kaelen-lantern-vex",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act3_flesh_edict_breaker",
        name="First Step Toward the Ashen Crown",
        description="Violate The Flesh Edict by siphoning Archon Morr's Condensed Soul-Shard into your own craft.",
        achievement_type="hidden",
        unlock_conditions=["flag:flesh_edict_broken==true"],
        rarity="epic",
        rewards={"title": "Calamity Vessel", "ending_flag": "Ashen Crown Path"},
        related_chapter_id=ch33,
        related_quest_id="qst_act3_taboo_whisper",
        is_hidden=True,
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act3_grandmaster_peacemaker",
        name="Grandmaster of Five Realms (Act III Chain)",
        description="Pass Trials III and IV, break the Metal Cold War without violating The Flesh Edict, and answer Vaelen's call to Astral Citadel.",
        achievement_type="completionist",
        chain_parent_id="ach_act2_master_artisan_ascended",
        unlock_conditions=[
            "achievement:ach_act3_invisible_hammer",
            "achievement:ach_act3_dual_polarity",
            "flag:flesh_edict_broken==false",
            "flag:grandmaster_trial4_passed==true",
            "flag:vaelen_summons_received==true",
        ],
        rarity="mythic",
        rewards={"title": "Grandmaster Peacemaker", "renown": 400},
        related_chapter_id=ch33,
        related_quest_id="qst_act3_ego_rebellion_climax",
        related_character_id="char_vaelen-the-fractured-null",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 6. Verify Continuous Act I -> Act II -> Act III Playthrough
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

    st = rt.new_playthrough()
    # Act I
    rt.enter_scene("scn_01_00_fracture_toll", st)
    rt.choose("chc_origin_aethel", st)
    rt.enter_scene("scn_01_02_drawing_desk", st)
    rt.choose("chc_desk_study_careful", st)
    rt.choose("chc_kaelen_refuse_honest", st)
    rt.enter_scene("scn_01_06_thunder_crisis", st)
    rt.enter_scene("scn_01_07_quench_fracture", st)
    rt.choose("chc_trial_kintsugi", st)
    rt.choose("chc_inspect_void_shard", st)
    # Act II
    rt.enter_scene("scn_02_01_embargo_squeeze", st)
    rt.choose("chc_act2_accept_courier_trust", st)
    rt.enter_scene("scn_02_03_unit00_workshop", st)
    rt.enter_scene("scn_02_04_void_analysis_kitbash", st)
    rt.choose("chc_act2_proto_glaive", st)
    rt.choose("chc_act2_mediate_borin", st)
    rt.enter_scene("scn_02_07_trial2_and_nerissa", st)
    # Act III
    rt.enter_scene("scn_03_01_leviathan_atoll", st)
    rt.choose("chc_act3_suit_iridium_carapace", st)
    rt.enter_scene("scn_03_03_aethel_spire_audience", st)
    rt.enter_scene("scn_03_04_lyraen_secret_archive", st)
    rt.choose("chc_act3_lyraen_confront", st)
    rt.enter_scene("scn_03_06_kaelen_redemption", st)
    rt.choose("chc_act3_forge_purifier_relay", st)

    finish_eligible_quests(st)
    ach_res = ae.evaluate_achievements(st)
    unlocked_endings = [e["ending_id"] for e in rt.evaluate_endings(st) if e["unlocked"]]

    # ------------------------------------------------------------------
    # 7. Agent I (Continuity Editor) — Full Act I-III Audit
    # ------------------------------------------------------------------
    validator = ContinuityValidator(db)
    val_report = validator.validate_project(subject_type="story_arc", subject_id=arc3_id)

    # ------------------------------------------------------------------
    # 8. Export Engine — Unified Act I-III Bundles
    # ------------------------------------------------------------------
    exporter = ExportManager(cfg, db)
    json_export = exporter.export("json", base_name="khor_vael_act1_to_act3_draft")
    md_export = exporter.export("markdown", base_name="khor_vael_act1_to_act3_draft")
    rpy_export = exporter.export("renpy", base_name="khor_vael_act1_to_act3_draft")

    # ------------------------------------------------------------------
    # 9. Approval Center — Stage Act III Synthesis Proposal (PENDING_REVIEW)
    # ------------------------------------------------------------------
    am = ApprovalManager(cfg, db)
    existing_pending = {p["title"] for p in am.list_proposals(status="PENDING_REVIEW")}
    staged_proposals = []

    p_act3_title = "File Compiled Act I–III VN Blueprint & Act III Ego Rebellion Script into Wiki Syntheses"
    if p_act3_title not in existing_pending:
        act3_wrapped = (
            "---\n"
            'title: "Act III - Echoes of the Trench & Song of the Spire (VN Script & Route Blueprint)"\n'
            'type: "synthesis"\n'
            'category: "LLM Wiki"\n'
            'status: "Seed"\n'
            'created: "2026-12-16"\n'
            'updated: "2026-12-16"\n'
            "sources:\n"
            '  - "12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Nerissa of the Atoll.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Lyraen of the Spire.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Vaelen The Fractured Null.md"\n'
            "source_count: 4\n"
            "tags:\n"
            "  - llm-wiki\n"
            "  - visual-novel\n"
            "  - act-3\n"
            "  - khor-vael\n"
            "---\n\n"
            + md_export.read_text(encoding="utf-8")
        )
        p_act3 = am.create_proposal(
            title=p_act3_title,
            proposal_type="vault_create",
            author_agent="GAME_DIRECTOR",
            target_kind="vault_note",
            target_path="wiki/syntheses/Act III - Echoes of the Trench & Song of the Spire (VN Script & Route Blueprint).md",
            proposed_content=act3_wrapped,
            run_validation=True,
        )
        staged_proposals.append(p_act3["proposal_id"])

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
        "continuous_act1_to_act3_playthrough": {
            "visited_scenes_count": len(st.visited_scenes),
            "active_route": st.active_route_id,
            "relationships": st.relationships,
            "completed_quests_count": len(st.completed_quests),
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
