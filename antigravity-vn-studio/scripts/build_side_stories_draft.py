"""Build 5 Character Bond & Secret Side-Story Arcs for Khor-Vael inside ANTIGRAVITY VN STUDIO:
1. Side Arc A — Borin Anvil-Heart Kael: 'The Unfinished Ledger of the Vanished Smith'
2. Side Arc B — Unit-00 The Clockwork Heretic: 'Memory Cell #00 (The Day Cataclysm Burned)'
3. Side Arc C — Nerissa of the Atoll: 'Beyond The Uncharted Shroud'
4. Side Arc D — Lyraen of the Spire: 'The Silent Violin of Aethel-Spire'
5. Side Arc E — Kaelen 'Lantern' Vex: 'The Last Brass Coin of the Shadow Caravan'

Strictly obeys Studio governance:
- All AI-authored content is classified DRAFT / PROPOSED.
- Zero direct writes to the Obsidian Vault (d:/Blacksmith-Engine-Wiki).
- Exports the complete 10-Arc Master Campaign Bundle (JSON, Markdown, Ren'Py) and syncs
  machine-readable vn_campaign.json into forge-simulator/public/data/ for live in-game playback.
"""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(STUDIO_ROOT))

from vn_studio.achievements.engine import AchievementEngine
from vn_studio.agents.orchestrator import AgentOrchestrator
from vn_studio.approval.manager import ApprovalManager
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

    # 1. Agent A (Game Director) — Side Stories Orchestration Run
    orchestrator = AgentOrchestrator(cfg, db)
    orch_result = orchestrator.run_studio_brief_pipeline(
        "Khor-Vael Character Bond Side Stories Pack: "
        "Borin's Vanished Partner Ledger, Unit-00's Pre-Mechanical Memory Cell, "
        "Nerissa's Uncharted Shroud Expedition, Lyraen's Resonance Violin Shatterstring, "
        "and Kaelen 'Lantern' Vex's Final Brass Coin Redemption.",
        focus_keyword="Kintsugi",
    )

    se = StoryEngine(db)
    qe = QuestEngine(db)
    ae = AchievementEngine(db)

    # Declare Side-Story Bond Flags
    side_flags = [
        ("bond_borin_completed", "boolean", False, "Completed Borin Anvil-Heart Kael's Character Bond Side Story."),
        ("bond_borin_choice", "string", "none", "Borin bond resolution: keep_anvil_scar | inscribe_master_name."),
        ("bond_unit00_completed", "boolean", False, "Completed Unit-00's Memory Cell #00 Side Story."),
        ("bond_unit00_choice", "string", "none", "Unit-00 bond resolution: keep_human_memory | archive_in_steel."),
        ("bond_nerissa_completed", "boolean", False, "Completed Nerissa of the Atoll's Uncharted Shroud Side Story."),
        ("bond_nerissa_choice", "string", "none", "Nerissa bond resolution: chart_shroud_beacon | seal_pelagium_vault."),
        ("bond_lyraen_completed", "boolean", False, "Completed Lyraen of the Spire's Resonance Violin Side Story."),
        ("bond_lyraen_choice", "string", "none", "Lyraen bond resolution: duet_iron_and_rune | preserve_pure_tone."),
        ("bond_kaelen_completed", "boolean", False, "Completed Kaelen 'Lantern' Vex's Last Brass Coin Side Story."),
        ("bond_kaelen_choice", "string", "none", "Kaelen bond resolution: legitimate_guild_broker | shadow_informant."),
    ]
    for fk, ftype, fdef, fdesc in side_flags:
        se.register_flag(
            flag_key=fk,
            flag_type=ftype,
            default_value=fdef,
            description=fdesc,
            scope="global",
            classification=KnowledgeStatus.DRAFT,
        )

    side_specs = [
        {
            "arc_id": "arc_side_borin_legacy",
            "arc_title": "Side Story: Borin's Unfinished Ledger (Kintsugi Bond)",
            "seq": 6,
            "ch_id": "ch_side_borin",
            "ch_code": "SIDE-B",
            "ch_title": "The Vanished Smith's Final Page",
            "timeline": "Era V — Optional Bond Story (After Act I)",
            "char_id": "char_borin-anvil-heart-kael",
            "bg": "forge-simulator/public/assets/videos/House.mp4",
            "music": "Morning_at_the_Hearth",
            "s1": "scn_side_borin_01_ledger",
            "s1_title": "Embers Under the Hearthstone",
            "s1_narration": (
                "Late at night inside your Ironhearth smithy, Borin lifts a loose hearthstone beneath the "
                "Cracked Heirloom Anvil—uncovering a soot-stained copper ledger written by your vanished master "
                "on the eve of their last expedition with Vaelen."
            ),
            "s1_line": "I kept this hidden because I feared the weight would crush a Level-1 apprentice. Your old master wrote one unfinished sentence before leaving: 'Do not mourn a broken blade; ask what it protected.' How should we honor their name?",
            "c1_id": "chc_side_borin_scar",
            "c1_text": "Leave the Cracked Heirloom Anvil's golden fracture untouched as a living monument to them.",
            "c1_flag": {"bond_borin_completed": True, "bond_borin_choice": "keep_anvil_scar"},
            "c1_rel": {"char_borin-anvil-heart-kael": 20},
            "c2_id": "chc_side_borin_inscribe",
            "c2_text": "Inscribe both your old master's name and Borin's guild mark along the anvil's iron skirt.",
            "c2_flag": {"bond_borin_completed": True, "bond_borin_choice": "inscribe_master_name"},
            "c2_rel": {"char_borin-anvil-heart-kael": 15, "char_vaelen-the-fractured-null": 10},
            "s2": "scn_side_borin_02_oath",
            "s2_title": "Three Strikes in Silence",
            "s2_narration": "Together in the quiet frost, you and Borin close your eyes and deliver three resonant blows in perfect unison—binding the border smithy's lineage forever.",
            "s2_line": "Listen to that ring. No king, no embargo, and no fracture in the sky can drown out honest iron.",
            "q_id": "qst_side_borin_ledger",
            "q_title": "Bond Quest: The Vanished Smith's Final Page",
            "q_req": ["quest:qst_act1_kintsugi_trial==completed"],
            "q_done": ["flag:bond_borin_completed==true"],
            "a_id": "ach_bond_borin_legacy",
            "a_name": "Lineage of the Golden Seam",
            "a_desc": "Uncover the vanished smith's hidden ledger and complete Borin Anvil-Heart Kael's Bond Story.",
            "a_cond": ["flag:bond_borin_completed==true"],
        },
        {
            "arc_id": "arc_side_unit00_memory",
            "arc_title": "Side Story: Unit-00's Memory Cell #00 (Clockwork Bond)",
            "seq": 7,
            "ch_id": "ch_side_unit00",
            "ch_code": "SIDE-U",
            "ch_title": "The Day Cataclysm Burned",
            "timeline": "Era V — Optional Bond Story (After Act II)",
            "char_id": "char_unit-00-the-clockwork-heretic",
            "bg": "forge-simulator/public/assets/videos/Forge.mp4",
            "music": "Anvil_at_Twilight",
            "s1": "scn_side_unit00_01_cylinder",
            "s1_title": "The Unencrypted Brass Cylinder",
            "s1_narration": (
                "Inside Cinder-Rim Outpost, Unit-00 opens an Iridium vault holding a single warped brass audio "
                "cylinder—recorded fifteen years ago in a human voice coughing through sulfur smoke alongside "
                "a younger Magnar Iron-Lung."
            ),
            "s1_line": "Acoustic integrity: 61%. This recording preserves the final three minutes before I replaced my lungs with bellows. Keeping human nostalgia adds 4.2% hesitation to my torque calculations. Advise, Master Artisan.",
            "c1_id": "chc_side_unit00_keep_voice",
            "c1_text": "Keep the human recording active inside your core—efficiency without memory isn't survival, it's erasure.",
            "c1_flag": {"bond_unit00_completed": True, "bond_unit00_choice": "keep_human_memory"},
            "c1_rel": {"char_unit-00-the-clockwork-heretic": 20, "char_magnar-iron-lung": 10},
            "c2_id": "chc_side_unit00_archive_steel",
            "c2_text": "Seal the recording inside a Titanium-Gold reliquary for Magnar—let your new Construct self move forward unburdened.",
            "c2_flag": {"bond_unit00_completed": True, "bond_unit00_choice": "archive_in_steel"},
            "c2_rel": {"char_unit-00-the-clockwork-heretic": 18},
            "s2": "scn_side_unit00_02_calibration",
            "s2_title": "Heartrate in Milliseconds",
            "s2_narration": "Unit-00's optical lenses soften by two degrees as his chest turbine settles into the exact cadence of a steady human heartbeat.",
            "s2_line": "Recalibration complete. Heartbeat cadence locked at 72 beats per minute. Thank you for reminding a heretic why he built these gears.",
            "q_id": "qst_side_unit00_memory",
            "q_title": "Bond Quest: Memory Cell #00",
            "q_req": ["quest:qst_act2_flesh_edict_standoff==completed"],
            "q_done": ["flag:bond_unit00_completed==true"],
            "a_id": "ach_bond_unit00_memory",
            "a_name": "72 Beats Per Minute",
            "a_desc": "Help Unit-00 face his final human recording from Cataclysm Crater.",
            "a_cond": ["flag:bond_unit00_completed==true"],
        },
        {
            "arc_id": "arc_side_nerissa_shroud",
            "arc_title": "Side Story: Nerissa & The Uncharted Shroud (Maritime Bond)",
            "seq": 8,
            "ch_id": "ch_side_nerissa",
            "ch_code": "SIDE-N",
            "ch_title": "Lanterns Over The Mirror Sea",
            "timeline": "Era V — Optional Bond Story (After Act III CH-3.1)",
            "char_id": "char_nerissa-of-the-atoll",
            "bg": "forge-simulator/public/assets/videos/Mine.mp4",
            "music": "Anvil_at_Twilight",
            "s1": "scn_side_nerissa_01_shroud",
            "s1_title": "Edge of the Corrosive Mist",
            "s1_narration": (
                "At midnight, Nerissa steers an Ironwood-Iridium skiff to the razor edge of The Uncharted Shroud "
                "where the Mirror Sea reflects inverted constellations. A sealed Pelagium beacon pulses softly "
                "beneath the keel."
            ),
            "s1_line": "My crew believes the Shroud only brings rot. Yet inside that mist sleeps pure Pelagium and echoes of the oldest world. Should we anchor a permanent beacon for future voyages, or seal the trench chart until the sky heals?",
            "c1_id": "chc_side_nerissa_beacon",
            "c1_text": "Anchor a Pelagium-Iridium star-beacon so Pelagians and land-sailors can chart the Mirror Sea together.",
            "c1_flag": {"bond_nerissa_completed": True, "bond_nerissa_choice": "chart_shroud_beacon"},
            "c1_rel": {"char_nerissa-of-the-atoll": 20},
            "c2_id": "chc_side_nerissa_vault",
            "c2_text": "Seal the deep-shroud chart inside Atoll vaults until the Primordial Leviathans return to slumber.",
            "c2_flag": {"bond_nerissa_completed": True, "bond_nerissa_choice": "seal_pelagium_vault"},
            "c2_rel": {"char_nerissa-of-the-atoll": 15, "char_vaelen-the-fractured-null": 8},
            "s2": "scn_side_nerissa_02_tide",
            "s2_title": "Salt & Starlight",
            "s2_narration": "Bioluminescent waves ripple outward from the hull as Nerissa hands you a carved Abyssal Leviathan-Scale talisman.",
            "s2_line": "You listen to the tide almost as well as you listen to hot iron, friend. Wherever your forge travels, the Atoll's harbors stay open to you.",
            "q_id": "qst_side_nerissa_shroud",
            "q_title": "Bond Quest: Lanterns Over The Mirror Sea",
            "q_req": ["quest:qst_act3_abyss_anchor_discovery==completed"],
            "q_done": ["flag:bond_nerissa_completed==true"],
            "a_id": "ach_bond_nerissa_shroud",
            "a_name": "Navigator of The Mirror Sea",
            "a_desc": "Voyage to the rim of The Uncharted Shroud and complete Nerissa of the Atoll's Bond Story.",
            "a_cond": ["flag:bond_nerissa_completed==true"],
        },
        {
            "arc_id": "arc_side_lyraen_chord",
            "arc_title": "Side Story: Lyraen's Resonance Violin (Spire Bond)",
            "seq": 9,
            "ch_id": "ch_side_lyraen",
            "ch_code": "SIDE-L",
            "ch_title": "The Shatterstring Duet",
            "timeline": "Era V — Optional Bond Story (After Act III CH-3.2)",
            "char_id": "char_lyraen-of-the-spire",
            "bg": "forge-simulator/public/assets/videos/House.mp4",
            "music": "Morning_at_the_Hearth",
            "s1": "scn_side_lyraen_01_violin",
            "s1_title": "Cracked Mythril Strings",
            "s1_narration": (
                "Inside Aethel-Spire's moonlit conservatory, Lyraen unlatches a silk case holding her earliest "
                "creation—Resonance Violin Shatterstring—whose bridge cracked two centuries ago when the first "
                "starfall shook the Leyline Hollows."
            ),
            "s1_line": "Two hundred years I refused to repair this instrument because no pure Mythril bridge could survive its top octave. Now that I have seen what mortal iron and gold can endure... help me retune it.",
            "c1_id": "chc_side_lyraen_duet",
            "c1_text": "Forge a hybrid Mythril-Ironwood bridge laced with Fulgurite-Gold so mortal weight anchors celestial pitch.",
            "c1_flag": {"bond_lyraen_completed": True, "bond_lyraen_choice": "duet_iron_and_rune"},
            "c1_rel": {"char_lyraen-of-the-spire": 20, "char_borin-anvil-heart-kael": 5},
            "c2_id": "chc_side_lyraen_pure",
            "c2_text": "Restring Shatterstring with pure Starlight Steel harmonics calibrated strictly to Conclave acoustics.",
            "c2_flag": {"bond_lyraen_completed": True, "bond_lyraen_choice": "preserve_pure_tone"},
            "c2_rel": {"char_lyraen-of-the-spire": 16},
            "s2": "scn_side_lyraen_02_chord",
            "s2_title": "First Note Without Fear",
            "s2_narration": "Lyraen draws the bow across the repaired strings—and for the first time in two centuries, a warm golden chord rings down from the Spire into the valley below.",
            "s2_line": "Listen... not a single glass pane shattered. Perhaps Aethel-Spire was never meant to sing only to itself.",
            "q_id": "qst_side_lyraen_violin",
            "q_title": "Bond Quest: Retuning Shatterstring",
            "q_req": ["quest:qst_act3_anomaly_eclipse==completed"],
            "q_done": ["flag:bond_lyraen_completed==true"],
            "a_id": "ach_bond_lyraen_chord",
            "a_name": "Unbroken Octave of the Spire",
            "a_desc": "Help Lyraen of the Spire repair Resonance Violin Shatterstring.",
            "a_cond": ["flag:bond_lyraen_completed==true"],
        },
        {
            "arc_id": "arc_side_kaelen_redemption",
            "arc_title": "Side Story: Kaelen's Last Brass Coin (Shadow Bond)",
            "seq": 10,
            "ch_id": "ch_side_kaelen",
            "ch_code": "SIDE-K",
            "ch_title": "Settling the Midnight Ledger",
            "timeline": "Era V — Optional Bond Story (After Act III CH-3.3)",
            "char_id": "char_kaelen-lantern-vex",
            "bg": "forge-simulator/public/assets/videos/Merchant.mp4",
            "music": "Morning_at_the_Hearth",
            "s1": "scn_side_kaelen_01_coin",
            "s1_title": "The Broken Goggles",
            "s1_narration": (
                "Beneath a quiet lantern outside Ironhearth Gate, Kaelen 'Lantern' Vex flips his very last "
                "unmarked Syndicate brass coin. With Archon Morr dismantled after the Summit crisis, Kaelen's "
                "old roads are ash."
            ),
            "s1_line": "No Syndicate left to hide behind, and half the border still knows my face. You've got Borin's ear and the continent's gratitude now, Grandmaster. Tell me honestly—what's a smuggler good for when the daylight wins?",
            "c1_id": "chc_side_kaelen_guild",
            "c1_text": "Sponsor Kaelen as an official Ironbound Trade Assay Master—nobody spots counterfeit ore faster than he does.",
            "c1_flag": {"bond_kaelen_completed": True, "bond_kaelen_choice": "legitimate_guild_broker"},
            "c1_rel": {"char_kaelen-lantern-vex": 20, "char_borin-anvil-heart-kael": 8},
            "c2_id": "chc_side_kaelen_informant",
            "c2_text": "Keep Kaelen working the quiet border roads as an independent early-warning scout for Void smuggling.",
            "c2_flag": {"bond_kaelen_completed": True, "bond_kaelen_choice": "shadow_informant"},
            "c2_rel": {"char_kaelen-lantern-vex": 18},
            "s2": "scn_side_kaelen_02_lantern",
            "s2_title": "A New Wick in the Lantern",
            "s2_narration": "Kaelen drops the last Syndicate brass coin straight into your quench barrel, grinning crookedly as he lifts his repaired brass lantern.",
            "s2_line": "Fair deal, Grandmaster. For once in my life, I think I actually like the margin on this ledger.",
            "q_id": "qst_side_kaelen_ledger",
            "q_title": "Bond Quest: The Last Brass Coin",
            "q_req": ["quest:qst_act3_ego_rebellion_climax==completed"],
            "q_done": ["flag:bond_kaelen_completed==true"],
            "a_id": "ach_bond_kaelen_coin",
            "a_name": "Balanced Books at Dawn",
            "a_desc": "Help Kaelen 'Lantern' Vex choose his new life after the fall of Archon Morr.",
            "a_cond": ["flag:bond_kaelen_completed==true"],
        },
    ]

    for sp in side_specs:
        se.create_arc(
            arc_id=sp["arc_id"],
            title=sp["arc_title"],
            arc_kind="character_route",
            sequence_order=sp["seq"],
            premise=sp["s1_narration"],
            central_conflict=f"Deep character bond & personal turning point for {sp['char_id']}.",
            classification=KnowledgeStatus.DRAFT,
            source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
        )
        se.create_chapter(
            chapter_id=sp["ch_id"],
            arc_id=sp["arc_id"],
            chapter_code=sp["ch_code"],
            title=sp["ch_title"],
            chapter_order=1,
            summary=sp["s1_narration"],
            timeline_marker=sp["timeline"],
            classification=KnowledgeStatus.DRAFT,
        )
        with db.transaction() as conn:
            for sid in (sp["s1"], sp["s2"]):
                conn.execute("DELETE FROM dialogues WHERE scene_id = ?", (sid,))
                conn.execute("DELETE FROM choices WHERE scene_id = ?", (sid,))

        se.create_scene(
            scene_id=sp["s1"],
            chapter_id=sp["ch_id"],
            scene_order=1,
            title=sp["s1_title"],
            scene_kind="optional",
            background_ref=sp["bg"],
            sprites=[{"character_id": sp["char_id"], "position": "left", "expression": "neutral"}],
            expressions={sp["char_id"]: "neutral"},
            music_ref=sp["music"],
            narration=sp["s1_narration"],
            classification=KnowledgeStatus.DRAFT,
        )
        se.add_dialogue(
            scene_id=sp["s1"],
            line_order=1,
            speaker_type="character",
            character_id=sp["char_id"],
            expression="neutral",
            text=sp["s1_line"],
        )
        se.add_choice(
            scene_id=sp["s1"],
            choice_order=1,
            choice_id=sp["c1_id"],
            prompt_text=sp["c1_text"],
            flags_delta=sp["c1_flag"],
            relationship_deltas=sp["c1_rel"],
            consequences=[f"Completes {sp['ch_title']} (Path A)"],
            next_scene_id=sp["s2"],
        )
        se.add_choice(
            scene_id=sp["s1"],
            choice_order=2,
            choice_id=sp["c2_id"],
            prompt_text=sp["c2_text"],
            flags_delta=sp["c2_flag"],
            relationship_deltas=sp["c2_rel"],
            consequences=[f"Completes {sp['ch_title']} (Path B)"],
            next_scene_id=sp["s2"],
        )

        se.create_scene(
            scene_id=sp["s2"],
            chapter_id=sp["ch_id"],
            scene_order=2,
            title=sp["s2_title"],
            scene_kind="optional",
            background_ref=sp["bg"],
            sprites=[{"character_id": sp["char_id"], "position": "left", "expression": "warm"}],
            expressions={sp["char_id"]: "warm"},
            music_ref=sp["music"],
            narration=sp["s2_narration"],
            classification=KnowledgeStatus.DRAFT,
        )
        se.add_dialogue(
            scene_id=sp["s2"],
            line_order=1,
            speaker_type="character",
            character_id=sp["char_id"],
            expression="warm",
            text=sp["s2_line"],
        )

        qe.upsert_quest(
            quest_id=sp["q_id"],
            title=sp["q_title"],
            quest_type="character",
            chapter_id=sp["ch_id"],
            narrative_context=sp["s1_narration"],
            objectives=[f"Speak with {sp['char_id']}", f"Resolve {sp['ch_title']}"],
            requirements=sp["q_req"],
            related_characters=[sp["char_id"]],
            related_locations=["ent_84be778d54eb"],
            completion_conditions=sp["q_done"],
            consequences=[f"Maximizes bond standing with {sp['char_id']}"],
            rewards={"xp": 600, "bond_max": sp["char_id"]},
            related_achievements=[sp["a_id"], "ach_bonds_all_five_masters"],
            classification=KnowledgeStatus.DRAFT,
        )
        ae.upsert_achievement(
            achievement_id=sp["a_id"],
            name=sp["a_name"],
            description=sp["a_desc"],
            achievement_type="relationship",
            unlock_conditions=sp["a_cond"],
            rarity="rare",
            rewards={"renown": 100},
            related_chapter_id=sp["ch_id"],
            related_quest_id=sp["q_id"],
            related_character_id=sp["char_id"],
            classification=KnowledgeStatus.DRAFT,
        )

    # Master Completionist Achievement for completing all 5 Character Bond Side Stories!
    ae.upsert_achievement(
        achievement_id="ach_bonds_all_five_masters",
        name="Heart of the Five Hearths (All Bonds Complete)",
        description="Complete every Character Bond Side Story across Borin, Unit-00, Nerissa, Lyraen, and Kaelen.",
        achievement_type="completionist",
        unlock_conditions=[
            "achievement:ach_bond_borin_legacy",
            "achievement:ach_bond_unit00_memory",
            "achievement:ach_bond_nerissa_shroud",
            "achievement:ach_bond_lyraen_chord",
            "achievement:ach_bond_kaelen_coin",
        ],
        rarity="mythic",
        rewards={"title": "Keeper of Five Hearths", "renown": 500},
        classification=KnowledgeStatus.DRAFT,
    )

    # 2. Verify all 5 Side Stories via VNRuntime
    rt = VNRuntime(db)
    st = rt.new_playthrough()
    for sp in side_specs:
        rt.enter_scene(sp["s1"], st)
        rt.choose(sp["c1_id"], st)
    ach_res = ae.evaluate_achievements(st)

    # 3. Full 10-Arc Continuity Audit
    validator = ContinuityValidator(db)
    val_report = validator.validate_project(subject_type="project", subject_id="khor_vael_master_10_arcs")

    # 4. Export Master Complete Campaign (5 Main Acts + 5 Side-Story Bond Arcs)
    exporter = ExportManager(cfg, db)
    json_export = exporter.export("json", base_name="khor_vael_master_complete")
    md_export = exporter.export("markdown", base_name="khor_vael_master_complete")
    rpy_export = exporter.export("renpy", base_name="khor_vael_master_complete")

    # 5. Copy Studio Master Export JSON directly into forge-simulator/public/data/vn_campaign.json
    sim_target = Path("d:/Blacksmith-Engine-Wiki/forge-simulator/public/data/vn_campaign.json")
    sim_target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(json_export, sim_target)

    # 6. Stage 1 Side-Stories Synthesis Proposal in Approval Center (PENDING_REVIEW)
    am = ApprovalManager(cfg, db)
    existing_pending = {p["title"] for p in am.list_proposals(status="PENDING_REVIEW")}
    p_side_title = "File 5 Character Bond Side-Story Arcs & Master 10-Arc Campaign Export into Wiki Syntheses"
    staged = []
    if p_side_title not in existing_pending:
        wrapped = (
            "---\n"
            'title: "Khor-Vael Character Bond Side Stories (5 Master Mini-Arcs)"\n'
            'type: "synthesis"\n'
            'category: "LLM Wiki"\n'
            'status: "Seed"\n'
            'created: "2026-12-16"\n'
            'updated: "2026-12-16"\n'
            "sources:\n"
            '  - "12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md"\n'
            "source_count: 1\n"
            "tags:\n"
            "  - llm-wiki\n"
            "  - visual-novel\n"
            "  - side-stories\n"
            "  - khor-vael\n"
            "---\n\n"
            + md_export.read_text(encoding="utf-8")
        )
        p_side = am.create_proposal(
            title=p_side_title,
            proposal_type="vault_create",
            author_agent="CHARACTER_DESIGNER",
            target_kind="vault_note",
            target_path="wiki/syntheses/Khor-Vael Character Bond Side Stories (5 Master Mini-Arcs).md",
            proposed_content=wrapped,
            run_validation=True,
        )
        staged.append(p_side["proposal_id"])

    print(
        json.dumps(
            {
                "orchestration_run_id": orch_result.run_id,
                "validation": {
                    "report_id": val_report.report_id,
                    "passed": val_report.passed,
                    "errors": val_report.error_count,
                    "warnings": val_report.warning_count,
                    "infos": val_report.info_count,
                },
                "side_stories_all_5_unlocked_mythic_bond": "ach_bonds_all_five_masters" in st.unlocked_achievements,
                "side_stories_unlocked_count": ach_res["total_unlocked"],
                "exports": {
                    "json": str(json_export),
                    "markdown": str(md_export),
                    "renpy": str(rpy_export),
                    "forge_simulator_bridge": str(sim_target),
                },
                "proposals_staged_pending_review": staged,
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
