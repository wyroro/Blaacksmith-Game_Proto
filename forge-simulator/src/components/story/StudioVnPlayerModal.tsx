import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Compass, RotateCcw, Sparkles, X } from 'lucide-react';
import type { RaceId } from '../../types/forge';
import { getBlacksmithPoseUrl } from '../../utils/assetIcons';
import { evalAllVnConditions } from '../../utils/gameRules';
import { RuneterraButton, RuneterraKeywordPill } from '../ui/RuneterraPrimitives';

interface VnDialogue {
  dialogue_id: string;
  line_order: number;
  speaker_type: 'narrator' | 'player' | 'character';
  character_id: string | null;
  expression: string | null;
  text: string;
  conditions: string[];
}

interface VnChoice {
  choice_id: string;
  choice_order: number;
  prompt_text: string;
  sublabel: string;
  next_scene_id: string | null;
  route_id: string | null;
  conditions: string[];
  flags_delta: Record<string, string | number | boolean>;
  relationship_deltas: Record<string, number>;
  consequences: string[];
}

interface VnScene {
  scene_id: string;
  chapter_id: string;
  title: string;
  scene_kind: string;
  background_ref: string | null;
  narration: string;
  next_scene_id: string | null;
  sprites: Array<{ character_id: string; position?: string; expression?: string }>;
  flags_set: Array<{ key: string; value: string | number | boolean }>;
  dialogues: VnDialogue[];
  choices: VnChoice[];
}

interface VnChapter {
  chapter_id: string;
  chapter_code: string;
  title: string;
  scenes: VnScene[];
}

interface VnArc {
  arc_id: string;
  title: string;
  arc_kind: string;
  sequence_order: number;
  chapters: VnChapter[];
}

interface VnCharacter {
  character_id: string;
  name: string;
  role: string;
  sprite_manifest?: { portrait?: string };
}

interface VnEnding {
  ending_id: string;
  title: string;
  ending_kind: string;
  conditions: string[];
  epilogue_summary: string;
  scene_id: string | null;
}

interface VnBundle {
  meta: { project_name: string; version: string; exported_at: string };
  characters: VnCharacter[];
  story: {
    arcs: VnArc[];
    story_flags: Array<{ flag_key: string; default_value: string | number | boolean }>;
    routes: Array<{ route_id: string; name: string }>;
    endings: VnEnding[];
  };
  quests: Array<{ quest_id: string; title: string }>;
  achievements: Array<{ achievement_id: string; name: string }>;
}

interface VnPlayState {
  currentSceneId: string;
  activeRouteId: string | null;
  flags: Record<string, string | number | boolean>;
  relationships: Record<string, number>;
  visitedScenes: string[];
  lastConsequences: string[];
}

const SAVE_KEY = 'khor_vael_studio_vn_save_v1';

function toPublicUrl(ref: string | null | undefined): string | null {
  if (!ref) return null;
  let cleaned = ref.replace(/^forge-simulator\/public\//i, '').replace(/^\/+/, '');
  const legacyMap: Record<string, string> = {
    'assets/npcs/borin.png': 'assets/npcs/borin-anvil-heart-kael.png',
    'assets/npcs/unit00.png': 'assets/npcs/unit-00-the-clockwork-heretic.png',
    'assets/npcs/magnar.png': 'assets/npcs/magnar-iron-lung.png',
    'assets/npcs/lyraen.png': 'assets/npcs/lyraen-of-the-spire.png',
    'assets/npcs/nerissa.png': 'assets/npcs/nerissa-of-the-atoll.png',
    'assets/npcs/vaelen.png': 'assets/npcs/vaelen-the-fractured-null.png',
    'assets/npcs/valkor.png': 'assets/npcs/valkor-the-first-smith.png',
    'assets/videos/House.mp4': 'assets/videos/scene-home.mp4',
    'assets/videos/Forge.mp4': 'assets/videos/scene-forge.mp4',
    'assets/videos/Merchant.mp4': 'assets/videos/scene-merchant.mp4',
    'assets/videos/Mine.mp4': 'assets/videos/scene-mining.mp4',
  };
  if (legacyMap[cleaned]) cleaned = legacyMap[cleaned];
  return `/${cleaned}`;
}

function resolveSceneBackdrop(scene: VnScene | null): { kind: 'video' | 'image'; url: string } {
  if (!scene) return { kind: 'video', url: '/assets/videos/scene-home.mp4' };
  const key = `${scene.scene_id} ${scene.title} ${scene.narration}`.toLowerCase();
  if (key.includes('akashic') || key.includes('astral') || key.includes('constellation') || key.includes('valkor') || key.includes('scn_05_') || key.includes('scn_04_01')) {
    return { kind: 'image', url: '/assets/zones/bg-fractured-starfall-abyss.jpg' };
  }
  if (key.includes('atoll') || key.includes('abyss') || key.includes('spire') || key.includes('shroud') || key.includes('violin')) {
    return { kind: 'image', url: '/assets/zones/bg-abyssal-spire-trench.jpg' };
  }
  if (key.includes('kawah') || key.includes('cinder') || key.includes('valkaros_siege') || key.includes('scn_02_02') || key.includes('scn_02_05')) {
    return { kind: 'image', url: '/assets/zones/bg-deep-basalt.jpg' };
  }
  if (key.includes('summit') || key.includes('rebellion') || key.includes('relay')) {
    return { kind: 'image', url: '/assets/zones/bg-volcanic-rift.jpg' };
  }
  if (key.includes('ferrum_caverns')) {
    return { kind: 'image', url: '/assets/zones/bg-iron-cavern.jpg' };
  }
  if (key.includes('thunder_crisis')) {
    return { kind: 'image', url: '/assets/zones/bg-copper-vein.jpg' };
  }
  const url = toPublicUrl(scene.background_ref) ?? '/assets/videos/scene-home.mp4';
  return { kind: url.endsWith('.mp4') ? 'video' : 'image', url };
}

function applySceneEntry(scene: VnScene, prev: VnPlayState): VnPlayState {
  const nextFlags = { ...prev.flags };
  for (const fe of scene.flags_set ?? []) {
    if (fe && fe.key) nextFlags[fe.key] = fe.value;
  }
  const visited = prev.visitedScenes.includes(scene.scene_id)
    ? prev.visitedScenes
    : [...prev.visitedScenes, scene.scene_id];
  return {
    ...prev,
    currentSceneId: scene.scene_id,
    flags: nextFlags,
    visitedScenes: visited,
  };
}

interface StudioVnPlayerModalProps {
  open: boolean;
  onClose: () => void;
}

export const StudioVnPlayerModal: React.FC<StudioVnPlayerModalProps> = ({ open, onClose }) => {
  const [bundle, setBundle] = useState<VnBundle | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [playState, setPlayState] = useState<VnPlayState | null>(null);
  const [showPrelude, setShowPrelude] = useState<boolean>(true);

  useEffect(() => {
    if (!open || bundle) return;
    fetch('/data/vn_campaign.json?v=2', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: VnBundle) => setBundle(data))
      .catch((err) => setLoadErr(String(err)));
  }, [open, bundle]);

  const { sceneMap, chapterMap, charMap, firstSceneId } = useMemo(() => {
    const sMap = new Map<string, VnScene>();
    const cMap = new Map<string, { arc: VnArc; chapter: VnChapter }>();
    const chMap = new Map<string, VnCharacter>();
    let firstId = 'scn_01_00_fracture_toll';
    if (bundle) {
      for (const ch of bundle.characters) chMap.set(ch.character_id, ch);
      const sortedArcs = [...bundle.story.arcs].sort((a, b) => a.sequence_order - b.sequence_order);
      for (const arc of sortedArcs) {
        for (const chap of arc.chapters) {
          cMap.set(chap.chapter_id, { arc, chapter: chap });
          for (const sc of chap.scenes) {
            sMap.set(sc.scene_id, sc);
          }
        }
      }
      if (!sMap.has(firstId) && sMap.size > 0) {
        firstId = Array.from(sMap.keys())[0];
      }
    }
    return { sceneMap: sMap, chapterMap: cMap, charMap: chMap, firstSceneId: firstId };
  }, [bundle]);

  const buildFreshState = (targetSceneId: string): VnPlayState => {
    const defaultFlags: Record<string, string | number | boolean> = {};
    for (const f of bundle?.story.story_flags ?? []) {
      defaultFlags[f.flag_key] = f.default_value;
    }
    const base: VnPlayState = {
      currentSceneId: targetSceneId,
      activeRouteId: null,
      flags: defaultFlags,
      relationships: {},
      visitedScenes: [],
      lastConsequences: [],
    };
    const sc = sceneMap.get(targetSceneId);
    return sc ? applySceneEntry(sc, base) : base;
  };

  useEffect(() => {
    if (!bundle || playState) return;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VnPlayState;
        if (parsed.currentSceneId && sceneMap.has(parsed.currentSceneId)) {
          setPlayState(parsed);
          return;
        }
      }
    } catch {
      // ignore corrupted save
    }
    setPlayState(buildFreshState(firstSceneId));
  }, [bundle, playState, sceneMap, firstSceneId]);

  useEffect(() => {
    if (playState) {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(playState));
      } catch {
        // ignore storage quota
      }
    }
  }, [playState]);

  if (!open) return null;

  const currentScene = playState ? sceneMap.get(playState.currentSceneId) ?? null : null;
  const ctx = currentScene ? chapterMap.get(currentScene.chapter_id) ?? null : null;
  const visibleDialogues =
    currentScene && playState
      ? currentScene.dialogues.filter((d) => evalAllVnConditions(d.conditions, playState))
      : [];
  const visibleChoices =
    currentScene && playState
      ? currentScene.choices.filter((c) => evalAllVnConditions(c.conditions, playState))
      : [];

  const unlockedEndings =
    bundle && playState
      ? bundle.story.endings.filter((e) => evalAllVnConditions(e.conditions, playState))
      : [];

  const activeRouteName =
    bundle && playState?.activeRouteId
      ? bundle.story.routes.find((r) => r.route_id === playState.activeRouteId)?.name ??
        playState.activeRouteId
      : 'Uncommitted';

  const backdrop = resolveSceneBackdrop(currentScene);
  const leadSpriteId =
    currentScene?.sprites?.[0]?.character_id ??
    visibleDialogues.find((d) => d.character_id)?.character_id ??
    null;
  const leadChar = leadSpriteId ? charMap.get(leadSpriteId) ?? null : null;
  const resolveProtagonistRace = (): RaceId => {
    const raw = String(playState?.flags?.origin_race ?? 'human');
    if (raw === 'construct') return 'kineti_construct';
    if (
      raw === 'ferrok_kin' ||
      raw === 'aethel_born' ||
      raw === 'kineti_construct' ||
      raw === 'pelagian' ||
      raw === 'star_scarred'
    ) {
      return raw;
    }
    return 'human';
  };
  const portraitUrl =
    leadSpriteId === 'char_apprentice_protagonist'
      ? getBlacksmithPoseUrl(resolveProtagonistRace(), 'forging')
      : toPublicUrl(leadChar?.sprite_manifest?.portrait);

  const handleChoose = (choice: VnChoice) => {
    if (!playState) return;
    const nextFlags = { ...playState.flags };
    for (const [k, v] of Object.entries(choice.flags_delta ?? {})) {
      nextFlags[k] = v;
    }
    const nextRels = { ...playState.relationships };
    for (const [cid, delta] of Object.entries(choice.relationship_deltas ?? {})) {
      nextRels[cid] = (nextRels[cid] ?? 0) + Number(delta);
    }
    let nextState: VnPlayState = {
      ...playState,
      flags: nextFlags,
      relationships: nextRels,
      activeRouteId: choice.route_id ?? playState.activeRouteId,
      lastConsequences: choice.consequences ?? [],
    };
    if (choice.next_scene_id) {
      const target = sceneMap.get(choice.next_scene_id);
      if (target) nextState = applySceneEntry(target, nextState);
    }
    setPlayState(nextState);
  };

  const handleContinue = () => {
    if (!playState || !currentScene?.next_scene_id) return;
    const target = sceneMap.get(currentScene.next_scene_id);
    if (target) {
      setPlayState(applySceneEntry(target, { ...playState, lastConsequences: [] }));
    }
  };

  const handleJumpArc = (arc: VnArc) => {
    const sc = arc.chapters[0]?.scenes[0];
    if (!sc || !playState) return;
    setShowPrelude(true);
    setPlayState(applySceneEntry(sc, { ...playState, lastConsequences: [`Entered ${arc.title}`] }));
  };

  const handleReset = () => {
    const fresh = buildFreshState(firstSceneId);
    setShowPrelude(true);
    setPlayState(fresh);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5">
      <div className="relative w-full max-w-6xl h-[90vh] flex flex-col rounded-xl border border-[#C8AA6E]/45 bg-[#090d14] shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Full-Bleed Scene Background (Zone Art or Ambient Video) */}
        {backdrop.kind === 'video' ? (
          <video
            key={backdrop.url}
            src={backdrop.url}
            autoPlay
            loop
            muted
            playsInline
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-40"
          />
        ) : (
          <img
            key={backdrop.url}
            src={backdrop.url}
            alt={currentScene?.title ?? 'Khor-Vael Scene'}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-45"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090d14]/75 via-[#090d14]/45 to-[#090d14]/95" />

        {/* Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#C8AA6E]/30 bg-[#0b111b]/90">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#f2cf83]" />
            <div>
              <div className="font-display text-sm tracking-wider text-[#F0E6D2]">
                ANTIGRAVITY VN CHRONICLE — STUDIO EDITION
              </div>
              <div className="text-[11px] text-[#A09B8C]">
                {ctx
                  ? `${ctx.arc.title} · ${ctx.chapter.chapter_code}: ${ctx.chapter.title}`
                  : 'Loading exported 10-Arc Khor-Vael narrative bundle...'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {bundle && (
              <RuneterraKeywordPill tone="gold">
                {bundle.story.arcs.length} ARCS · {sceneMap.size} SCENES
              </RuneterraKeywordPill>
            )}
            <RuneterraButton variant="obsidian" size="sm" onClick={handleReset}>
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </RuneterraButton>
            <RuneterraButton variant="obsidian" size="sm" onClick={onClose}>
              <X className="w-4 h-4" /> Close
            </RuneterraButton>
          </div>
        </div>

        {/* Arc Quick-Jump Strip (5 Main Acts + 5 Character Bond Side Stories) */}
        {bundle && (
          <div className="relative z-10 flex items-center gap-1.5 overflow-x-auto px-4 py-2 border-b border-[#C8AA6E]/20 bg-[#0a0f18]/80 rt-scroll">
            {[...bundle.story.arcs]
              .sort((a, b) => a.sequence_order - b.sequence_order)
              .map((arc) => {
                const isActive = ctx?.arc.arc_id === arc.arc_id;
                const shortLabel =
                  arc.arc_kind === 'main'
                    ? `ACT ${arc.sequence_order}`
                    : `BOND: ${arc.title.replace(/^Side Story:\s*/i, '').split(' ')[0]}`;
                return (
                  <button
                    key={arc.arc_id}
                    type="button"
                    onClick={() => handleJumpArc(arc)}
                    className={`shrink-0 px-2.5 py-1 rounded text-[10.5px] font-semibold tracking-wide border transition cursor-pointer ${
                      isActive
                        ? 'bg-[#C8AA6E]/25 border-[#f2cf83] text-[#f2cf83]'
                        : 'bg-[#111827]/70 border-[#C8AA6E]/20 text-[#A09B8C] hover:border-[#C8AA6E]/55 hover:text-[#F0E6D2]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
          </div>
        )}

        {/* Main Body */}
        <div className="relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden">
          {loadErr ? (
            <div className="lg:col-span-12 text-red-400 text-sm p-4">
              Failed to load Studio VN Campaign (`/data/vn_campaign.json`): {loadErr}
            </div>
          ) : !currentScene || !playState ? (
            <div className="lg:col-span-12 text-[#A09B8C] text-sm p-4">
              Loading Chronicle of the Fractured Spark...
            </div>
          ) : showPrelude ? (
            <div className="lg:col-span-12 flex flex-col items-center justify-center text-center p-6 animate-step-enter">
              <div className="max-w-2xl w-full p-6 sm:p-8 rounded-xl border border-[#C8AA6E]/55 bg-[#080c15]/82 backdrop-blur-sm shadow-[0_20px_60px_rgba(0,0,0,0.85)] space-y-4">
                <img
                  src="/assets/branding/khor-vael-logo.png"
                  alt="KHOR-VAEL: The Tempered Realm"
                  className="mx-auto h-20 sm:h-24 w-auto object-contain drop-shadow-[0_6px_22px_rgba(242,207,131,0.35)]"
                />
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-[#C8AA6E]/45 bg-[#1b140b]/90 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#f2cf83]">
                  <span>✦ {ctx?.arc.title ?? 'CHRONICLE'}</span>
                  <span>·</span>
                  <span>{ctx?.chapter.chapter_code ?? 'PROLOGUE'}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wider uppercase text-[#fff3d1]">
                  {currentScene.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#e6dec9] italic border-y border-[#C8AA6E]/25 py-4">
                  “{currentScene.narration}”
                </p>
                <div className="pt-1 flex justify-center">
                  <RuneterraButton variant="gold" size="md" onClick={() => setShowPrelude(false)}>
                    ENTER VISUAL NOVEL SCENE <ChevronRight className="w-4 h-4" />
                  </RuneterraButton>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Stage + Narrative + Choices */}
              <div className="lg:col-span-8 flex flex-col min-h-0 gap-3 overflow-y-auto rt-scroll pr-1">
                <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-lg border border-[#C8AA6E]/30 bg-[#0d1421]/85">
                  {portraitUrl && (
                    <div className="relative shrink-0 w-28 h-28 flex items-center justify-center">
                      <div className="absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(242,207,131,0.32),transparent_70%)]" />
                      <img
                        src={portraitUrl}
                        alt={leadChar?.name ?? 'Character'}
                        className="relative w-28 h-28 object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-display text-base text-[#f2cf83]">{currentScene.title}</span>
                      <RuneterraKeywordPill tone="teal">{currentScene.scene_kind}</RuneterraKeywordPill>
                    </div>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-[#d7d0be] italic">
                      {currentScene.narration}
                    </p>
                  </div>
                </div>

                {/* Dialogues */}
                <div className="flex flex-col gap-2">
                  {visibleDialogues.map((d) => {
                    const speaker = d.character_id ? charMap.get(d.character_id) : null;
                    const speakerLabel =
                      speaker?.name ?? (d.speaker_type === 'player' ? 'The Apprentice (Thought)' : 'Chronicle');
                    return (
                      <div
                        key={d.dialogue_id}
                        className="p-3 rounded-lg border border-[#C8AA6E]/20 bg-[#101826]/90"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold tracking-wide text-[#f2cf83]">
                            {speakerLabel}
                          </span>
                          {d.expression && (
                            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#0AC8B9]/15 text-[#0AC8B9]">
                              {d.expression}
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] leading-relaxed text-[#F0E6D2]">{d.text}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Consequence toast */}
                {playState.lastConsequences.length > 0 && (
                  <div className="px-3 py-2 rounded border border-[#0AC8B9]/35 bg-[#0AC8B9]/10 text-[11.5px] text-[#7ee8df]">
                    <Sparkles className="w-3.5 h-3.5 inline mr-1.5" />
                    {playState.lastConsequences.join(' · ')}
                  </div>
                )}

                {/* Choices or Continue */}
                <div className="flex flex-col gap-2 pt-1">
                  {visibleChoices.length > 0 ? (
                    visibleChoices.map((c) => (
                      <button
                        key={c.choice_id}
                        type="button"
                        onClick={() => handleChoose(c)}
                        className="text-left p-3 rounded-lg border border-[#C8AA6E]/45 bg-[#161f30]/95 hover:bg-[#222d42] hover:border-[#f2cf83] transition cursor-pointer"
                      >
                        <div className="text-[13px] font-semibold text-[#F0E6D2] flex items-center justify-between gap-2">
                          <span>{c.prompt_text}</span>
                          <ChevronRight className="w-4 h-4 shrink-0 text-[#f2cf83]" />
                        </div>
                        {c.sublabel && (
                          <div className="text-[11px] text-[#A09B8C] mt-0.5">{c.sublabel}</div>
                        )}
                      </button>
                    ))
                  ) : currentScene.next_scene_id ? (
                    <RuneterraButton variant="gold" size="md" onClick={handleContinue}>
                      Continue Chronicle <ChevronRight className="w-4 h-4" />
                    </RuneterraButton>
                  ) : (
                    <div className="p-3 rounded-lg border border-[#f2cf83]/50 bg-[#f2cf83]/10 text-xs text-[#f2cf83]">
                      End of Arc reached. Use the top bar to jump into a Character Bond Side Story or click Reset to explore another Canonical Ending!
                    </div>
                  )}
                </div>
              </div>

              {/* Right Sidebar: Live Persistent Ledger */}
              <div className="lg:col-span-4 flex flex-col gap-3 min-h-0 overflow-y-auto rt-scroll">
                <div className="p-3 rounded-lg border border-[#C8AA6E]/25 bg-[#0c121e]/90">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#f2cf83] mb-2">
                    <Compass className="w-3.5 h-3.5" /> ACTIVE TRAJECTORY
                  </div>
                  <div className="text-xs text-[#F0E6D2] font-semibold">{activeRouteName}</div>
                  <div className="text-[11px] text-[#A09B8C] mt-1">
                    Scenes Visited: {playState.visitedScenes.length} / {sceneMap.size}
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-[#C8AA6E]/25 bg-[#0c121e]/90">
                  <div className="text-xs font-bold text-[#f2cf83] mb-2">NPC RELATIONSHIPS</div>
                  {Object.keys(playState.relationships).length === 0 ? (
                    <div className="text-[11px] text-[#A09B8C]">Make choices to build bonds with Khor-Vael's Masters.</div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {Object.entries(playState.relationships)
                        .sort((a, b) => b[1] - a[1])
                        .map(([cid, score]) => (
                          <div key={cid} className="flex justify-between text-xs">
                            <span className="text-[#d7d0be] truncate pr-2">
                              {charMap.get(cid)?.name ?? cid}
                            </span>
                            <span
                              className={`font-mono-num font-bold ${
                                score >= 0 ? 'text-[#0AC8B9]' : 'text-red-400'
                              }`}
                            >
                              {score >= 0 ? `+${score}` : score}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-lg border border-[#C8AA6E]/25 bg-[#0c121e]/90">
                  <div className="text-xs font-bold text-[#f2cf83] mb-2">
                    UNLOCKED ENDINGS ({unlockedEndings.length})
                  </div>
                  {unlockedEndings.length === 0 ? (
                    <div className="text-[11px] text-[#A09B8C]">
                      Play through the 5 Acts to unlock Milestone & Final Canonical Endings.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {unlockedEndings.map((e) => (
                        <div
                          key={e.ending_id}
                          className="p-2 rounded border border-[#f2cf83]/35 bg-[#f2cf83]/10 text-[11px] text-[#f2cf83]"
                        >
                          <div className="font-bold">{e.title}</div>
                          <div className="text-[#d7d0be] mt-0.5">{e.epilogue_summary}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-lg border border-[#C8AA6E]/25 bg-[#0c121e]/90">
                  <div className="text-xs font-bold text-[#f2cf83] mb-1.5">KEY STORY FLAGS</div>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(playState.flags)
                      .filter(([, v]) => v !== false && v !== 'none' && v !== 0 && v !== 'unforged')
                      .slice(0, 14)
                      .map(([k, v]) => (
                        <span
                          key={k}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#182235] border border-[#C8AA6E]/25 text-[#d7d0be]"
                        >
                          {k}={String(v)}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
