"""Phase 4 Narrative & Visual Novel Engine tests: hierarchy, branching, persistent flags, relationships, routes, endings & false choices."""

from __future__ import annotations

from pathlib import Path

import pytest

from vn_studio.characters import CharacterManager
from vn_studio.db.connection import DatabaseManager
from vn_studio.models import KnowledgeStatus
from vn_studio.story import StoryEngine
from vn_studio.vn import VNRuntime


def _build_branching_vn_fixture(db: DatabaseManager) -> tuple[StoryEngine, CharacterManager, VNRuntime]:
    db.initialize()
    chars = CharacterManager(db)
    story = StoryEngine(db)
    vn = VNRuntime(db)

    chars.upsert_character(
        character_id="char_borin",
        name="Borin Anvil-Heart Kael",
        role="Grandmaster",
        race_or_origin="Human",
        voice_rules={"cadence": "warm, grounded, anvil metaphors"},
        classification=KnowledgeStatus.DRAFT,
    )
    chars.upsert_character(
        character_id="char_kaelen",
        name="Kaelen Vex",
        role="Shadow Broker",
        race_or_origin="Human",
        classification=KnowledgeStatus.PROPOSED,
    )
    chars.set_relationship("char_borin", "char_kaelen", relation_label="wary", affinity=-5)

    # Register story flags
    story.register_flag(flag_key="took_contraband", flag_type="boolean", default_value=False)
    story.register_flag(flag_key="kintsugi_oath", flag_type="boolean", default_value=False)
    story.register_flag(flag_key="suspicion", flag_type="integer", default_value=0)

    # Routes
    story.create_route(
        route_id="route_golden_seam",
        name="The Golden Seam",
        route_kind="main",
        lead_character_id="char_borin",
        required_flags=["kintsugi_oath"],
    )
    story.create_route(
        route_id="route_shadow_mint",
        name="The Shadow Mint",
        route_kind="faction",
        lead_character_id="char_kaelen",
        required_flags=["took_contraband"],
    )

    # Arc & Chapter
    arc_id = story.create_arc(
        arc_id="arc_act1",
        title="Act I: Embers Over Ash",
        arc_kind="main",
        foreshadowing=["Cracked heirloom anvil hums when the Hearth Star dims."],
    )
    ch_id = story.create_chapter(
        chapter_id="ch_1_1",
        arc_id=arc_id,
        chapter_code="I-1",
        title="Lantern at Midnight",
        timeline_marker="Era V · Day 1",
    )

    # Scene 1: Decision Hub
    story.create_scene(
        scene_id="scn_midnight_visit",
        chapter_id=ch_id,
        scene_order=1,
        title="The Midnight Lantern",
        background_ref="bg_outdoor_smithy_night",
        music_ref="Hearth_of_the_Artisan",
        narration="A brass lantern taps against your shutter.",
    )
    story.add_dialogue(
        scene_id="scn_midnight_visit",
        line_order=1,
        speaker_type="character",
        character_id="char_kaelen",
        expression="smirk",
        text="Tariffs doubled overnight. Take my unmarked iron crate?",
    )
    story.add_choice(
        choice_id="chc_refuse_honest",
        scene_id="scn_midnight_visit",
        choice_order=1,
        prompt_text="Refuse and swear the Kintsugi Oath",
        flags_delta={"kintsugi_oath": True, "took_contraband": False},
        relationship_deltas={"char_borin": 15, "char_kaelen": -5},
        consequences=["Borin trusts you with the Journeyman Seal."],
        next_scene_id="scn_dawn_reckoning",
        route_id="route_golden_seam",
    )
    story.add_choice(
        choice_id="chc_accept_crate",
        scene_id="scn_midnight_visit",
        choice_order=2,
        prompt_text="Accept the unmarked contraband crate",
        flags_delta={"took_contraband": True, "suspicion": "+25"},
        relationship_deltas={"char_borin": -10, "char_kaelen": 20},
        consequences=["Mint Inspectors begin watching your chimney."],
        next_scene_id="scn_dawn_reckoning",
        route_id="route_shadow_mint",
    )

    # Scene 2: Conditional Dialogue reacts to persistent choice!
    story.create_scene(
        scene_id="scn_dawn_reckoning",
        chapter_id=ch_id,
        scene_order=2,
        title="Dawn at the Anvil",
        background_ref="bg_home_hearth",
    )
    story.add_dialogue(
        scene_id="scn_dawn_reckoning",
        line_order=1,
        speaker_type="character",
        character_id="char_borin",
        conditions=["flag:kintsugi_oath==true", "rel:char_borin>=10"],
        text="Clean iron and clean conscience. Ready for the Kintsugi trial, kid?",
    )
    story.add_dialogue(
        scene_id="scn_dawn_reckoning",
        line_order=2,
        speaker_type="character",
        character_id="char_borin",
        conditions=["flag:took_contraband==true", "flag:suspicion>=20"],
        text="Where did those unmarked ingots come from? Val-Karos spies are already on the hill.",
    )

    # Hidden Secret Scene (requires suspicion >= 20)
    story.create_scene(
        scene_id="scn_hidden_vault",
        chapter_id=ch_id,
        scene_order=3,
        title="Back-Alley Smelter Vault",
        scene_kind="hidden",
        unlock_requirements=["flag:took_contraband==true", "flag:suspicion>=20"],
    )

    # Endings
    story.create_ending(
        ending_id="end_golden_seam",
        route_id="route_golden_seam",
        title="The Golden Seam",
        ending_kind="true",
        conditions=["flag:kintsugi_oath==true", "rel:char_borin>=10"],
        epilogue_summary="You mend the sky with living gold.",
    )
    story.create_ending(
        ending_id="end_ashen_crown",
        route_id="route_shadow_mint",
        title="The Ashen Crown",
        ending_kind="bad",
        conditions=["flag:took_contraband==true", "flag:suspicion>=20"],
        epilogue_summary="Forbidden fire crowns your forge.",
    )

    return story, chars, vn


def test_branching_playthroughs_persist_flags_relationships_conditional_dialogue_and_endings(
    tmp_path: Path,
) -> None:
    db = DatabaseManager(tmp_path / "vn.db")
    story, _, vn = _build_branching_vn_fixture(db)

    # Playthrough A: Honest Kintsugi Path
    state_a = vn.new_playthrough()
    s1 = vn.enter_scene("scn_midnight_visit", state_a)
    assert len(s1["choices"]) == 2
    res_a = vn.choose("chc_refuse_honest", state_a)
    assert res_a["active_route_id"] == "route_golden_seam"
    assert state_a.flags["kintsugi_oath"] is True
    assert state_a.relationships["char_borin"] == 15

    # Conditional dialogue shows ONLY Borin's praise line
    s2_a = res_a["next_scene"]
    assert len(s2_a["dialogues"]) == 1
    assert "Clean iron" in s2_a["dialogues"][0]["text"]

    # Hidden contraband scene must remain LOCKED on Honest Path
    with pytest.raises(PermissionError):
        vn.enter_scene("scn_hidden_vault", state_a)

    endings_a = {e["ending_id"]: e["unlocked"] for e in vn.evaluate_endings(state_a)}
    assert endings_a["end_golden_seam"] is True
    assert endings_a["end_ashen_crown"] is False

    # Playthrough B: Shadow Contraband Path
    state_b = vn.new_playthrough()
    vn.enter_scene("scn_midnight_visit", state_b)
    res_b = vn.choose("chc_accept_crate", state_b)
    assert res_b["active_route_id"] == "route_shadow_mint"
    assert state_b.flags["took_contraband"] is True
    assert state_b.flags["suspicion"] == 25
    assert state_b.relationships["char_kaelen"] == 20

    # Conditional dialogue shows ONLY Borin's warning line
    s2_b = res_b["next_scene"]
    assert len(s2_b["dialogues"]) == 1
    assert "unmarked ingots" in s2_b["dialogues"][0]["text"]

    # Hidden scene UNLOCKS on Shadow Path
    secret = vn.enter_scene("scn_hidden_vault", state_b)
    assert secret["scene_kind"] == "hidden"

    endings_b = {e["ending_id"]: e["unlocked"] for e in vn.evaluate_endings(state_b)}
    assert endings_b["end_ashen_crown"] is True
    assert endings_b["end_golden_seam"] is False

    # Full story tree structure check
    tree = story.get_story_tree()
    assert len(tree["arcs"]) == 1
    assert len(tree["arcs"][0]["chapters"]) == 1
    assert len(tree["arcs"][0]["chapters"][0]["scenes"]) == 3


def test_false_choice_detector_flags_identical_outcomes_unless_misdirection(tmp_path: Path) -> None:
    db = DatabaseManager(tmp_path / "false_choice.db")
    db.initialize()
    story = StoryEngine(db)
    arc_id = story.create_arc(arc_id="arc_fc", title="False Choice Test")
    ch_id = story.create_chapter(chapter_id="ch_fc", arc_id=arc_id, chapter_code="1", title="Test")
    story.create_scene(scene_id="scn_fc", chapter_id=ch_id, title="Trap Scene")
    story.create_scene(scene_id="scn_end", chapter_id=ch_id, title="Same Target")

    story.add_choice(
        choice_id="c1", scene_id="scn_fc", choice_order=1, prompt_text="Say Yes", next_scene_id="scn_end"
    )
    story.add_choice(
        choice_id="c2", scene_id="scn_fc", choice_order=2, prompt_text="Say No", next_scene_id="scn_end"
    )

    findings = story.detect_false_choices("scn_fc")
    assert len(findings) == 1
    assert set(findings[0]["choice_ids"]) == {"c1", "c2"}

    # Mark intentional narrative misdirection -> detector respects explicit intent
    story.add_choice(
        choice_id="c2",
        scene_id="scn_fc",
        choice_order=2,
        prompt_text="Say No",
        next_scene_id="scn_end",
        is_intentional_misdirection=True,
    )
    assert story.detect_false_choices("scn_fc") == []
