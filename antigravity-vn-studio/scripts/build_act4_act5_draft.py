"""Build the complete, canon-grounded, playable DRAFT of Act IV & Act V:
- Act IV: The Fractured Sky & The Grand Relay of Five Forges (Vaelen, Magnar-Unit-00 reconciliation, Trial V)
- Act V: The Akashic Anvil & Throne of the First Spark (Valkor, 1-of-1 Cosmic Forging, all 4 Canonical Endings)

Seamlessly chains directly from Act III (scn_03_07_cold_war_thaw_and_vaelen -> scn_04_01_astral_citadel_truth),
completing the entire 5-Act 'Chronicle of the Fractured Spark' strictly under Studio governance:
- All AI-authored content is classified DRAFT / PROPOSED.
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
    # 1. Agent A (Game Director) — Run 9-Agent Orchestration for Acts IV-V
    # ------------------------------------------------------------------
    orchestrator = AgentOrchestrator(cfg, db)
    orch_result = orchestrator.run_studio_brief_pipeline(
        "Chronicle of the Fractured Spark — Act IV & Act V Finale: "
        "Astral Citadel Truth (Vaelen The Fractured Null), The Grand Relay of Five Forges "
        "(Magnar-Unit-00 Reconciliation, Nerissa, Lyraen, Borin), Breakthrough Trial V (Forge-Ascendant), "
        "and The Akashic Anvil Final 1-of-1 Cosmic Forging before Valkor, The First Smith "
        "with all 4 Canonical Endings (The Golden Seam, The Unbroken Law, The Singing Horizon, The Ashen Crown)",
        focus_keyword="Valkor",
    )

    # ------------------------------------------------------------------
    # 2. Agent C / E / F — Act IV & Act V Arcs, Chapters, Scenes, Flags & Endings
    # ------------------------------------------------------------------
    se = StoryEngine(db)

    arc4_id = se.create_arc(
        arc_id="arc_khorvael_act4",
        title="Act IV: The Fractured Sky & Pariah of the Stars (Langit yang Retak)",
        arc_kind="main",
        sequence_order=4,
        premise=(
            "The Great Dimensional Fracture rips open above Khor-Vael's northern horizon. Inside Astral Citadel, "
            "Vaelen The Fractured Null (Lvl 98) reveals the true sacrifice of the protagonist's vanished master—and "
            "calls upon you to lead the Grand Relay of Five Forges, uniting Magnar, Unit-00, Nerissa, Lyraen, and "
            "Borin to construct a Tier-5 Singularity Anvil before facing Breakthrough Trial V."
        ),
        central_conflict=(
            "Overcoming racial and philosophical pride across all five realms to prove that limitation demands "
            "collaboration, before stepping across the threshold of Forge-Ascendant."
        ),
        foreshadowing=[
            "The vanished master's seal on the first Null-Spindle explains why the Cracked Heirloom Anvil pulsed since Prologue.",
            "Magnar's reconciliation with Unit-00 heals the oldest wound in the Ironbound & Val-Karos schism.",
        ],
        unlock_conditions=["flag:vaelen_summons_received==true"],
        classification=KnowledgeStatus.DRAFT,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    arc5_id = se.create_arc(
        arc_id="arc_khorvael_act5",
        title="Act V: The Akashic Anvil & Throne of the First Spark (Takhta Api Pertama)",
        arc_kind="main",
        sequence_order=5,
        premise=(
            "Crossing alone through the Dimensional Fracture into the timeless space behind the stars, the newly "
            "crowned Forge-Ascendant stands before Valkor, The First Smith. The final boss is not a battle of "
            "HP bars, but a 1-of-1 Cosmic Forging session atop The Akashic Anvil—engraving one permanent new "
            "law into the fate of Khor-Vael."
        ),
        central_conflict=(
            "Deciding what world Khor-Vael deserves when creation itself demands sacrifice: Golden Seam (Kintsugi), "
            "Unbroken Law (Purity), Singing Horizon (Endless Invention), or Ashen Crown (Calamity Sovereignty)."
        ),
        foreshadowing=[
            "Completing Act V inscribes the player's name as a permanent new star in The Forge Constellation and unlocks Eternal Forge / New Game+.",
        ],
        unlock_conditions=["flag:forge_ascendant_earned==true"],
        classification=KnowledgeStatus.DRAFT,
        source_path="12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md",
    )

    # Register Act IV & Act V Story Flags
    act45_flags = [
        ("vaelen_secret_learned", "boolean", False, "Learned that the vanished former smith was Vaelen's expedition partner who sealed the first Null-Spindle."),
        ("grand_relay_completed", "boolean", False, "Completed the Grand Relay of Five Forges uniting Magnar, Unit-00, Nerissa, Lyraen, and Borin."),
        ("grand_relay_focus", "string", "none", "Dominant metaphysical resonance chosen during the Grand Relay: kintsugi | purity | horizon | calamity."),
        ("forge_ascendant_earned", "boolean", False, "Passed Vaelen's Breakthrough Trial V (Lvl 90->91), igniting a new star in The Forge Constellation."),
        ("akashic_anvil_reached", "boolean", False, "Crossed the Curtain of Stars to stand before Valkor, The First Smith."),
        ("final_world_law", "string", "none", "Final cosmic law engraved onto The Akashic Anvil: golden_seam | unbroken_law | singing_horizon | ashen_crown."),
    ]
    for fk, ftype, fdef, fdesc in act45_flags:
        se.register_flag(
            flag_key=fk,
            flag_type=ftype,
            default_value=fdef,
            description=fdesc,
            scope="global",
            classification=KnowledgeStatus.DRAFT,
        )

    # Chapters — Act IV (3) & Act V (2)
    ch41 = se.create_chapter(
        chapter_id="ch_04_01_astral",
        arc_id=arc4_id,
        chapter_code="CH-4.1",
        title="Call from the Singularity Tower",
        chapter_order=1,
        summary="Ascend Astral Citadel as the Great Dimensional Fracture opens. Vaelen reveals your vanished master's sacrifice and why he cannot walk into The Akashic Anvil alone.",
        timeline_marker="Era V — Month 4, Astral Citadel (Star-Watch)",
        unlock_requirements=["flag:vaelen_summons_received==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch42 = se.create_chapter(
        chapter_id="ch_04_02_grand_relay",
        arc_id=arc4_id,
        chapter_code="CH-4.2",
        title="The Grand Relay of Five Forges",
        chapter_order=2,
        summary="Lead the greatest Relay Forging in Khor-Vael history—witnessing Magnar and Unit-00 reconcile as all five masters forge the Tier-5 Singularity Anvil.",
        timeline_marker="Era V — Month 4, The Five-Forge Convergence",
        unlock_requirements=["flag:vaelen_secret_learned==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch43 = se.create_chapter(
        chapter_id="ch_04_03_trial5",
        arc_id=arc4_id,
        chapter_code="CH-4.3",
        title="Trial V: Threshold of the Ascendant",
        chapter_order=3,
        summary="Beneath swirling violet starlight, conquer Voidsteel and Solarite in Vaelen's Breakthrough Trial V to earn the rank of Forge-Ascendant.",
        timeline_marker="Era V — Month 5, Parapet of Astral Citadel",
        unlock_requirements=["flag:grand_relay_completed==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch51 = se.create_chapter(
        chapter_id="ch_05_01_akashic_gate",
        arc_id=arc5_id,
        chapter_code="CH-5.1",
        title="Crossing the Curtain of Stars",
        chapter_order=1,
        summary="Step alone beyond The Fractured Horizons into the timeless chamber of The Akashic Anvil, standing face-to-face with Valkor, The First Smith.",
        timeline_marker="Beyond Era V — Outside Mortal Time",
        unlock_requirements=["flag:forge_ascendant_earned==true"],
        classification=KnowledgeStatus.DRAFT,
    )
    ch52 = se.create_chapter(
        chapter_id="ch_05_02_final_forge",
        arc_id=arc5_id,
        chapter_code="CH-5.2",
        title="The 1-of-1 Cosmic Forge & Final Law",
        chapter_order=2,
        summary="Complete the multi-phase Cosmic Forging duel atop The Akashic Anvil—summoning echoes of all five mentors and engraving one permanent law into Khor-Vael's destiny.",
        timeline_marker="Threshold of Era VI — The Akashic Anvil",
        unlock_requirements=["flag:akashic_anvil_reached==true"],
        classification=KnowledgeStatus.DRAFT,
    )

    # Chain Act III Finale -> Act IV Opening seamlessly
    with db.transaction() as conn:
        conn.execute(
            "UPDATE scenes SET next_scene_id = 'scn_04_01_astral_citadel_truth' WHERE scene_id = 'scn_03_07_cold_war_thaw_and_vaelen'"
        )

    act45_scene_ids = [
        "scn_04_01_astral_citadel_truth",
        "scn_04_02_grand_relay_assembly",
        "scn_04_03_vaelen_trial5",
        "scn_05_01_akashic_threshold",
        "scn_05_02_echoes_of_five_forges",
        "scn_05_03a_end_golden_seam",
        "scn_05_03b_end_unbroken_law",
        "scn_05_03c_end_singing_horizon",
        "scn_05_03d_end_ashen_crown",
    ]
    with db.transaction() as conn:
        for sid in act45_scene_ids:
            conn.execute("DELETE FROM dialogues WHERE scene_id = ?", (sid,))
            conn.execute("DELETE FROM choices WHERE scene_id = ?", (sid,))

    # --- SCENE 4.1: ASTRAL CITADEL TRUTH ---
    se.create_scene(
        scene_id="scn_04_01_astral_citadel_truth",
        chapter_id=ch41,
        scene_order=1,
        title="Before the World Singularity Registry",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Mine.mp4",
        sprites=[{"character_id": "char_vaelen-the-fractured-null", "position": "left", "expression": "solemn"}],
        expressions={"char_vaelen-the-fractured-null": "solemn"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_starfall_hum", "sfx_chrono_echo"],
        narration=(
            "Above Astral Citadel, the Great Dimensional Fracture hangs like a wound torn across black velvet. "
            "Inside the observatory, glowing constellation plates of the World Singularity Registry orbit silently. "
            "Vaelen The Fractured Null (Lvl 98) turns—his silver-violet skin humming softly, every word arriving a "
            "heartbeat behind his lips."
        ),
        flags_set=[{"key": "vaelen_secret_learned", "value": True}],
        transition_type="dissolve",
        next_scene_id="scn_04_02_grand_relay_assembly",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_04_01_astral_citadel_truth",
        line_order=1,
        speaker_type="character",
        character_id="char_vaelen-the-fractured-null",
        expression="solemn",
        text="You deserve two truths before we build a Tier-5 Singularity Anvil. First: the old smith who left you that gold-veined Cracked Heirloom Anvil was my expedition partner. When the first Null-Spindle shard broke free, they sealed it with their own life so Ironhearth Hold would survive.",
    )
    se.add_dialogue(
        scene_id="scn_04_01_astral_citadel_truth",
        line_order=2,
        speaker_type="character",
        character_id="char_vaelen-the-fractured-null",
        expression="weary",
        text="Second: I stopped at Level 98 not from fear of Valkor, but because Chronosteel has already dragged me half a second out of mortal time. If I strike The Akashic Anvil alone, the Fracture widens. Only a smith who can unite all five workshops below can finish what we began.",
    )

    # --- SCENE 4.2: THE GRAND RELAY OF FIVE FORGES ---
    se.create_scene(
        scene_id="scn_04_02_grand_relay_assembly",
        chapter_id=ch42,
        scene_order=1,
        title="The Grand Relay of Five Forges",
        scene_kind="climax",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[
            {"character_id": "char_magnar-iron-lung", "position": "left", "expression": "stoic"},
            {"character_id": "char_unit-00-the-clockwork-heretic", "position": "center", "expression": "neutral"},
            {"character_id": "char_borin-anvil-heart-kael", "position": "right", "expression": "warm"},
        ],
        expressions={
            "char_magnar-iron-lung": "stoic",
            "char_unit-00-the-clockwork-heretic": "neutral",
            "char_borin-anvil-heart-kael": "warm",
        },
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_five_hammers_chorus", "sfx_cryo_hiss", "sfx_rune_resonance"],
        narration=(
            "For the first time since the Age of Resonance, five rival masters stand around a single crucible: "
            "Magnar pours the molten Adamantite-Tungsten spine; Unit-00 locks Gravity Nodes around Neutronium mass; "
            "Nerissa floods the cooling sleeves with abyssal Cryo-Brine and Pelagium; Lyraen weaves ten Fulgurite-Gold "
            "runes (`Vael` and `Oros`) across the glowing core; and Borin stands at your elbow with liquid Kintsugi gold."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_04_02_grand_relay_assembly",
        line_order=1,
        speaker_type="character",
        character_id="char_magnar-iron-lung",
        expression="respectful",
        text="Hold steady on the third Gravity Node... damn your stubborn gears. Fifteen years I hated looking at that titanium chest because it meant my brother-in-arms was gone. Yet your frame held the mountain heat without flinching. That is still steel that kept its oath.",
    )
    se.add_dialogue(
        scene_id="scn_04_02_grand_relay_assembly",
        line_order=2,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="neutral",
        text="Thermal equilibrium achieved. Emotional resonance anomaly: unquantifiable... Thank you, Magnar. Grandmaster—the Tier-5 Singularity Anvil awaits your synchronizing strike. Choose which principle locks the five relays together!",
    )
    se.add_choice(
        scene_id="scn_04_02_grand_relay_assembly",
        choice_order=1,
        choice_id="chc_act4_relay_kintsugi_sync",
        prompt_text="[Kintsugi Synchronization] Close your eyes beside Borin and seal all five alloy seams with living gold.",
        sublabel="Harmonic Golden Seam focus (+15 Borin, completes Grand Relay)",
        flags_delta={"grand_relay_completed": True, "grand_relay_focus": "kintsugi"},
        relationship_deltas={"char_borin-anvil-heart-kael": 15, "char_vaelen-the-fractured-null": 10},
        consequences=["Unites the five masters' heat through Kintsugi resonance"],
        next_scene_id="scn_04_03_vaelen_trial5",
    )
    se.add_choice(
        scene_id="scn_04_02_grand_relay_assembly",
        choice_order=2,
        choice_id="chc_act4_relay_purity_sync",
        prompt_text="[Absolute Purity] Compress the core under Magnar's pure thermal lock—zero drift, zero compromise.",
        sublabel="Unbroken Law focus (+15 Magnar, +10 Vaelen)",
        flags_delta={"grand_relay_completed": True, "grand_relay_focus": "purity"},
        relationship_deltas={"char_magnar-iron-lung": 15, "char_vaelen-the-fractured-null": 10},
        consequences=["Tempers the Singularity Anvil with crystalline metallurgical purity"],
        next_scene_id="scn_04_03_vaelen_trial5",
    )
    se.add_choice(
        scene_id="scn_04_02_grand_relay_assembly",
        choice_order=3,
        choice_id="chc_act4_relay_horizon_sync",
        prompt_text="[Resonance Cascade] Link Unit-00's Gravity Nodes, Nerissa's Cryo-Brine, and Lyraen's 10-Rune web into an open orbital circuit.",
        sublabel="Singing Horizon focus (+15 Unit-00, +15 Lyraen, +15 Nerissa)",
        flags_delta={"grand_relay_completed": True, "grand_relay_focus": "horizon"},
        relationship_deltas={
            "char_unit-00-the-clockwork-heretic": 15,
            "char_lyraen-of-the-spire": 15,
            "char_nerissa-of-the-atoll": 15,
        },
        consequences=["Turns the Singularity Anvil into a living beacon of cross-race invention"],
        next_scene_id="scn_04_03_vaelen_trial5",
    )
    se.add_choice(
        scene_id="scn_04_02_grand_relay_assembly",
        choice_order=4,
        choice_id="chc_act4_relay_calamity_override",
        prompt_text="[Calamity Override] Force the Singularity Anvil into submission with raw Soul-Shard entropy.",
        sublabel="Requires broken Flesh Edict or high Suspicion (+Calamity dominance)",
        conditions=["flag:flesh_edict_broken==true"],
        flags_delta={"grand_relay_completed": True, "grand_relay_focus": "calamity"},
        relationship_deltas={"char_borin-anvil-heart-kael": -15, "char_vaelen-the-fractured-null": -10},
        consequences=["Bends the Tier-5 anvil under dark Calamity flame; the masters step back in silence"],
        next_scene_id="scn_04_03_vaelen_trial5",
    )

    # --- SCENE 4.3: BREAKTHROUGH TRIAL V (FORGE-ASCENDANT) ---
    se.create_scene(
        scene_id="scn_04_03_vaelen_trial5",
        chapter_id=ch43,
        scene_order=1,
        title="A New Star in The Forge Constellation",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_vaelen-the-fractured-null", "position": "left", "expression": "hopeful"}],
        expressions={"char_vaelen-the-fractured-null": "hopeful"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_voidsteel_ring", "sfx_constellation_ignite"],
        narration=(
            "Under the spinning violet wound of the northern sky, you temper Voidsteel against Solarite "
            "with flawless Entropy Control. On the final quench, a blinding new star ignites inside The Forge "
            "Constellation overhead—proclaiming Khor-Vael's newest Forge-Ascendant (Level 91). Vaelen exhales "
            "for the first time in decades and presses the Star-Gate Key into your hand."
        ),
        flags_set=[{"key": "forge_ascendant_earned", "value": True}],
        transition_type="dissolve",
        next_scene_id="scn_05_01_akashic_threshold",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_04_03_vaelen_trial5",
        line_order=1,
        speaker_type="character",
        character_id="char_vaelen-the-fractured-null",
        expression="hopeful",
        text="This hammer grew too cold in my hand alone. Now it is your turn to knock on the First Smith's door. Step through the Fracture—we will hold the realm steady until you answer Valkor.",
    )

    # --- SCENE 5.1: CROSSING THE CURTAIN OF STARS ---
    se.create_scene(
        scene_id="scn_05_01_akashic_threshold",
        chapter_id=ch51,
        scene_order=1,
        title="The Akashic Anvil",
        scene_kind="standard",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_valkor-the-first-smith", "position": "center", "expression": "primordial"}],
        expressions={"char_valkor-the-first-smith": "primordial"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_cosmic_hum", "sfx_primordial_bell"],
        narration=(
            "You cross the Curtain of Stars alone. Gravity vanishes beneath an endless horizon of white ash "
            "and obsidian glass. At its center burns The Akashic Anvil—radiant as a newborn sun—and before it "
            "stands Valkor, The First Smith, crowned in golden fire and slow-breathing magma."
        ),
        flags_set=[{"key": "akashic_anvil_reached", "value": True}],
        transition_type="dissolve",
        next_scene_id="scn_05_02_echoes_of_five_forges",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_05_01_akashic_threshold",
        line_order=1,
        speaker_type="character",
        character_id="char_valkor-the-first-smith",
        expression="primordial",
        text="Do not show me how sharp your blade is, mortal child. Show me what you are willing to sacrifice when the fire asks an equal price—and then strike The Akashic Anvil.",
    )

    # --- SCENE 5.2: FINAL 1-OF-1 COSMIC FORGE & THE FOUR ENDINGS ---
    se.create_scene(
        scene_id="scn_05_02_echoes_of_five_forges",
        chapter_id=ch52,
        scene_order=1,
        title="Echoes of Five Forges — The Final Law",
        scene_kind="climax",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_valkor-the-first-smith", "position": "center", "expression": "judging"}],
        expressions={"char_valkor-the-first-smith": "judging"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_cosmic_hammer_strike", "sfx_star_choir"],
        narration=(
            "Phase I — Crucible of Origin: Primordial Ore trembles on the Point of No Return as cosmic winds "
            "whip past. Phase II — Echoes of Five Forges: each blow on The Akashic Anvil wakes the voices of "
            "Magnar's heat, Unit-00's precision, Nerissa's pressure, Lyraen's chord, Borin's golden seam, and "
            "Vaelen's watchful silence. Phase III — Synchronization: Valkor raises one glowing hand."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_05_02_echoes_of_five_forges",
        line_order=1,
        speaker_type="character",
        character_id="char_valkor-the-first-smith",
        expression="judging",
        text="Khor-Vael will always crack again someday—for every solution outlives its age. Through this 1-of-1 masterpiece, you may engrave ONE new law onto The Akashic Anvil. What world will you forge?",
    )
    se.add_choice(
        scene_id="scn_05_02_echoes_of_five_forges",
        choice_order=1,
        choice_id="chc_act5_ending_golden_seam",
        prompt_text="[ENDING I — THE GOLDEN SEAM (True Canon)] Do not erase the sky's fracture—mend it with golden Kintsugi creation.",
        sublabel="Requires Kintsugi Doctrine & unbroken Flesh Edict (Primordial-Forged Claymore Genesis)",
        conditions=["flag:kintsugi_embraced==true", "flag:flesh_edict_broken==false"],
        flags_delta={"final_world_law": "golden_seam"},
        relationship_deltas={"char_borin-anvil-heart-kael": 25, "char_valkor-the-first-smith": 30},
        consequences=["Engraves the Golden Seam across Khor-Vael's horizon forever"],
        next_scene_id="scn_05_03a_end_golden_seam",
        route_id="route_kintsugi_hearth",
    )
    se.add_choice(
        scene_id="scn_05_02_echoes_of_five_forges",
        choice_order=2,
        choice_id="chc_act5_ending_unbroken_law",
        prompt_text="[ENDING II — THE UNBROKEN LAW (Absolute Purity)] Restore all five Primordial Weapons and seal the sky completely.",
        sublabel="Requires unbroken Flesh Edict (1,000 years of sealed cosmic peace)",
        conditions=["flag:flesh_edict_broken==false"],
        flags_delta={"final_world_law": "unbroken_law"},
        relationship_deltas={"char_magnar-iron-lung": 25, "char_vaelen-the-fractured-null": 25},
        consequences=["Closes the Dimensional Fracture for a millennium; Vaelen finally rests"],
        next_scene_id="scn_05_03b_end_unbroken_law",
        route_id="route_iron_discipline",
    )
    se.add_choice(
        scene_id="scn_05_02_echoes_of_five_forges",
        choice_order=3,
        choice_id="chc_act5_ending_singing_horizon",
        prompt_text="[ENDING III — THE SINGING HORIZON (Endless Invention)] Transform the Fracture into a controlled Aether-Pelagium Orbital Gate.",
        sublabel="Requires Anomaly Forging & unbroken Flesh Edict (Era VI: Age of Endless Invention)",
        conditions=["flag:anomaly_forging_learned==true", "flag:flesh_edict_broken==false"],
        flags_delta={"final_world_law": "singing_horizon"},
        relationship_deltas={
            "char_unit-00-the-clockwork-heretic": 25,
            "char_lyraen-of-the-spire": 25,
            "char_nerissa-of-the-atoll": 25,
        },
        consequences=["Ushers in Era VI: equal rights for Constructs, Pelagians & Star-Scarred and star-lane trade"],
        next_scene_id="scn_05_03c_end_singing_horizon",
        route_id="route_harmonic_confluence",
    )
    se.add_choice(
        scene_id="scn_05_02_echoes_of_five_forges",
        choice_order=4,
        choice_id="chc_act5_ending_ashen_crown",
        prompt_text="[ENDING IV — THE ASHEN CROWN (Taboo Sovereignty)] Force The Akashic Anvil to kneel with Calamity power and claim Valkor's Crown.",
        sublabel="Requires broken Flesh Edict (Aethel-Null, The Quiet End — Era VI: Age of Ruin & Ember)",
        conditions=["flag:flesh_edict_broken==true"],
        flags_delta={"final_world_law": "ashen_crown"},
        relationship_deltas={"char_valkor-the-first-smith": -20, "char_borin-anvil-heart-kael": -30},
        consequences=["Valkor yields the Crown of the First Spark in silence; you rule as the dreaded new God-Smith"],
        next_scene_id="scn_05_03d_end_ashen_crown",
        route_id="route_shadow_ledger",
    )

    # --- 4 DEDICATED CANONICAL EPILOGUE SCENES ---
    se.create_scene(
        scene_id="scn_05_03a_end_golden_seam",
        chapter_id=ch52,
        scene_order=2,
        title="Epilogue I — The Golden Seam (True Canon Ending)",
        scene_kind="ending",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[
            {"character_id": "char_valkor-the-first-smith", "position": "left", "expression": "approving"},
            {"character_id": "char_borin-anvil-heart-kael", "position": "right", "expression": "warm"},
        ],
        expressions={"char_valkor-the-first-smith": "approving", "char_borin-anvil-heart-kael": "warm"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_constellation_ignite"],
        narration=(
            "You strike Primordial-Forged Claymore Genesis into the heart of The Akashic Anvil. The torn sky "
            "above Khor-Vael does not vanish—it fills with a luminous river of living gold from horizon to "
            "horizon, an eternal Kintsugi reminder that creativity is born because the world never stops cracking. "
            "Back at Ironhearth Hold, Borin hangs up his apron with tears in his eyes as your small border smithy "
            "becomes Khor-Vael's living legend."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_05_03a_end_golden_seam",
        line_order=1,
        speaker_type="character",
        character_id="char_valkor-the-first-smith",
        expression="approving",
        text="You understood why I stepped away. Rise, Heir of the First Spark—may your golden seam outshine my first flame.",
    )

    se.create_scene(
        scene_id="scn_05_03b_end_unbroken_law",
        chapter_id=ch52,
        scene_order=3,
        title="Epilogue II — The Unbroken Law (Purity Ending)",
        scene_kind="ending",
        background_ref="forge-simulator/public/assets/videos/House.mp4",
        sprites=[{"character_id": "char_vaelen-the-fractured-null", "position": "center", "expression": "hopeful"}],
        expressions={"char_vaelen-the-fractured-null": "hopeful"},
        music_ref="Morning_at_the_Hearth",
        sfx_refs=["sfx_seal_stamp"],
        narration=(
            "All five Primordial Weapons lock back into place with zero drift and zero kitbashing. The Dimensional "
            "Fracture seals shut completely for a thousand years. Calamity storms cease—though cosmic metals recede "
            "once more beyond mortal reach. High in Astral Citadel, Vaelen's chronosteel echo finally aligns with "
            "the present moment, letting the weary sentinel rest in peace."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_05_03b_end_unbroken_law",
        line_order=1,
        speaker_type="character",
        character_id="char_vaelen-the-fractured-null",
        expression="hopeful",
        text="Listen... no delay in my voice anymore. The sky is quiet, Heir of the First Spark. Thank you.",
    )

    se.create_scene(
        scene_id="scn_05_03c_end_singing_horizon",
        chapter_id=ch52,
        scene_order=4,
        title="Epilogue III — The Singing Horizon (Innovation Ending)",
        scene_kind="ending",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[
            {"character_id": "char_unit-00-the-clockwork-heretic", "position": "left", "expression": "amused"},
            {"character_id": "char_lyraen-of-the-spire", "position": "right", "expression": "intrigued"},
        ],
        expressions={"char_unit-00-the-clockwork-heretic": "amused", "char_lyraen-of-the-spire": "intrigued"},
        music_ref="Hearth_of_the_Artisan",
        sfx_refs=["sfx_star_choir"],
        narration=(
            "Guided by your Chrono-Pocket Astrolabe and Tuning-Fork Lance Silent Bell, the sky's fracture stabilizes "
            "into a singing Aether-Pelagium Orbital Gate. Era VI: The Age of Endless Invention begins—Constructs, "
            "Pelagians, and Star-Scarred walk as full equals in every capital, and caravans sail toward distant stars."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_05_03c_end_singing_horizon",
        line_order=1,
        speaker_type="character",
        character_id="char_unit-00-the-clockwork-heretic",
        expression="amused",
        text="Orbital gate stability: 100.00%. Destiny has officially been re-engineered, Heir of the First Spark.",
    )

    se.create_scene(
        scene_id="scn_05_03d_end_ashen_crown",
        chapter_id=ch52,
        scene_order=5,
        title="Epilogue IV — The Ashen Crown (Taboo Sovereignty Ending)",
        scene_kind="ending",
        background_ref="forge-simulator/public/assets/videos/Forge.mp4",
        sprites=[{"character_id": "char_valkor-the-first-smith", "position": "center", "expression": "judging"}],
        expressions={"char_valkor-the-first-smith": "judging"},
        music_ref="Anvil_at_Twilight",
        sfx_refs=["sfx_void_whisper"],
        narration=(
            "Aethel-Null, The Quiet End drinks the light off The Akashic Anvil. Valkor neither fights nor pleads—"
            "the First Smith steps quietly into the white ash, leaving the Crown of the First Spark burning cold "
            "upon your brow. Below, five realms kneel in silent dread before the dawn of Era VI: The Age of Ruin & Ember."
        ),
        transition_type="fade",
        classification=KnowledgeStatus.DRAFT,
    )
    se.add_dialogue(
        scene_id="scn_05_03d_end_ashen_crown",
        line_order=1,
        speaker_type="character",
        character_id="char_valkor-the-first-smith",
        expression="judging",
        text="Take the Crown then, Sovereign of Ash. Every throne forged without mercy must be held alone forever.",
    )

    # 4 Official Campaign Endings (Act V)
    se.create_ending(
        ending_id="end_final_01_golden_seam",
        title="ENDING I: The Golden Seam (True Canon Ending)",
        route_id="route_kintsugi_hearth",
        ending_kind="true",
        conditions=[
            "flag:final_world_law==golden_seam",
            "flag:kintsugi_embraced==true",
            "flag:flesh_edict_broken==false",
            "flag:grand_relay_completed==true",
        ],
        epilogue_summary="You mended Khor-Vael's fractured sky with living Kintsugi gold, forging Primordial-Forged Claymore Genesis and inspiring generations from your humble Ironhearth smithy.",
        scene_id="scn_05_03a_end_golden_seam",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_final_02_unbroken_law",
        title="ENDING II: The Unbroken Law (Absolute Purity)",
        route_id="route_iron_discipline",
        ending_kind="good",
        conditions=[
            "flag:final_world_law==unbroken_law",
            "flag:flesh_edict_broken==false",
            "flag:grand_relay_completed==true",
        ],
        epilogue_summary="All five Primordial Weapons stand whole again; a thousand years of sealed peace descend on Khor-Vael, allowing Vaelen The Fractured Null to finally rest.",
        scene_id="scn_05_03b_end_unbroken_law",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_final_03_singing_horizon",
        title="ENDING III: The Singing Horizon (Endless Invention)",
        route_id="route_harmonic_confluence",
        ending_kind="good",
        conditions=[
            "flag:final_world_law==singing_horizon",
            "flag:anomaly_forging_learned==true",
            "flag:flesh_edict_broken==false",
            "flag:grand_relay_completed==true",
        ],
        epilogue_summary="The Fracture becomes a singing Orbital Gate launching Era VI: The Age of Endless Invention, granting full equality to Constructs, Pelagians, and Star-Scarred.",
        scene_id="scn_05_03c_end_singing_horizon",
        classification=KnowledgeStatus.DRAFT,
    )
    se.create_ending(
        ending_id="end_final_04_ashen_crown",
        title="ENDING IV: The Ashen Crown (Calamity & Taboo)",
        route_id="route_shadow_ledger",
        ending_kind="bad",
        conditions=[
            "flag:final_world_law==ashen_crown",
            "flag:flesh_edict_broken==true",
        ],
        epilogue_summary="Claiming Aethel-Null and the Crown of the First Spark through forbidden Calamity power, you become Khor-Vael's solitary, feared God-Smith over Era VI: The Age of Ruin & Ember.",
        scene_id="scn_05_03d_end_ashen_crown",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 3. Agent G (Quest Designer) — 4 Act IV-V Quests (Total 20 in DAG!)
    # ------------------------------------------------------------------
    qe = QuestEngine(db)

    qe.upsert_quest(
        quest_id="qst_act4_singularity_truth",
        title="Secrets of the World Singularity Registry",
        quest_type="main",
        chapter_id=ch41,
        narrative_context="Answer Vaelen The Fractured Null's summons to Astral Citadel and uncover the truth behind your inherited Cracked Heirloom Anvil.",
        objectives=[
            "Ascend to Astral Citadel under the Great Dimensional Fracture",
            "Learn the sacrifice of your vanished master from Vaelen (Lvl 98)",
        ],
        requirements=["quest:qst_act3_ego_rebellion_climax==completed"],
        related_characters=["char_vaelen-the-fractured-null"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:vaelen_secret_learned==true"],
        consequences=["Reveals the origin of the Cracked Heirloom Anvil & authorizes the Grand Relay"],
        rewards={"xp": 1800, "lore_unlock": "World Singularity Registry Access"},
        related_achievements=["ach_act4_five_forges_one_anvil"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act4_grand_relay_five_forges",
        title="The Grand Relay of Five Forges",
        quest_type="character",
        chapter_id=ch42,
        narrative_context="Unite Magnar, Unit-00, Nerissa, Lyraen, and Borin around a single crucible to forge a Tier-5 Singularity Anvil.",
        objectives=[
            "Coordinate all five Legendary Masters across metallurgy, kinetics, cryo-brine, runes, and Kintsugi",
            "Witness Magnar Iron-Lung and Unit-00 reconcile over the molten core",
            "Synchronize the Tier-5 Singularity Anvil",
        ],
        requirements=["quest:qst_act4_singularity_truth==completed"],
        related_characters=[
            "char_borin-anvil-heart-kael",
            "char_magnar-iron-lung",
            "char_unit-00-the-clockwork-heretic",
            "char_nerissa-of-the-atoll",
            "char_lyraen-of-the-spire",
        ],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:grand_relay_completed==true"],
        consequences=["Builds Khor-Vael's mortal Tier-5 Singularity Anvil"],
        rewards={"xp": 2500, "facility": "Tier-5 Singularity Anvil"},
        related_achievements=["ach_act4_five_forges_one_anvil"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act4_trial5_ascendant",
        title="Breakthrough Trial V: Forge-Ascendant",
        quest_type="special",
        chapter_id=ch43,
        narrative_context="Face Vaelen The Fractured Null's final mortal trial—taming Voidsteel and Solarite to ignite your own star in The Forge Constellation.",
        objectives=[
            "Pass Entropy Control mastery with Voidsteel & Solarite",
            "Receive the Star-Gate Key from Vaelen The Fractured Null",
        ],
        requirements=["quest:qst_act4_grand_relay_five_forges==completed"],
        related_characters=["char_vaelen-the-fractured-null"],
        related_locations=["ent_84be778d54eb"],
        completion_conditions=["flag:forge_ascendant_earned==true"],
        consequences=["Promotes smith to Forge-Ascendant (Lvl 91) & opens The Akashic Anvil"],
        rewards={"xp": 3000, "title": "Forge-Ascendant"},
        related_achievements=["ach_act4_forge_ascendant"],
        classification=KnowledgeStatus.DRAFT,
    )
    qe.upsert_quest(
        quest_id="qst_act5_akashic_final_forge",
        title="Apex Trial Lvl 100: The Akashic Anvil",
        quest_type="main",
        chapter_id=ch52,
        narrative_context="Cross the Curtain of Stars to stand before Valkor, The First Smith, and forge a 1-of-1 Cosmic masterpiece that decides the fate of Khor-Vael.",
        objectives=[
            "Cross into The Akashic Anvil chamber",
            "Complete the 3-phase Cosmic Forging duel echoing all five mentors",
            "Engrave Khor-Vael's final World Law",
        ],
        requirements=["quest:qst_act4_trial5_ascendant==completed"],
        related_characters=["char_valkor-the-first-smith"],
        related_locations=["ent_d4f1cc397c86"],
        completion_conditions=["flag:akashic_anvil_reached==true", "flag:final_world_law!=none"],
        consequences=["Completes Chronicle of the Fractured Spark & unlocks Eternal Forge / NG+"],
        rewards={"xp": 10000, "title": "Heir of the First Spark", "unlock": "Eternal Forge (New Game+)"},
        related_achievements=[
            "ach_act5_golden_seam_true",
            "ach_act5_unbroken_or_horizon",
            "ach_act5_ashen_crown_sovereign",
            "ach_campaign_heir_of_first_spark",
        ],
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 4. Agent H (Achievement Designer) — 6 Act IV-V Achievements (Total 23!)
    # ------------------------------------------------------------------
    ae = AchievementEngine(db)

    ae.upsert_achievement(
        achievement_id="ach_act4_five_forges_one_anvil",
        name="Steel That Kept Its Oath",
        description="Unite all five Legendary Masters in the Grand Relay of Five Forges and witness Magnar reconcile with Unit-00.",
        achievement_type="relationship",
        unlock_conditions=["flag:grand_relay_completed==true"],
        rarity="epic",
        rewards={"renown": 300},
        related_chapter_id=ch42,
        related_quest_id="qst_act4_grand_relay_five_forges",
        related_character_id="char_magnar-iron-lung",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act4_forge_ascendant",
        name="A New Star in the Constellation",
        description="Pass Vaelen The Fractured Null's Breakthrough Trial V and ascend to Forge-Ascendant.",
        achievement_type="story",
        unlock_conditions=["flag:forge_ascendant_earned==true"],
        rarity="legendary",
        rewards={"title": "Forge-Ascendant", "renown": 500},
        related_chapter_id=ch43,
        related_quest_id="qst_act4_trial5_ascendant",
        related_character_id="char_vaelen-the-fractured-null",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act5_golden_seam_true",
        name="The Golden Seam (True Canon)",
        description="Mend Khor-Vael's fractured sky with Kintsugi gold atop The Akashic Anvil.",
        achievement_type="story",
        unlock_conditions=["flag:final_world_law==golden_seam"],
        rarity="mythic",
        rewards={"relic": "Primordial-Forged Claymore Genesis"},
        related_chapter_id=ch52,
        related_quest_id="qst_act5_akashic_final_forge",
        related_character_id="char_valkor-the-first-smith",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act5_unbroken_or_horizon",
        name="Architect of Era VI",
        description="Complete The Akashic Anvil by sealing The Unbroken Law or opening The Singing Horizon.",
        achievement_type="special",
        unlock_conditions=["flag:akashic_anvil_reached==true", "flag:flesh_edict_broken==false", "flag:final_world_law!=none"],
        rarity="legendary",
        rewards={"unlock": "Eternal Forge Constellation Banner"},
        related_chapter_id=ch52,
        related_quest_id="qst_act5_akashic_final_forge",
        related_character_id="char_valkor-the-first-smith",
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_act5_ashen_crown_sovereign",
        name="Sovereign of the Ashen Crown",
        description="Break The Flesh Edict and seize Valkor's Crown of the First Spark with Aethel-Null, The Quiet End.",
        achievement_type="hidden",
        unlock_conditions=["flag:final_world_law==ashen_crown", "flag:flesh_edict_broken==true"],
        rarity="mythic",
        rewards={"title": "God-Smith of Ruin & Ember"},
        related_chapter_id=ch52,
        related_quest_id="qst_act5_akashic_final_forge",
        related_character_id="char_valkor-the-first-smith",
        is_hidden=True,
        classification=KnowledgeStatus.DRAFT,
    )
    ae.upsert_achievement(
        achievement_id="ach_campaign_heir_of_first_spark",
        name="Heir of the First Spark (Full 5-Act Mythic Chain)",
        description="Walk from a cold Level 1 border hearth through all 5 Acts, unite all five Legendary Masters without breaking The Flesh Edict, and earn Valkor's blessing.",
        achievement_type="completionist",
        chain_parent_id="ach_act3_grandmaster_peacemaker",
        unlock_conditions=[
            "achievement:ach_act4_five_forges_one_anvil",
            "achievement:ach_act4_forge_ascendant",
            "achievement:ach_act5_golden_seam_true",
            "quest:qst_act5_akashic_final_forge==completed",
        ],
        rarity="mythic",
        rewards={"title": "Heir of the First Spark", "ng_plus": "Eternal Forge"},
        related_chapter_id=ch52,
        related_quest_id="qst_act5_akashic_final_forge",
        related_character_id="char_valkor-the-first-smith",
        classification=KnowledgeStatus.DRAFT,
    )

    # ------------------------------------------------------------------
    # 5. Simulate TWO Full 5-Act Continuous Playthroughs (True Canon vs Dark Taboo)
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

    # Playthrough 1: Full 5-Act TRUE CANON (Ending I: The Golden Seam)
    st_true = rt.new_playthrough()
    rt.enter_scene("scn_01_00_fracture_toll", st_true)
    rt.choose("chc_origin_human", st_true)
    rt.enter_scene("scn_01_02_drawing_desk", st_true)
    rt.choose("chc_desk_study_careful", st_true)
    rt.choose("chc_kaelen_refuse_honest", st_true)
    rt.enter_scene("scn_01_06_thunder_crisis", st_true)
    rt.enter_scene("scn_01_07_quench_fracture", st_true)
    rt.choose("chc_trial_kintsugi", st_true)
    rt.choose("chc_inspect_void_shard", st_true)
    rt.enter_scene("scn_02_01_embargo_squeeze", st_true)
    rt.choose("chc_act2_accept_courier_trust", st_true)
    rt.enter_scene("scn_02_03_unit00_workshop", st_true)
    rt.enter_scene("scn_02_04_void_analysis_kitbash", st_true)
    rt.choose("chc_act2_proto_glaive", st_true)
    rt.choose("chc_act2_mediate_borin", st_true)
    rt.enter_scene("scn_02_07_trial2_and_nerissa", st_true)
    rt.enter_scene("scn_03_01_leviathan_atoll", st_true)
    rt.choose("chc_act3_suit_iridium_carapace", st_true)
    rt.enter_scene("scn_03_03_aethel_spire_audience", st_true)
    rt.enter_scene("scn_03_04_lyraen_secret_archive", st_true)
    rt.choose("chc_act3_lyraen_confront", st_true)
    rt.enter_scene("scn_03_06_kaelen_redemption", st_true)
    rt.choose("chc_act3_forge_purifier_relay", st_true)
    rt.enter_scene("scn_04_01_astral_citadel_truth", st_true)
    rt.enter_scene("scn_04_02_grand_relay_assembly", st_true)
    rt.choose("chc_act4_relay_kintsugi_sync", st_true)
    rt.enter_scene("scn_05_01_akashic_threshold", st_true)
    rt.enter_scene("scn_05_02_echoes_of_five_forges", st_true)
    rt.choose("chc_act5_ending_golden_seam", st_true)
    finish_eligible_quests(st_true)
    ach_true = ae.evaluate_achievements(st_true)
    endings_true = [e["ending_id"] for e in rt.evaluate_endings(st_true) if e["unlocked"]]

    # Playthrough 2: Full 5-Act DARK TABOO (Ending IV: The Ashen Crown)
    st_dark = rt.new_playthrough()
    rt.enter_scene("scn_01_00_fracture_toll", st_dark)
    rt.choose("chc_origin_star_scarred", st_dark)
    rt.enter_scene("scn_01_02_drawing_desk", st_dark)
    rt.choose("chc_desk_rush_hearth", st_dark)
    rt.choose("chc_kaelen_accept_smuggled", st_dark)
    rt.enter_scene("scn_01_06_thunder_crisis", st_dark)
    rt.enter_scene("scn_01_07_quench_fracture", st_dark)
    rt.choose("chc_trial_shadow_alloy", st_dark)
    rt.choose("chc_seal_void_shard", st_dark)
    rt.enter_scene("scn_02_01_embargo_squeeze", st_dark)
    rt.choose("chc_act2_accept_courier_cautious", st_dark)
    rt.enter_scene("scn_02_03_unit00_workshop", st_dark)
    rt.enter_scene("scn_02_04_void_analysis_kitbash", st_dark)
    rt.choose("chc_act2_proto_cleaver", st_dark)
    rt.choose("chc_act2_seize_valkaros", st_dark)
    rt.enter_scene("scn_02_07_trial2_and_nerissa", st_dark)
    rt.enter_scene("scn_03_01_leviathan_atoll", st_dark)
    rt.choose("chc_act3_suit_adamantite_shell", st_dark)
    rt.enter_scene("scn_03_03_aethel_spire_audience", st_dark)
    rt.enter_scene("scn_03_04_lyraen_secret_archive", st_dark)
    rt.choose("chc_act3_lyraen_silent_record", st_dark)
    rt.enter_scene("scn_03_06_kaelen_redemption", st_dark)
    rt.choose("chc_act3_siphon_calamity_taboo", st_dark)
    rt.enter_scene("scn_04_01_astral_citadel_truth", st_dark)
    rt.enter_scene("scn_04_02_grand_relay_assembly", st_dark)
    rt.choose("chc_act4_relay_calamity_override", st_dark)
    rt.enter_scene("scn_05_01_akashic_threshold", st_dark)
    rt.enter_scene("scn_05_02_echoes_of_five_forges", st_dark)
    rt.choose("chc_act5_ending_ashen_crown", st_dark)
    finish_eligible_quests(st_dark)
    ach_dark = ae.evaluate_achievements(st_dark)
    endings_dark = [e["ending_id"] for e in rt.evaluate_endings(st_dark) if e["unlocked"]]

    # ------------------------------------------------------------------
    # 6. Agent I (Continuity Editor) — Complete 5-Act Project Validation
    # ------------------------------------------------------------------
    validator = ContinuityValidator(db)
    val_report = validator.validate_project(subject_type="project", subject_id="khor_vael_5_acts")

    # ------------------------------------------------------------------
    # 7. Export Engine — Complete 5-Act Campaign Exports (JSON, MD, Ren'Py)
    # ------------------------------------------------------------------
    exporter = ExportManager(cfg, db)
    json_export = exporter.export("json", base_name="khor_vael_full_5act_campaign_draft")
    md_export = exporter.export("markdown", base_name="khor_vael_full_5act_campaign_draft")
    rpy_export = exporter.export("renpy", base_name="khor_vael_full_5act_campaign_draft")

    # ------------------------------------------------------------------
    # 8. Approval Center — Stage Final Complete 5-Act Campaign Proposal (PENDING_REVIEW)
    # ------------------------------------------------------------------
    am = ApprovalManager(cfg, db)
    existing_pending = {p["title"] for p in am.list_proposals(status="PENDING_REVIEW")}
    staged_proposals = []

    p_full_title = "File Complete 5-Act Khor-Vael VN Campaign Script (Prologue to 4 Canonical Endings) into Wiki Syntheses"
    if p_full_title not in existing_pending:
        full_wrapped = (
            "---\n"
            'title: "Chronicle of the Fractured Spark - Complete 5-Act VN Script & Ending Matrix"\n'
            'type: "synthesis"\n'
            'category: "LLM Wiki"\n'
            'status: "Seed"\n'
            'created: "2026-12-16"\n'
            'updated: "2026-12-16"\n'
            "sources:\n"
            '  - "12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Borin Anvil-Heart Kael.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Unit-00 The Clockwork Heretic.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Magnar Iron-Lung.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Lyraen of the Spire.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Nerissa of the Atoll.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Vaelen The Fractured Null.md"\n'
            '  - "10-World-and-NPCs/Legendary-NPCs/Valkor, The First Smith.md"\n'
            "source_count: 8\n"
            "tags:\n"
            "  - llm-wiki\n"
            "  - visual-novel\n"
            "  - full-campaign\n"
            "  - act-4\n"
            "  - act-5\n"
            "  - khor-vael\n"
            "---\n\n"
            + md_export.read_text(encoding="utf-8")
        )
        p_full = am.create_proposal(
            title=p_full_title,
            proposal_type="vault_create",
            author_agent="GAME_DIRECTOR",
            target_kind="vault_note",
            target_path="wiki/syntheses/Chronicle of the Fractured Spark - Complete 5-Act VN Script & Ending Matrix.md",
            proposed_content=full_wrapped,
            run_validation=True,
        )
        staged_proposals.append(p_full["proposal_id"])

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
        "playthrough_true_canon_5acts": {
            "visited_scenes": len(st_true.visited_scenes),
            "final_scene": st_true.current_scene_id,
            "completed_quests": len(st_true.completed_quests),
            "unlocked_achievements": ach_true["total_unlocked"],
            "has_mythic_chain": "ach_campaign_heir_of_first_spark" in st_true.unlocked_achievements,
            "final_endings_unlocked": [e for e in endings_true if e.startswith("end_final_")],
        },
        "playthrough_dark_taboo_5acts": {
            "visited_scenes": len(st_dark.visited_scenes),
            "final_scene": st_dark.current_scene_id,
            "completed_quests": len(st_dark.completed_quests),
            "unlocked_achievements": ach_dark["total_unlocked"],
            "has_ashen_crown_ach": "ach_act5_ashen_crown_sovereign" in st_dark.unlocked_achievements,
            "final_endings_unlocked": [e for e in endings_dark if e.startswith("end_final_")],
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
