import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  getChapterIntroLines,
  NPC_CAST_META,
  STORY_ENDING_META,
  type StoryChapterDef,
  type StoryChoiceOption,
  type StoryDialogueLine,
  type StoryEndingId,
  type StoryNpcKey,
  type StoryObjectiveEval,
} from '../../data/storyCampaign';
import type { RaceId } from '../../types/forge';
import { getBlacksmithPoseUrl } from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import { getRaceDefinition } from '../../utils/metallurgyMath';
import { RuneterraButton, RuneterraKeywordPill } from '../ui/RuneterraPrimitives';

export type StoryModalMode = 'intro' | 'complete';

function resolveChapterBackdrop(chapter: StoryChapterDef): {
  kind: 'video' | 'image';
  url: string;
} {
  const loc = `${chapter.id} ${chapter.locationLabel} ${chapter.title}`.toLowerCase();
  if (loc.includes('akashic') || loc.includes('starfall') || loc.includes('astral') || chapter.act === 5) {
    return { kind: 'image', url: '/assets/zones/bg-fractured-starfall-abyss.jpg' };
  }
  if (loc.includes('atol') || loc.includes('trench') || loc.includes('spire') || loc.includes('palung')) {
    return { kind: 'image', url: '/assets/zones/bg-abyssal-spire-trench.jpg' };
  }
  if (loc.includes('kawah') || loc.includes('cinder') || loc.includes('basalt') || chapter.act === 2) {
    return { kind: 'image', url: '/assets/zones/bg-deep-basalt.jpg' };
  }
  if (loc.includes('val-karos') || loc.includes('caldera') || loc.includes('summit') || chapter.act === 3) {
    return { kind: 'image', url: '/assets/zones/bg-volcanic-rift.jpg' };
  }
  if (loc.includes('cavern') || loc.includes('ferrum')) {
    return { kind: 'image', url: '/assets/zones/bg-iron-cavern.jpg' };
  }
  if (loc.includes('thunder') || loc.includes('ridge')) {
    return { kind: 'image', url: '/assets/zones/bg-copper-vein.jpg' };
  }
  if (chapter.act === 4) {
    return { kind: 'image', url: '/assets/zones/bg-glacier-meteor-ridge.jpg' };
  }
  return { kind: 'video', url: '/assets/videos/scene-home.mp4' };
}

interface StoryDialogueModalProps {
  open: boolean;
  mode: StoryModalMode;
  chapter: StoryChapterDef;
  playerRace: RaceId;
  objectiveEval: StoryObjectiveEval;
  existingChoiceId?: string;
  endingUnlocked: StoryEndingId | null;
  onClose: () => void;
  onIntroFinished: (chapterId: string) => void;
  onSelectChoice: (choiceKey: string, option: StoryChoiceOption) => void;
  onClaimCompletion: (chapterId: string) => void;
  onNavigateHint: (tab: StoryChapterDef['objectiveHintTab']) => void;
}

/**
 * Cinematic Dark-Fantasy RPG Narrative & Dialogue Overlay (100% Khor-Vael Obsidian & Gold)
 * - Split foreground stage: Player's actual Race Sprite (left) vs Speaking NPC Bust Portrait (right)
 * - Typewriter narration/dialogue with instant [SPACE]/Click reveal & advance
 * - Branching moral/philosophical choices with live reward feedback & Ending Epilogue
 */
export const StoryDialogueModal: React.FC<StoryDialogueModalProps> = ({
  open,
  mode,
  chapter,
  playerRace,
  objectiveEval,
  existingChoiceId,
  endingUnlocked,
  onClose,
  onIntroFinished,
  onSelectChoice,
  onClaimCompletion,
  onNavigateHint,
}) => {
  const raceDef = getRaceDefinition(playerRace);
  const baseLines = useMemo<StoryDialogueLine[]>(() => {
    if (mode === 'complete') {
      return chapter.completionLines;
    }
    return getChapterIntroLines(chapter, playerRace);
  }, [chapter, mode, playerRace]);

  const [phase, setPhase] = useState<'prelude' | 'lines' | 'choice' | 'reply' | 'summary'>('prelude');
  const [lineIdx, setLineIdx] = useState(0);
  const [replyLines, setReplyLines] = useState<StoryDialogueLine[]>([]);
  const [chosenOption, setChosenOption] = useState<StoryChoiceOption | null>(null);
  const [visibleChars, setVisibleChars] = useState(0);

  // Reset modal flow whenever opened for a chapter/mode
  useEffect(() => {
    if (!open) return;
    setPhase(mode === 'intro' ? 'prelude' : 'lines');
    setLineIdx(0);
    setReplyLines([]);
    setChosenOption(null);
    setVisibleChars(0);
  }, [open, chapter.id, mode]);

  const activeSequence = phase === 'reply' ? replyLines : baseLines;
  const currentLine: StoryDialogueLine | null =
    phase === 'lines' || phase === 'reply'
      ? activeSequence[lineIdx] ?? activeSequence[activeSequence.length - 1] ?? null
      : null;

  const fullText = currentLine?.text ?? '';
  const isTyping = (phase === 'lines' || phase === 'reply') && visibleChars < fullText.length;

  // Typewriter reveal loop
  useEffect(() => {
    if (!open || !currentLine) return;
    setVisibleChars(0);
    let count = 0;
    const step = fullText.length > 160 ? 3 : 2;
    const id = window.setInterval(() => {
      count += step;
      if (count >= fullText.length) {
        setVisibleChars(fullText.length);
        window.clearInterval(id);
      } else {
        setVisibleChars(count);
      }
    }, 18);
    return () => window.clearInterval(id);
  }, [open, chapter.id, mode, phase, lineIdx, fullText, currentLine]);

  // Track last-spoken NPC so their portrait stays visible during player/narrator beats
  const activeNpcId: StoryNpcKey = useMemo(() => {
    if (currentLine?.speaker === 'npc' && currentLine.npcId) {
      return currentLine.npcId;
    }
    // Look backwards in current sequence for most recent NPC speaker
    for (let i = Math.min(lineIdx, activeSequence.length - 1); i >= 0; i--) {
      const l = activeSequence[i];
      if (l?.speaker === 'npc' && l.npcId) return l.npcId;
    }
    return chapter.featuredNpcId;
  }, [currentLine, lineIdx, activeSequence, chapter.featuredNpcId]);

  const npcMeta = NPC_CAST_META[activeNpcId];

  const handleAdvance = () => {
    if (phase === 'prelude') {
      forgeAudio.playUiFoley('tick');
      setPhase('lines');
      return;
    }
    if (phase === 'choice' || phase === 'summary') return;

    if (isTyping) {
      setVisibleChars(fullText.length);
      return;
    }

    forgeAudio.playUiFoley('tick');

    if (phase === 'lines') {
      if (lineIdx + 1 < baseLines.length) {
        setLineIdx((i) => i + 1);
        return;
      }
      // Finished intro/completion lines
      if (mode === 'intro') {
        onIntroFinished(chapter.id);
        if (chapter.choice && !existingChoiceId) {
          setPhase('choice');
          return;
        }
      }
      setPhase('summary');
      return;
    }

    if (phase === 'reply') {
      if (lineIdx + 1 < replyLines.length) {
        setLineIdx((i) => i + 1);
        return;
      }
      setPhase('summary');
    }
  };

  const handlePickOption = (opt: StoryChoiceOption) => {
    forgeAudio.playForgeComplete(false, true);
    setChosenOption(opt);
    onSelectChoice(chapter.choice!.choiceKey, opt);
    if (opt.replyLines.length > 0) {
      setReplyLines(opt.replyLines);
      setLineIdx(0);
      setPhase('reply');
    } else {
      setPhase('summary');
    }
  };

  const advanceRef = useRef(handleAdvance);
  advanceRef.current = handleAdvance;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // Bind global keyboard shortcuts once per modal open (no 55Hz listener churn during typing)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        closeRef.current();
      } else if (
        (e.code === 'Space' || e.code === 'Enter') &&
        (phaseRef.current === 'prelude' ||
          phaseRef.current === 'lines' ||
          phaseRef.current === 'reply')
      ) {
        e.preventDefault();
        advanceRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const speakerKind = currentLine?.speaker ?? 'narrator';
  const isPlayerSpeaking = speakerKind === 'player' && (phase === 'lines' || phase === 'reply');
  const isNpcSpeaking =
    (speakerKind === 'npc' && (phase === 'lines' || phase === 'reply')) || phase === 'choice';

  const activeEnding =
    chosenOption?.effect.endingId ?? (chapter.act === 5 ? endingUnlocked : null);
  const endingMeta = activeEnding ? STORY_ENDING_META[activeEnding] : null;

  const speakerNameLabel =
    speakerKind === 'player'
      ? `YOU · ${raceDef.name.toUpperCase()} SMITH`
      : speakerKind === 'npc'
      ? npcMeta.name.toUpperCase()
      : 'CHRONICLE NARRATOR';

  const speakerSubLabel =
    speakerKind === 'player'
      ? raceDef.epithet
      : speakerKind === 'npc'
      ? `${npcMeta.title} · ${npcMeta.faction}`
      : `${chapter.actTitle} · ${chapter.locationLabel}`;

  const backdrop = resolveChapterBackdrop(chapter);
  const openingNarration =
    baseLines.find((l) => l.speaker === 'narrator')?.text ?? chapter.subtitle;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Story Scene: ${chapter.title}`}
      className="fixed inset-0 z-[95] flex flex-col justify-between overflow-hidden select-none backdrop-blur-md"
      style={{
        backgroundColor: '#05070c',
      }}
    >
      {/* FULL-BLEED VISUAL NOVEL LOCATION BACKGROUND */}
      {backdrop.kind === 'video' ? (
        <video
          key={backdrop.url}
          src={backdrop.url}
          autoPlay
          loop
          muted
          playsInline
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55 transition-opacity duration-700"
        />
      ) : (
        <img
          key={backdrop.url}
          src={backdrop.url}
          alt={chapter.locationLabel}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55 transition-opacity duration-700"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(ellipse 65% 58% at 72% 44%, ${npcMeta.accentHex}24 0%, transparent 62%), linear-gradient(to bottom, rgba(6,8,12,0.72) 0%, rgba(6,8,12,0.42) 45%, rgba(5,7,12,0.94) 100%)`,
        }}
      />
      {/* TOP CHAPTER RIBBON */}
      <div className="relative z-20 px-5 pt-4 pb-2 flex items-center justify-between gap-4 border-b border-[#c8aa6e]/25 bg-[#090d14]/85">
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-2 py-0.5 bg-[#23190f] border border-[#c8aa6e]/70 font-display text-[10px] font-black tracking-[0.16em] text-[#f6dfaa] uppercase shrink-0">
            {chapter.chapterCode}
          </span>
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#f6dfaa] truncate">
              {chapter.actTitle} — {chapter.title}
            </div>
            <div className="font-mono-num text-[10px] text-[#baa78e] truncate">
              {chapter.locationLabel} · {mode === 'complete' ? 'CHAPTER RESOLUTION' : chapter.subtitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(phase === 'lines' || phase === 'reply') && (
            <button
              type="button"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                if (mode === 'intro') {
                  onIntroFinished(chapter.id);
                  if (chapter.choice && !existingChoiceId) {
                    setPhase('choice');
                    return;
                  }
                }
                setPhase('summary');
              }}
              className="px-2.5 py-1 border border-[#c8aa6e]/40 bg-[#0d121c] font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#d8c4a0] hover:border-[#f2cf83] hover:text-[#fff4d4] transition"
            >
              SKIP ⏭
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              onClose();
            }}
            title="Close Chronicle [ESC]"
            className="w-8 h-8 flex items-center justify-center border border-[#c8aa6e]/45 bg-[#0d121c] text-[#f2cf83] text-base leading-none hover:brightness-125 transition"
          >
            ×
          </button>
        </div>
      </div>

      {/* VISUAL NOVEL OPENING PRELUDE CURTAIN (Narasi Pembuka Bab di atas Background Penuh) */}
      {phase === 'prelude' ? (
        <div
          onClick={handleAdvance}
          className="relative z-20 flex-1 flex flex-col items-center justify-center px-6 text-center cursor-pointer animate-step-enter"
        >
          <div className="max-w-2xl w-full p-6 sm:p-8 border border-[#c8aa6e]/55 bg-[#070a12]/80 backdrop-blur-sm shadow-[0_24px_64px_rgba(0,0,0,0.85)] space-y-4">
            <img
              src="/assets/branding/khor-vael-logo.png"
              alt="KHOR-VAEL: The Tempered Realm"
              className="mx-auto h-20 sm:h-24 w-auto object-contain drop-shadow-[0_6px_22px_rgba(242,207,131,0.35)]"
            />
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-[#c8aa6e]/50 bg-[#1a130b]/90 font-mono-num text-[10.5px] tracking-[0.22em] uppercase text-[#f2cf83]">
              <span>✦ {chapter.actTitle}</span>
              <span>·</span>
              <span>{chapter.locationLabel}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-[0.12em] uppercase text-[#fff3d1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
              {chapter.title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#e8dfcc] italic border-y border-[#c8aa6e]/25 py-4">
              “{openingNarration}”
            </p>
            <div className="pt-1 flex justify-center">
              <RuneterraButton
                variant="gold"
                size="md"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdvance();
                }}
              >
                BEGIN VISUAL NOVEL SCENE → [SPACE]
              </RuneterraButton>
            </div>
          </div>
        </div>
      ) : (
      <>
      {/* MIDDLE PORTRAIT STAGE (Player Race Left vs Speaking NPC Bust Right) */}
      <div className="relative flex-1 min-h-0 w-full max-w-[1160px] mx-auto px-6 flex items-end justify-between pointer-events-none">
        {/* LEFT: PLAYER SMITH (Actual Selected Race Sprite!) */}
        <div
          className={`relative h-[88%] max-h-[430px] w-[260px] sm:w-[320px] flex items-end justify-center transition-all duration-400 ${
            isPlayerSpeaking
              ? 'opacity-100 scale-105 brightness-110'
              : speakerKind === 'narrator' && phase !== 'choice'
              ? 'opacity-45 scale-95 brightness-75'
              : 'opacity-55 scale-95 brightness-75'
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute bottom-10 w-[260px] h-[260px] rounded-full blur-2xl transition-opacity duration-400"
            style={{
              opacity: isPlayerSpeaking ? 0.45 : 0.12,
              background: 'radial-gradient(circle, rgba(242,207,131,0.75) 0%, transparent 72%)',
            }}
          />
          <img
            src={getBlacksmithPoseUrl(playerRace, 'forging')}
            alt={`Player ${raceDef.name}`}
            draggable={false}
            className="relative h-full w-auto object-contain object-bottom drop-shadow-[0_12px_28px_rgba(0,0,0,0.85)]"
          />
        </div>

        {/* CENTER AMBIENT WATERMARK DURING NARRATION */}
        {speakerKind === 'narrator' && phase === 'lines' && (
          <div className="hidden md:flex flex-col items-center justify-center self-center pb-10 opacity-45">
            <div className="font-display text-[11px] tracking-[0.38em] uppercase text-[#c8aa6e]">
              KHOR-VAEL CHRONICLE
            </div>
            <div className="w-28 h-[1px] mt-1.5 bg-gradient-to-r from-transparent via-[#c8aa6e] to-transparent" />
          </div>
        )}

        {/* RIGHT: SPEAKING NPC BUST PORTRAIT */}
        <div
          key={activeNpcId}
          className={`relative h-[84%] max-h-[390px] w-[260px] sm:w-[340px] flex items-end justify-center transition-all duration-400 animate-step-enter ${
            isNpcSpeaking
              ? 'opacity-100 scale-105 brightness-110'
              : 'opacity-50 scale-95 brightness-75'
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute bottom-8 w-[280px] h-[280px] rounded-full blur-2xl transition-opacity duration-400"
            style={{
              opacity: isNpcSpeaking ? 0.52 : 0.16,
              background: `radial-gradient(circle, ${npcMeta.accentHex}88 0%, transparent 72%)`,
            }}
          />
          <img
            src={npcMeta.portraitUrl}
            alt={npcMeta.name}
            draggable={false}
            className="relative h-[92%] w-auto object-contain object-bottom drop-shadow-[0_14px_30px_rgba(0,0,0,0.88)]"
          />
        </div>
      </div>

      {/* BOTTOM DIALOGUE / CHOICE / CHAPTER SUMMARY DOCK */}
      <div className="relative z-20 w-full max-w-[980px] mx-auto px-4 pb-5">
        {(phase === 'lines' || phase === 'reply') && currentLine && (
          <div
            onClick={handleAdvance}
            className="cursor-pointer border border-[#c8aa6e]/65 bg-[#090d14]/95 shadow-[0_18px_50px_rgba(0,0,0,0.9)] px-5 py-4 space-y-2.5 transition hover:border-[#f2cf83]"
          >
            {/* Speaker Nameplate */}
            <div className="flex items-center justify-between gap-3 border-b border-[#c8aa6e]/25 pb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rotate-45 shrink-0"
                  style={{
                    backgroundColor:
                      speakerKind === 'npc'
                        ? npcMeta.accentHex
                        : speakerKind === 'player'
                        ? '#f6dfaa'
                        : '#7beaf2',
                  }}
                />
                <span
                  className="font-display text-xs sm:text-sm font-black tracking-[0.14em] uppercase truncate"
                  style={{
                    color:
                      speakerKind === 'npc'
                        ? npcMeta.accentHex
                        : speakerKind === 'player'
                        ? '#f6dfaa'
                        : '#aef5fa',
                  }}
                >
                  {speakerNameLabel}
                </span>
                <span className="hidden sm:inline font-mono-num text-[10px] text-[#a09b8c] truncate">
                  — {speakerSubLabel}
                </span>
              </div>
              <span className="font-mono-num text-[10px] text-[#baa78e] shrink-0">
                {lineIdx + 1} / {activeSequence.length}
              </span>
            </div>

            {/* Dialogue / Narration Body */}
            <p
              className={`min-h-[68px] text-sm sm:text-[15px] leading-relaxed ${
                speakerKind === 'narrator'
                  ? 'italic text-[#dcd2c0]'
                  : 'text-[#f3ead8] font-medium'
              }`}
            >
              {speakerKind !== 'narrator' && '“'}
              {fullText.slice(0, visibleChars)}
              {speakerKind !== 'narrator' && !isTyping && '”'}
              {isTyping && (
                <span className="inline-block w-1.5 h-4 ml-1 bg-[#f2cf83] align-middle animate-pulse" />
              )}
            </p>

            {/* Footer Hint */}
            <div className="flex items-center justify-between pt-1 text-[10px] font-mono-num text-[#baa78e]">
              <span>
                {currentLine.mood === 'cosmic'
                  ? '✦ RESONANCE: AKASHIC ANVIL'
                  : currentLine.mood === 'ominous'
                  ? '⚠ TENSION RISING'
                  : '✦ KHOR-VAEL CHRONICLE'}
              </span>
              <span className="text-[#f2cf83] font-bold tracking-[0.12em] uppercase animate-pulse">
                {isTyping ? 'CLICK / [SPACE] REVEAL' : 'CLICK / [SPACE] CONTINUE ▸'}
              </span>
            </div>
          </div>
        )}

        {/* BRANCHING MORAL / PHILOSOPHICAL CHOICE PANEL */}
        {phase === 'choice' && chapter.choice && (
          <div className="border border-[#f2cf83]/75 bg-[#090d14]/95 shadow-[0_18px_50px_rgba(0,0,0,0.92)] p-4 sm:p-5 space-y-3 animate-step-enter">
            <div className="flex items-center justify-between gap-2 border-b border-[#c8aa6e]/30 pb-2">
              <div className="font-display text-xs sm:text-sm font-black tracking-[0.14em] uppercase text-[#f6dfaa]">
                ✦ DECISION POINT — {chapter.choice.prompt}
              </div>
              <RuneterraKeywordPill tone="gold">PERMANENT CHOICE</RuneterraKeywordPill>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {chapter.choice.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePickOption(opt)}
                  className="text-left p-3 border border-[#c8aa6e]/45 bg-[#101622]/95 hover:bg-[#1b1610] hover:border-[#f2cf83] transition space-y-1.5 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-[#f6dfaa] group-hover:text-white">
                      {opt.label}
                    </span>
                    <RuneterraKeywordPill tone={opt.tone}>{opt.consequenceTag}</RuneterraKeywordPill>
                  </div>
                  <p className="text-[11.5px] italic text-[#c7c0b0] leading-snug">
                    {opt.sublabel}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CHAPTER OBJECTIVE / COMPLETION / ENDING SUMMARY PANEL */}
        {phase === 'summary' && (
          <div className="border border-[#c8aa6e]/70 bg-[#090d14]/95 shadow-[0_18px_50px_rgba(0,0,0,0.92)] p-4 sm:p-5 space-y-3 animate-step-enter">
            {endingMeta ? (
              <div className="p-3 border border-[#fde047]/65 bg-[#181207]/90 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-black tracking-[0.15em] uppercase text-[#fde047]">
                    ✦ {endingMeta.title}
                  </span>
                  <RuneterraKeywordPill tone="gold">{endingMeta.badge}</RuneterraKeywordPill>
                </div>
                <div className="font-mono-num text-[10px] uppercase text-[#f2cf83]">
                  {endingMeta.subtitle}
                </div>
                <p className="text-xs text-[#ece2cf] leading-relaxed pt-1">{endingMeta.epilogue}</p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/25 pb-2">
                <div>
                  <div className="font-display text-xs sm:text-sm font-black tracking-[0.14em] uppercase text-[#f6dfaa]">
                    {mode === 'complete'
                      ? `CHAPTER ${chapter.chapterCode} COMPLETE`
                      : `ACTIVE OBJECTIVE · ${chapter.chapterCode}`}
                  </div>
                  <div className="font-mono-num text-[11px] text-[#dcd2c0] mt-0.5">
                    {chapter.objectiveLabel}
                  </div>
                </div>
                <RuneterraKeywordPill tone={objectiveEval.done ? 'teal' : 'amber'}>
                  {objectiveEval.progressLabel}
                </RuneterraKeywordPill>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#c8aa6e]">
                  {chosenOption ? 'CHOICE & CHAPTER REWARDS' : 'CHAPTER REWARD'}
                </div>
                <div className="font-mono-num text-xs font-bold text-[#7beaf2]">
                  {chapter.reward.summary}
                </div>
                {chosenOption && (
                  <div className="font-mono-num text-[10.5px] text-[#f2cf83]">
                    Decision Bonus: {chosenOption.effect.summary}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {objectiveEval.done ? (
                  <RuneterraButton
                    variant="gold"
                    size="md"
                    onClick={() => {
                      forgeAudio.playForgeComplete(false, true);
                      onClaimCompletion(chapter.id);
                    }}
                  >
                    <span>
                      {mode === 'complete'
                        ? 'CLAIM REWARD & ADVANCE →'
                        : 'COMPLETE CHAPTER & CLAIM →'}
                    </span>
                  </RuneterraButton>
                ) : (
                  <>
                    <RuneterraButton
                      variant="teal"
                      size="md"
                      onClick={() => {
                        forgeAudio.playUiFoley('tick');
                        onNavigateHint(chapter.objectiveHintTab);
                        onClose();
                      }}
                    >
                      <span>GO TO {chapter.objectiveHintTab.toUpperCase()} →</span>
                    </RuneterraButton>
                    <RuneterraButton
                      variant="obsidian"
                      size="md"
                      onClick={() => {
                        forgeAudio.playUiFoley('tick');
                        onClose();
                      }}
                    >
                      <span>CONTINUE PLAYING</span>
                    </RuneterraButton>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      </>
      )}
    </div>,
    document.body
  );
};
