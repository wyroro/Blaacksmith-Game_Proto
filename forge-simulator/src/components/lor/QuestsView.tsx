import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { doesArmoryItemMatchQuest, type ArmoryItem, type DeliverableQuest } from '../../data/economyData';
import {
  evaluateProvingExpedition,
  PROVING_EXPEDITIONS,
  type ExpeditionLogEntry,
  type ProvingExpeditionDef,
} from '../../data/expeditionProving';
import {
  BREAKTHROUGH_TRIALS,
  doesArmoryItemPassTrial,
  type BreakthroughTrialDef,
  type LegendaryNpcEntry,
} from '../../data/phase3Data';
import {
  evaluateStoryObjective,
  NPC_CAST_META,
  STORY_CHAPTERS,
  STORY_ENDING_META,
  type StoryChapterDef,
} from '../../data/storyCampaign';
import { useGameStore } from '../../store/useGameStore';
import { getFormIconUrl, getNpcPortraitUrl } from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import type { StoryModalMode } from '../story/StoryDialogueModal';
import { StudioVnPlayerModal } from '../story/StudioVnPlayerModal';
import {
  RuneterraButton,
  RuneterraCard,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraProgressBar,
  RuneterraTabBar,
} from '../ui/RuneterraPrimitives';

interface QuestsViewProps {
  legendaryNpcs: LegendaryNpcEntry[];
  onGoToForge: () => void;
  onOpenStoryScene: (chapterId: string, mode: StoryModalMode) => void;
  onNavigateRoom: (tab: StoryChapterDef['objectiveHintTab']) => void;
}

type QuestBoardTab = 'story' | 'contracts' | 'expeditions' | 'trials';

export const QuestsView: React.FC<QuestsViewProps> = ({
  legendaryNpcs,
  onGoToForge,
  onOpenStoryScene,
  onNavigateRoom,
}) => {
  const {
    state,
    activeQuests,
    deliverQuest,
    runProvingExpedition,
    completeBreakthroughTrial,
  } = useGameStore();

  const [boardTab, setBoardTab] = useState<QuestBoardTab>('story');
  const [studioVnOpen, setStudioVnOpen] = useState<boolean>(false);
  const [selectedStoryId, setSelectedStoryId] = useState<string>(state.story.currentChapterId);
  const [selectedQuestId, setSelectedQuestId] = useState<string>(activeQuests[0]?.id ?? '');
  const [selectedExpeditionId, setSelectedExpeditionId] = useState<string>(
    PROVING_EXPEDITIONS[0].id
  );
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('');
  const [selectedTrialId, setSelectedTrialId] = useState<string>(BREAKTHROUGH_TRIALS[0].id);
  const [claimBanner, setClaimBanner] = useState<{
    tone: 'teal' | 'gold' | 'amber' | 'danger';
    headline: string;
    sublines?: string[];
  } | null>(null);
  const [latestExpeditionLog, setLatestExpeditionLog] = useState<ExpeditionLogEntry | null>(null);

  // 0. Story Mode Campaign evaluation
  const storySnap = useMemo(
    () => ({
      level: state.smith.level,
      sandboxUnlockAll: state.sandboxUnlockAll,
      forgedCount: state.forgedCount,
      learnedBlueprintIds: state.learnedBlueprintIds,
      sketchInsight: state.sketchInsight,
      renown: state.renown,
      completedTrialIds: state.completedTrialIds,
      recentExpeditionLogsCount: state.recentExpeditionLogs.length,
      totalOreAndIngotActivity: state.storyMineOrSmeltCount,
      armory: state.armory,
    }),
    [state]
  );

  const selectedStoryChapter =
    STORY_CHAPTERS.find((c) => c.id === selectedStoryId) ??
    STORY_CHAPTERS.find((c) => c.id === state.story.currentChapterId) ??
    STORY_CHAPTERS[0];
  const selectedStoryIdx = STORY_CHAPTERS.findIndex((c) => c.id === selectedStoryChapter.id);
  const currentStoryIdx = STORY_CHAPTERS.findIndex((c) => c.id === state.story.currentChapterId);
  const isSelectedStoryCompleted = state.story.completedChapterIds.includes(selectedStoryChapter.id);
  const isSelectedStoryLocked = !state.sandboxUnlockAll && selectedStoryIdx > currentStoryIdx;
  const selectedStoryEval = evaluateStoryObjective(selectedStoryChapter, storySnap);
  const activeStoryChapter =
    STORY_CHAPTERS.find((c) => c.id === state.story.currentChapterId) ?? STORY_CHAPTERS[0];
  const isCurrentStoryReady =
    !state.story.completedChapterIds.includes(activeStoryChapter.id) &&
    evaluateStoryObjective(activeStoryChapter, storySnap).done;

  // 1. Contracts state
  const selectedQuest =
    activeQuests.find((q) => q.id === selectedQuestId) ?? activeQuests[0] ?? null;
  const matchingSelected = selectedQuest
    ? state.armory.filter((a) => doesArmoryItemMatchQuest(a, selectedQuest))
    : [];

  // 2. Proving Grounds state
  const eligibleWeapons = useMemo(
    () => state.armory.filter((a) => a.grade !== 'SLAG'),
    [state.armory]
  );

  const selectedExpedition =
    PROVING_EXPEDITIONS.find((e) => e.id === selectedExpeditionId) ?? PROVING_EXPEDITIONS[0];
  const isExpeditionLevelLocked =
    !state.sandboxUnlockAll && state.smith.level < selectedExpedition.minLevel;

  const weaponEvaluations = useMemo(() => {
    return eligibleWeapons
      .map((item) => ({
        item,
        evalRes: evaluateProvingExpedition(item, selectedExpedition),
      }))
      .sort((a, b) => b.evalRes.tacticalScore - a.evalRes.tacticalScore);
  }, [eligibleWeapons, selectedExpedition]);

  const activeWeaponBundle =
    weaponEvaluations.find((w) => w.item.id === selectedWeaponId) ??
    weaponEvaluations[0] ??
    null;

  const readyExpeditionsCount = useMemo(() => {
    if (eligibleWeapons.length === 0) return 0;
    return PROVING_EXPEDITIONS.filter((exp) => {
      if (!state.sandboxUnlockAll && state.smith.level < exp.minLevel) return false;
      return eligibleWeapons.some(
        (w) => evaluateProvingExpedition(w, exp).tacticalScore >= 52
      );
    }).length;
  }, [eligibleWeapons, state.sandboxUnlockAll, state.smith.level]);

  const displayedChronicle =
    latestExpeditionLog ?? state.recentExpeditionLogs[0] ?? null;

  // 3. Breakthrough Trials state
  const selectedTrial =
    BREAKTHROUGH_TRIALS.find((t) => t.id === selectedTrialId) ?? BREAKTHROUGH_TRIALS[0];
  const selectedNpc = legendaryNpcs.find((n) => n.id === selectedTrial.npcId) ?? null;
  const isSelectedTrialCleared = state.completedTrialIds.includes(selectedTrial.id);
  const isSelectedTrialLevelLocked =
    !state.sandboxUnlockAll && state.smith.level < selectedTrial.minLevel;
  const matchingTrialItems =
    !isSelectedTrialCleared && !isSelectedTrialLevelLocked
      ? state.armory.filter((a) => doesArmoryItemPassTrial(a, selectedTrial))
      : [];

  const readyTrialsCount = BREAKTHROUGH_TRIALS.filter((t) => {
    if (state.completedTrialIds.includes(t.id)) return false;
    if (!state.sandboxUnlockAll && state.smith.level < t.minLevel) return false;
    return state.armory.some((a) => doesArmoryItemPassTrial(a, t));
  }).length;

  const handleDeliver = (quest: DeliverableQuest, itemId: string) => {
    const res = deliverQuest(quest.id, itemId);
    if (!res.ok) return;
    forgeAudio.playForgeComplete(false, true);
    setClaimBanner({
      tone: 'teal',
      headline: `KONTRAK "${quest.title.toUpperCase()}" SELESAI · +${res.coins} COIN · +${res.xp} XP${
        res.bonusLabel ? ` · ${res.bonusLabel}` : ''
      }`,
      sublines: res.battleLines,
    });
    window.setTimeout(() => setClaimBanner(null), 6500);
  };

  const handleDispatchExpedition = (exp: ProvingExpeditionDef, item: ArmoryItem) => {
    const res = runProvingExpedition(exp.id, item.id);
    if (!res.ok) {
      forgeAudio.playUiFoley('tick');
      setClaimBanner({
        tone: 'danger',
        headline: res.reason ?? 'Tidak bisa mengirim ekspedisi.',
      });
      window.setTimeout(() => setClaimBanner(null), 4000);
      return;
    }

    if (res.outcome === 'HEROIC_TRIUMPH') {
      forgeAudio.playForgeComplete(false, true);
    } else if (res.outcome === 'TACTICAL_VICTORY') {
      forgeAudio.playAnvilStrike('perfect', 'precision');
    } else {
      forgeAudio.playAnvilStrike('sloppy', 'heavy');
    }

    if (res.logEntry) {
      setLatestExpeditionLog(res.logEntry);
    }
  };

  const handleCompleteTrial = (trial: BreakthroughTrialDef, itemId: string) => {
    const res = completeBreakthroughTrial(trial.id, itemId);
    if (!res.ok) {
      forgeAudio.playUiFoley('tick');
      setClaimBanner({ tone: 'danger', headline: res.msg });
      window.setTimeout(() => setClaimBanner(null), 4000);
      return;
    }
    forgeAudio.playForgeComplete(true, true);
    setClaimBanner({ tone: 'gold', headline: res.msg });
    window.setTimeout(() => setClaimBanner(null), 5500);
  };

  return (
    <div className="h-full min-h-0 w-full px-4 py-2.5 overflow-hidden flex flex-col gap-2.5">
      {claimBanner && (
        <RuneterraPanel accent={claimBanner.tone} className="shrink-0 animate-step-enter">
          <div className="px-4 py-2 space-y-1">
            <div className="flex items-center gap-2 font-mono-num text-xs font-bold text-[#F0E6D2]">
              <CheckCircle2 className="w-4 h-4 text-[#0AC8B9] shrink-0" />
              <span>{claimBanner.headline}</span>
            </div>
            {claimBanner.sublines && claimBanner.sublines.length > 0 && (
              <div className="pl-6 space-y-0.5 text-[11px] italic text-[#c7c0b0]">
                {claimBanner.sublines.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
            )}
          </div>
        </RuneterraPanel>
      )}

      {/* Main 2-Column Unified Layout (clean, zero top-ribbon stacking!) */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 overflow-hidden">
        <RuneterraPanel
          title={
            boardTab === 'story'
              ? 'CHRONICLE OF THE FRACTURED SPARK'
              : boardTab === 'trials'
              ? '7 LEGENDARY MENTORS'
              : boardTab === 'expeditions'
              ? '6 PROVING EXPEDITIONS'
              : 'ACTIVE CONTRACTS'
          }
          titleIcon={
            boardTab === 'story' ? (
              <Sparkles className="w-4 h-4 text-[#f2cf83]" />
            ) : boardTab === 'trials' ? (
              <Crown className="w-4 h-4 text-[#F59E0B]" />
            ) : boardTab === 'expeditions' ? (
              <Swords className="w-4 h-4 text-[#0AC8B9]" />
            ) : (
              <ScrollText className="w-4 h-4 text-[#C8AA6E]" />
            )
          }
          headerRight={
            <div className="flex items-center gap-1.5">
              {boardTab === 'story' && (
                <RuneterraButton
                  variant="gold"
                  size="sm"
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    setStudioVnOpen(true);
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>VN CHRONICLE (10 ARCS)</span>
                </RuneterraButton>
              )}
              <RuneterraKeywordPill tone="gold">
                STORY {state.story.completedChapterIds.length}/{STORY_CHAPTERS.length}
              </RuneterraKeywordPill>
              <RuneterraKeywordPill tone="amber">TRIALS {state.completedTrialIds.length}/7</RuneterraKeywordPill>
              <RuneterraKeywordPill tone="teal">RENOWN {state.renown}</RuneterraKeywordPill>
            </div>
          }
          className="lg:col-span-7 h-full"
          footer={
            <div className="flex justify-between font-mono-num text-[10px] text-[#A09B8C]">
              <span>
                {boardTab === 'story'
                  ? `CHAPTERS CLEARED: ${state.story.completedChapterIds.length} / ${STORY_CHAPTERS.length}`
                  : boardTab === 'trials'
                  ? `CLEARED: ${state.completedTrialIds.length} / 7`
                  : boardTab === 'expeditions'
                  ? `STAMINA: ${state.stamina}/${state.maxStamina} · LOGS: ${state.recentExpeditionLogs.length}`
                  : `ACTIVE: ${activeQuests.length}`}
              </span>
              <span>ARMORY WEAPONS: {eligibleWeapons.length}</span>
            </div>
          }
        >
          {/* Single clean tab row (UI_DESIGN_SYSTEM compliant) */}
          <RuneterraTabBar
            activeId={boardTab}
            onChange={setBoardTab}
            tabs={[
              {
                id: 'story',
                label: 'STORY MODE',
                badge: isCurrentStoryReady ? 1 : undefined,
              },
              { id: 'contracts', label: 'CONTRACTS', badge: activeQuests.length },
              {
                id: 'expeditions',
                label: 'PROVING (6)',
                badge: readyExpeditionsCount || undefined,
              },
              {
                id: 'trials',
                label: 'TRIALS (7)',
                badge: readyTrialsCount || undefined,
              },
            ]}
          />

          {boardTab === 'story' ? (
            <div className="flex-1 overflow-y-auto rt-scroll p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
              {STORY_CHAPTERS.map((ch, idx) => {
                const cleared = state.story.completedChapterIds.includes(ch.id);
                const isCurrent = state.story.currentChapterId === ch.id && !cleared;
                const locked = !state.sandboxUnlockAll && idx > currentStoryIdx;
                const evalRes = evaluateStoryObjective(ch, storySnap);
                const npc = NPC_CAST_META[ch.featuredNpcId];
                return (
                  <RuneterraCard
                    key={ch.id}
                    title={`${ch.chapterCode} · ${ch.title}`}
                    subtitle={`${npc.name} · Lvl ${ch.recommendedLevel}`}
                    iconUrl={npc.portraitUrl}
                    badgeText={
                      cleared ? 'DONE ✓' : isCurrent && evalRes.done ? 'READY ✦' : isCurrent ? 'ACTIVE' : `ACT ${ch.act}`
                    }
                    selected={selectedStoryChapter.id === ch.id}
                    locked={locked}
                    allowInspectWhenLocked
                    lockLabel={`Complete ${STORY_CHAPTERS[Math.max(0, idx - 1)].chapterCode}`}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setSelectedStoryId(ch.id);
                    }}
                  >
                    <div className="flex flex-wrap justify-center gap-1 pt-1">
                      <RuneterraKeywordPill
                        tone={cleared ? 'teal' : isCurrent ? 'gold' : 'neutral'}
                      >
                        {ch.actTitle.split('·')[0].trim()}
                      </RuneterraKeywordPill>
                      {ch.choice && (
                        <RuneterraKeywordPill tone="amber">CHOICE</RuneterraKeywordPill>
                      )}
                    </div>
                  </RuneterraCard>
                );
              })}
            </div>
          ) : boardTab === 'contracts' ? (
            <div className="flex-1 overflow-y-auto rt-scroll p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
              {activeQuests.map((quest) => {
                const matches = state.armory.filter((a) => doesArmoryItemMatchQuest(a, quest));
                const ready = matches.length > 0;
                const formIconId = quest.reqFormIds?.[0] ?? 'dagger';

                return (
                  <RuneterraCard
                    key={quest.id}
                    title={quest.title}
                    subtitle={`${quest.clientName} · +${quest.rewardCoins}c`}
                    iconUrl={getFormIconUrl(formIconId)}
                    badgeText={ready ? 'READY' : `L${quest.minLevel}`}
                    selected={selectedQuest?.id === quest.id}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setSelectedQuestId(quest.id);
                    }}
                  >
                    <div className="flex flex-wrap justify-center gap-1 pt-1">
                      {quest.reqAffinity && (
                        <RuneterraKeywordPill tone="teal">{quest.reqAffinity}</RuneterraKeywordPill>
                      )}
                      {quest.reqMinGrade && (
                        <RuneterraKeywordPill tone="gold">
                          GR {quest.reqMinGrade}+
                        </RuneterraKeywordPill>
                      )}
                    </div>
                  </RuneterraCard>
                );
              })}
            </div>
          ) : boardTab === 'expeditions' ? (
            <div className="flex-1 overflow-y-auto rt-scroll p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
              {PROVING_EXPEDITIONS.map((exp) => {
                const locked = !state.sandboxUnlockAll && state.smith.level < exp.minLevel;
                let bestScore = 0;
                for (const w of eligibleWeapons) {
                  const s = evaluateProvingExpedition(w, exp).tacticalScore;
                  if (s > bestScore) bestScore = s;
                }
                const badgeText = locked
                  ? exp.tierBadge
                  : bestScore >= 80
                  ? `HEROIC ${bestScore}%`
                  : bestScore >= 52
                  ? `FIT ${bestScore}%`
                  : `${exp.tierBadge} · -${exp.staminaCost} STM`;

                return (
                  <RuneterraCard
                    key={exp.id}
                    title={exp.title}
                    subtitle={`${exp.region} · -${exp.staminaCost} STM`}
                    iconUrl={exp.iconUrl}
                    badgeText={badgeText}
                    selected={selectedExpedition.id === exp.id}
                    locked={locked}
                    allowInspectWhenLocked
                    lockLabel={`Lvl ${exp.minLevel}+`}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setSelectedExpeditionId(exp.id);
                    }}
                  >
                    <div className="flex flex-wrap justify-center gap-1 pt-1">
                      <RuneterraKeywordPill
                        tone={bestScore >= 80 ? 'gold' : bestScore >= 52 ? 'teal' : 'amber'}
                      >
                        {exp.problemTag}
                      </RuneterraKeywordPill>
                    </div>
                  </RuneterraCard>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto rt-scroll p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
              {BREAKTHROUGH_TRIALS.map((trial) => {
                const npc = legendaryNpcs.find((n) => n.id === trial.npcId);
                const cleared = state.completedTrialIds.includes(trial.id);
                const levelLocked = !state.sandboxUnlockAll && state.smith.level < trial.minLevel;
                const ready =
                  !cleared &&
                  !levelLocked &&
                  state.armory.some((a) => doesArmoryItemPassTrial(a, trial));

                return (
                  <RuneterraCard
                    key={trial.id}
                    title={npc?.name ?? trial.fallbackNpcName}
                    subtitle={`Trial ${trial.order} · ${trial.faction}`}
                    iconUrl={getNpcPortraitUrl(trial.npcId)}
                    badgeText={cleared ? 'DONE ✓' : ready ? 'READY' : trial.tierBadge}
                    selected={selectedTrial.id === trial.id}
                    locked={levelLocked && !cleared}
                    allowInspectWhenLocked
                    lockLabel={`Lvl ${trial.minLevel}+`}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setSelectedTrialId(trial.id);
                    }}
                  >
                    <div className="flex flex-wrap justify-center gap-1 pt-1">
                      <RuneterraKeywordPill
                        tone={cleared ? 'teal' : ready ? 'gold' : 'neutral'}
                      >
                        {trial.unlockRankTitle}
                      </RuneterraKeywordPill>
                    </div>
                  </RuneterraCard>
                );
              })}
            </div>
          )}
        </RuneterraPanel>

        {/* Right Inspector & Dispatch / Claim Panel */}
        {boardTab === 'story' ? (
          (() => {
            const npc = NPC_CAST_META[selectedStoryChapter.featuredNpcId];
            const savedChoiceId = selectedStoryChapter.choice
              ? state.story.choices[selectedStoryChapter.choice.choiceKey]
              : undefined;
            const savedChoiceOpt = savedChoiceId
              ? selectedStoryChapter.choice?.options.find((o) => o.id === savedChoiceId)
              : null;
            const unlockedEnding = state.story.endingUnlocked
              ? STORY_ENDING_META[state.story.endingUnlocked]
              : null;

            return (
              <RuneterraPanel
                title={`${selectedStoryChapter.chapterCode} · ${selectedStoryChapter.title}`}
                subtitle={`${selectedStoryChapter.actTitle} · ${selectedStoryChapter.locationLabel.toUpperCase()}`}
                accent={
                  isSelectedStoryCompleted
                    ? 'teal'
                    : selectedStoryEval.done && !isSelectedStoryLocked
                    ? 'amber'
                    : 'gold'
                }
                className="lg:col-span-5 h-full"
              >
                <div className="p-4 flex-1 flex flex-col justify-between gap-3 overflow-y-auto rt-scroll">
                  <div className="space-y-3">
                    {/* Featured NPC Portrait + Story Synopsis */}
                    <div className="p-3 bg-[#080d16]/90 border border-[#C8AA6E]/30 flex items-start gap-3">
                      <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full blur-md opacity-45"
                          style={{
                            background: `radial-gradient(circle, ${npc.accentHex}88 0%, transparent 72%)`,
                          }}
                        />
                        <img
                          src={npc.portraitUrl}
                          alt={npc.name}
                          draggable={false}
                          className="relative w-20 h-20 object-contain select-none"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1 text-[11px]">
                        <div className="font-display font-bold uppercase text-[#f6dfaa] truncate">
                          {npc.name}
                        </div>
                        <div className="font-mono-num text-[9.5px] text-[#7beaf2] truncate">
                          {npc.title}
                        </div>
                        <p className="text-[#c7c0b0] italic leading-snug pt-0.5">
                          &ldquo;{selectedStoryChapter.introLines[0]?.text}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Objective Tracker */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                          CHAPTER OBJECTIVE
                        </span>
                        <RuneterraKeywordPill
                          tone={
                            isSelectedStoryCompleted
                              ? 'teal'
                              : selectedStoryEval.done
                              ? 'gold'
                              : 'amber'
                          }
                        >
                          {isSelectedStoryCompleted ? 'COMPLETED' : selectedStoryEval.progressLabel}
                        </RuneterraKeywordPill>
                      </div>
                      <div className="p-2.5 bg-[#080d16]/85 border border-[#C8AA6E]/25 text-xs text-[#ece2cf]">
                        {selectedStoryChapter.objectiveLabel}
                      </div>
                    </div>

                    {/* Decision Record if applicable */}
                    {selectedStoryChapter.choice && (
                      <div className="space-y-1">
                        <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                          BRANCHING DECISION
                        </div>
                        <RuneterraKeywordPill tone={savedChoiceOpt ? 'teal' : 'amber'} fullWidth>
                          {savedChoiceOpt
                            ? `CHOSEN: ${savedChoiceOpt.label}`
                            : 'UNDECIDED — PLAY DIALOGUE TO DECIDE'}
                        </RuneterraKeywordPill>
                      </div>
                    )}

                    {/* Rewards */}
                    <div className="space-y-1 pt-1 border-t border-[#C8AA6E]/20">
                      <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                        CHRONICLE REWARDS
                      </div>
                      <div className="font-mono-num text-[11px] font-bold text-[#7beaf2]">
                        {selectedStoryChapter.reward.summary}
                      </div>
                    </div>

                    {unlockedEnding && selectedStoryChapter.act === 5 && (
                      <div className="p-2.5 border border-[#fde047]/60 bg-[#1a1407]/90 space-y-1">
                        <div className="font-display text-[10.5px] font-black uppercase text-[#fde047]">
                          ✦ {unlockedEnding.title}
                        </div>
                        <p className="text-[10.5px] text-[#e5dccf] leading-snug">
                          {unlockedEnding.epilogue}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Story Scene Actions */}
                  <div className="pt-3 border-t border-[#C8AA6E]/25 space-y-2">
                    {isSelectedStoryLocked ? (
                      <RuneterraKeywordPill tone="danger" fullWidth>
                        COMPLETE PREVIOUS CHAPTERS TO UNLOCK {selectedStoryChapter.chapterCode}
                      </RuneterraKeywordPill>
                    ) : (
                      <>
                        {!isSelectedStoryCompleted && selectedStoryEval.done && (
                          <RuneterraButton
                            variant="gold"
                            size="md"
                            className="w-full"
                            onClick={() => {
                              forgeAudio.playForgeComplete(false, true);
                              onOpenStoryScene(selectedStoryChapter.id, 'complete');
                            }}
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>COMPLETE CHAPTER &amp; WATCH FINALE →</span>
                          </RuneterraButton>
                        )}
                        <RuneterraButton
                          variant={isSelectedStoryCompleted ? 'obsidian' : 'teal'}
                          size="md"
                          className="w-full"
                          onClick={() => {
                            forgeAudio.playUiFoley('tick');
                            onOpenStoryScene(selectedStoryChapter.id, 'intro');
                          }}
                        >
                          <ScrollText className="w-3.5 h-3.5" />
                          <span>
                            {isSelectedStoryCompleted
                              ? 'REPLAY STORY DIALOGUE'
                              : 'PLAY STORY DIALOGUE & NARRATION'}
                          </span>
                        </RuneterraButton>
                        {!isSelectedStoryCompleted && !selectedStoryEval.done && (
                          <RuneterraButton
                            variant="obsidian"
                            size="sm"
                            className="w-full"
                            onClick={() => {
                              forgeAudio.playUiFoley('tick');
                              onNavigateRoom(selectedStoryChapter.objectiveHintTab);
                            }}
                          >
                            <span>GO TO {selectedStoryChapter.objectiveHintTab.toUpperCase()} →</span>
                          </RuneterraButton>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </RuneterraPanel>
            );
          })()
        ) : boardTab === 'contracts' ? (
          <RuneterraPanel
            title={selectedQuest ? selectedQuest.title : 'CONTRACT DETAILS'}
            subtitle={
              selectedQuest
                ? `${selectedQuest.clientName.toUpperCase()} · ${selectedQuest.faction.toUpperCase()}`
                : undefined
            }
            accent={matchingSelected.length > 0 ? 'teal' : 'gold'}
            className="lg:col-span-5 h-full"
          >
            {selectedQuest ? (
              <div className="p-4 flex-1 flex flex-col justify-between gap-3 overflow-y-auto rt-scroll">
                <div className="space-y-3">
                  <p className="text-xs italic text-[#e5dccf] bg-[#080d16]/90 border border-[#C8AA6E]/25 p-3 leading-relaxed">
                    &ldquo;{selectedQuest.brief}&rdquo;
                  </p>

                  <div className="space-y-1.5">
                    <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                      REQUIREMENTS
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedQuest.reqFormIds && (
                        <RuneterraKeywordPill tone="gold">
                          FORM: {selectedQuest.reqFormIds.join(' / ')}
                        </RuneterraKeywordPill>
                      )}
                      {selectedQuest.reqMetalIds && (
                        <RuneterraKeywordPill tone="amber">
                          METAL: {selectedQuest.reqMetalIds.join(' / ')}
                        </RuneterraKeywordPill>
                      )}
                      {selectedQuest.reqMinTier && (
                        <RuneterraKeywordPill tone="amber">
                          TIER: T{selectedQuest.reqMinTier}+
                        </RuneterraKeywordPill>
                      )}
                      {selectedQuest.reqMinGrade && (
                        <RuneterraKeywordPill tone="gold">
                          MIN GRADE: {selectedQuest.reqMinGrade}
                        </RuneterraKeywordPill>
                      )}
                      {selectedQuest.reqAffinity && (
                        <RuneterraKeywordPill tone="teal">
                          AFFINITY: {selectedQuest.reqAffinity}
                        </RuneterraKeywordPill>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[#C8AA6E]/20">
                    <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                      REWARDS
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <RuneterraKeywordPill tone="amber">
                        <Coins className="w-3 h-3" /> +{selectedQuest.rewardCoins} COIN
                      </RuneterraKeywordPill>
                      <RuneterraKeywordPill tone="teal">
                        <Sparkles className="w-3 h-3" /> +{selectedQuest.rewardXp} XP
                      </RuneterraKeywordPill>
                      {selectedQuest.rewardBonus && (
                        <RuneterraKeywordPill tone="gold">
                          {selectedQuest.rewardBonus.label}
                        </RuneterraKeywordPill>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#C8AA6E]/25 space-y-2">
                  {matchingSelected.length > 0 ? (
                    matchingSelected.slice(0, 3).map((item) => (
                      <RuneterraButton
                        key={item.id}
                        variant="teal"
                        size="md"
                        className="w-full justify-between"
                        onClick={() => handleDeliver(selectedQuest, item.id)}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <img
                            src={getFormIconUrl(item.formId)}
                            alt={item.result.name}
                            className="w-5 h-5 object-cover border border-[#070B12]"
                          />
                          <span className="truncate">
                            {item.result.name} ({item.grade})
                          </span>
                        </span>
                        <span className="shrink-0">CLAIM →</span>
                      </RuneterraButton>
                    ))
                  ) : (
                    <RuneterraButton
                      variant="gold"
                      size="md"
                      className="w-full"
                      onClick={() => {
                        forgeAudio.playUiFoley('tick');
                        onGoToForge();
                      }}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>TEMPA DI FORGE STUDIO</span>
                    </RuneterraButton>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center font-mono-num text-xs text-[#8c8577]">
                Tidak ada kontrak aktif.
              </div>
            )}
          </RuneterraPanel>
        ) : boardTab === 'expeditions' ? (
          <RuneterraPanel
            title={selectedExpedition.title}
            subtitle={`${selectedExpedition.region.toUpperCase()} · ${selectedExpedition.tierBadge} · EPI ≥${selectedExpedition.recommendedEPI}`}
            accent={
              activeWeaponBundle
                ? activeWeaponBundle.evalRes.tacticalScore >= 80
                  ? 'amber'
                  : activeWeaponBundle.evalRes.tacticalScore >= 52
                  ? 'teal'
                  : 'danger'
                : 'gold'
            }
            className="lg:col-span-5 h-full"
          >
            <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 overflow-y-auto rt-scroll">
              <div className="space-y-2.5">
                {/* Hazard Brief & Counter Hint */}
                <div className="p-2.5 bg-[#080d16]/90 border border-[#C8AA6E]/30 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <RuneterraKeywordPill tone="amber">
                      {selectedExpedition.problemTag}
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="teal">
                      COST: -{selectedExpedition.staminaCost} STM
                    </RuneterraKeywordPill>
                  </div>
                  <p className="text-[11px] text-[#e5dccf] leading-snug">
                    {selectedExpedition.brief}
                  </p>
                  <div className="text-[10px] text-[#0AC8B9] bg-[#071a20] border border-[#0AC8B9]/35 px-2 py-1 leading-snug">
                    <strong>Solusi Rekayasa:</strong> {selectedExpedition.counterHint}
                  </div>
                </div>

                {/* Victory Loot & Rare Ore Drops */}
                <div className="space-y-1">
                  <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                    REWARDS &amp; RARE ORE DROPS (SENJATA KEMBALI KE ARMORY!)
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <RuneterraKeywordPill tone="amber">
                      +{selectedExpedition.rewardCoins}C
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="gold">
                      ⚔️ +{selectedExpedition.rewardBattleXp} BATTLE-XP
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="teal">
                      +{selectedExpedition.rewardSmithXp} XP
                    </RuneterraKeywordPill>
                    {selectedExpedition.rewardManaStones && (
                      <RuneterraKeywordPill tone="gold">
                        +{selectedExpedition.rewardManaStones} MANA
                      </RuneterraKeywordPill>
                    )}
                    {selectedExpedition.rewardOres.map((o) => (
                      <RuneterraKeywordPill key={o.metalId} tone="teal">
                        ⛏ {o.label}
                      </RuneterraKeywordPill>
                    ))}
                    {selectedExpedition.rewardStone && (
                      <RuneterraKeywordPill tone="amber">
                        ✦ {selectedExpedition.rewardStone.label}
                      </RuneterraKeywordPill>
                    )}
                  </div>
                </div>

                {/* Armory Weapon Selector + Live Engineering Evaluation */}
                <div className="space-y-1.5 pt-1.5 border-t border-[#C8AA6E]/20">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                      PILIH SENJATA UJI TEMPUR ({weaponEvaluations.length})
                    </span>
                    {activeWeaponBundle && (
                      <span className="font-mono-num text-[10px] text-[#A09B8C]">
                        EPI {activeWeaponBundle.evalRes.effectiveEPI}
                      </span>
                    )}
                  </div>

                  {weaponEvaluations.length > 0 ? (
                    <>
                      <div className="max-h-28 overflow-y-auto rt-scroll space-y-1 pr-0.5">
                        {weaponEvaluations.map(({ item, evalRes }) => {
                          const isChosen = activeWeaponBundle?.item.id === item.id;
                          const pillTone =
                            evalRes.tacticalScore >= 80
                              ? 'gold'
                              : evalRes.tacticalScore >= 52
                              ? 'teal'
                              : 'danger';
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                forgeAudio.playUiFoley('tick');
                                setSelectedWeaponId(item.id);
                              }}
                              className={`w-full px-2.5 py-1.5 border text-left flex items-center justify-between gap-2 transition-colors ${
                                isChosen
                                  ? 'bg-[#17130b] border-[#C8AA6E]'
                                  : 'bg-[#080d16]/85 border-[#C8AA6E]/25 hover:border-[#C8AA6E]/60'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <img
                                  src={getFormIconUrl(item.formId)}
                                  alt={item.result.name}
                                  className="w-6 h-6 object-cover border border-[#C8AA6E]/40 shrink-0"
                                />
                                <span className="min-w-0">
                                  <span className="block font-display text-[11px] font-bold text-[#F0E6D2] truncate">
                                    {item.result.name}
                                    {item.temperLevel ? ` +${item.temperLevel}` : ''} ({item.grade})
                                  </span>
                                  <span className="block font-mono-num text-[9px] text-[#A09B8C] truncate">
                                    {item.primaryMetalName} · {item.affinity} · ⚔️
                                    {item.battleTestedXp ?? 0} B-XP
                                    {item.isStressed ? ' · ⚠ STRESSED' : ''}
                                  </span>
                                </span>
                              </span>
                              <RuneterraKeywordPill tone={pillTone}>
                                {evalRes.tacticalScore}%
                              </RuneterraKeywordPill>
                            </button>
                          );
                        })}
                      </div>

                      {/* Active Weapon Tactical Score Bar & Engineering Factor Pills */}
                      {activeWeaponBundle && (
                        <div className="p-2 bg-[#070c14] border border-[#C8AA6E]/30 space-y-1.5">
                          <RuneterraProgressBar
                            label={`PREDIKSI TAKTIS · ${activeWeaponBundle.evalRes.outcome.replace('_', ' ')}`}
                            valueLabel={`${activeWeaponBundle.evalRes.tacticalScore} / 100`}
                            value={activeWeaponBundle.evalRes.tacticalScore}
                            max={100}
                            tone={
                              activeWeaponBundle.evalRes.tacticalScore >= 80
                                ? 'gold'
                                : activeWeaponBundle.evalRes.tacticalScore >= 52
                                ? 'teal'
                                : 'danger'
                            }
                          />
                          <div className="flex flex-wrap gap-1">
                            {activeWeaponBundle.evalRes.factors.map((f, idx) => (
                              <RuneterraKeywordPill
                                key={idx}
                                tone={f.passed ? 'teal' : 'danger'}
                              >
                                {f.delta >= 0 ? `+${f.delta}` : f.delta} {f.label}
                              </RuneterraKeywordPill>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-3 bg-[#080d16]/85 border border-[#C8AA6E]/25 text-center text-[11px] text-[#A09B8C]">
                      Armory kosong — tempa senjata di FORGE STUDIO terlebih dahulu untuk diuji!
                    </div>
                  )}
                </div>

                {/* Living Combat Chronicle Report */}
                {displayedChronicle && (
                  <div
                    className={`p-2.5 border space-y-1 animate-step-enter ${
                      displayedChronicle.outcome === 'HEROIC_TRIUMPH'
                        ? 'bg-[#171208]/95 border-[#F59E0B]'
                        : displayedChronicle.outcome === 'TACTICAL_VICTORY'
                        ? 'bg-[#071c21]/95 border-[#0AC8B9]'
                        : 'bg-[#1c0a0d]/95 border-[#EF4444]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-display text-[10px] font-bold uppercase">
                      <span
                        className={
                          displayedChronicle.outcome === 'HEROIC_TRIUMPH'
                            ? 'text-[#F59E0B]'
                            : displayedChronicle.outcome === 'TACTICAL_VICTORY'
                            ? 'text-[#0AC8B9]'
                            : 'text-[#FCA5A5]'
                        }
                      >
                        📜 KRONIK TEMPUR · {displayedChronicle.expeditionTitle.toUpperCase()} (HARI{' '}
                        {displayedChronicle.day})
                      </span>
                      <span className="font-mono-num text-[#F0E6D2]">
                        {displayedChronicle.tacticalScore}/100
                      </span>
                    </div>
                    <div className="space-y-1 text-[10.5px] text-[#e5dccf] leading-snug">
                      {displayedChronicle.lines.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                    <div className="pt-1 font-mono-num text-[10px] font-bold text-[#C8AA6E]">
                      HASIL: {displayedChronicle.rewardsSummary}
                    </div>
                  </div>
                )}
              </div>

              {/* Dispatch CTA */}
              <div className="pt-2 border-t border-[#C8AA6E]/25 space-y-1.5">
                {isExpeditionLevelLocked ? (
                  <RuneterraKeywordPill tone="danger" fullWidth>
                    BUTUH LEVEL {selectedExpedition.minLevel}+ (SAAT INI LVL {state.smith.level})
                  </RuneterraKeywordPill>
                ) : activeWeaponBundle ? (
                  <>
                    {activeWeaponBundle.item.isStressed && (
                      <div className="flex items-center gap-1.5 text-[10px] text-[#FCA5A5]">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                        <span>
                          Senjata sedang STRESSED (-20 Skor) — Anneal di FORGE Step 6 untuk performa
                          penuh.
                        </span>
                      </div>
                    )}
                    <RuneterraButton
                      variant={
                        activeWeaponBundle.evalRes.tacticalScore >= 80
                          ? 'gold'
                          : activeWeaponBundle.evalRes.tacticalScore >= 52
                          ? 'teal'
                          : 'danger'
                      }
                      size="md"
                      className="w-full"
                      disabled={
                        !state.sandboxUnlockAll && state.stamina < selectedExpedition.staminaCost
                      }
                      onClick={() =>
                        handleDispatchExpedition(selectedExpedition, activeWeaponBundle.item)
                      }
                    >
                      <Swords className="w-4 h-4" />
                      <span>
                        {!state.sandboxUnlockAll && state.stamina < selectedExpedition.staminaCost
                          ? `STAMINA KURANG (BUTUH ${selectedExpedition.staminaCost} STM)`
                          : `UJI TEMPUR (-${selectedExpedition.staminaCost} STM) · SKOR ${activeWeaponBundle.evalRes.tacticalScore}%`}
                      </span>
                    </RuneterraButton>
                  </>
                ) : (
                  <RuneterraButton
                    variant="gold"
                    size="md"
                    className="w-full"
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      onGoToForge();
                    }}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>TEMPA SENJATA DI FORGE STUDIO</span>
                  </RuneterraButton>
                )}
              </div>
            </div>
          </RuneterraPanel>
        ) : (
          <RuneterraPanel
            title={selectedNpc?.name ?? selectedTrial.fallbackNpcName}
            subtitle={`${selectedTrial.trialTitle.toUpperCase()} · ${selectedTrial.raceLabel.toUpperCase()}`}
            accent={
              isSelectedTrialCleared
                ? 'teal'
                : matchingTrialItems.length > 0
                ? 'amber'
                : 'gold'
            }
            className="lg:col-span-5 h-full"
          >
            <div className="p-4 flex-1 flex flex-col justify-between gap-3 overflow-y-auto rt-scroll">
              <div className="space-y-3">
                {/* Mentor Dossier from world_database.json with Bespoke Bust Portrait */}
                <div className="p-3 bg-[#080d16]/90 border border-[#C8AA6E]/30 flex items-start gap-3 text-[11px]">
                  <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full blur-md opacity-45"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(245,158,11,0.55) 0%, transparent 72%)',
                      }}
                    />
                    <img
                      src={getNpcPortraitUrl(selectedTrial.npcId)}
                      alt={selectedNpc?.name ?? selectedTrial.fallbackNpcName}
                      draggable={false}
                      className="relative w-20 h-20 object-contain select-none"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-display font-bold uppercase text-[#F59E0B]">
                        {selectedNpc?.rank ?? 'Legendary Smith'}
                      </span>
                      <RuneterraKeywordPill tone="gold">
                        MAX FURNACE: T{selectedNpc?.maxThermalTier ?? 4}
                      </RuneterraKeywordPill>
                    </div>
                    {selectedNpc?.signatureCreation && (
                      <div className="text-[#c7c0b0]">
                        <span className="text-[#A09B8C]">Signature:</span>{' '}
                        <strong className="text-[#F0E6D2]">{selectedNpc.signatureCreation}</strong>
                      </div>
                    )}
                    {selectedNpc?.forgingQuirk && (
                      <div className="text-[#A09B8C] italic leading-snug">
                        Quirk: {selectedNpc.forgingQuirk}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs italic text-[#e5dccf] bg-[#080d16]/85 border-l-2 border-[#C8AA6E] pl-3 py-2 leading-relaxed">
                  {selectedTrial.brief}
                </p>

                {/* Trial Requirement */}
                <div className="space-y-1.5">
                  <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                    SYARAT BREAKTHROUGH TRIAL (MIN LVL {selectedTrial.minLevel})
                  </div>
                  <RuneterraKeywordPill tone="amber" fullWidth>
                    {selectedTrial.reqSummary}
                  </RuneterraKeywordPill>
                </div>

                {/* Rewards & Blessing */}
                <div className="space-y-1.5 pt-2 border-t border-[#C8AA6E]/20">
                  <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                    REWARDS &amp; MENTOR BLESSING
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <RuneterraKeywordPill tone="amber">
                      <Coins className="w-3 h-3" /> +{selectedTrial.rewardCoins}C
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="teal">
                      +{selectedTrial.rewardXp} XP
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="gold">
                      +{selectedTrial.rewardManaStones} MANA STONE
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="teal">
                      +{selectedTrial.rewardRenown} RENOWN
                    </RuneterraKeywordPill>
                    {selectedTrial.rewardStoneLabel && (
                      <RuneterraKeywordPill tone="amber">
                        {selectedTrial.rewardStoneLabel}
                      </RuneterraKeywordPill>
                    )}
                    <RuneterraKeywordPill tone="gold" fullWidth>
                      <Award className="w-3 h-3" /> {selectedTrial.blessingLabel}
                    </RuneterraKeywordPill>
                  </div>
                </div>
              </div>

              {/* Submit / Cleared / Forge Actions */}
              <div className="pt-3 border-t border-[#C8AA6E]/25 space-y-2">
                {isSelectedTrialCleared ? (
                  <RuneterraKeywordPill tone="teal" fullWidth>
                    <CheckCircle2 className="w-3.5 h-3.5" /> BREAKTHROUGH TRIAL LULUS — GELAR{' '}
                    {selectedTrial.unlockRankTitle.toUpperCase()} AKTIF
                  </RuneterraKeywordPill>
                ) : isSelectedTrialLevelLocked ? (
                  <RuneterraKeywordPill tone="danger" fullWidth>
                    BUTUH LEVEL {selectedTrial.minLevel}+ (SAAT INI LVL {state.smith.level})
                  </RuneterraKeywordPill>
                ) : matchingTrialItems.length > 0 ? (
                  matchingTrialItems.slice(0, 3).map((item) => (
                    <RuneterraButton
                      key={item.id}
                      variant="teal"
                      size="md"
                      className="w-full justify-between"
                      onClick={() => handleCompleteTrial(selectedTrial, item.id)}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <img
                          src={getFormIconUrl(item.formId)}
                          alt={item.result.name}
                          className="w-5 h-5 object-cover border border-[#070B12]"
                        />
                        <span className="truncate">
                          {item.result.name}
                          {item.temperLevel ? ` +${item.temperLevel}` : ''} ({item.grade})
                        </span>
                      </span>
                      <span className="shrink-0">SUBMIT →</span>
                    </RuneterraButton>
                  ))
                ) : (
                  <RuneterraButton
                    variant="gold"
                    size="md"
                    className="w-full"
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      onGoToForge();
                    }}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>TEMPA / TEMPER KARYA UJIAN</span>
                  </RuneterraButton>
                )}
              </div>
            </div>
          </RuneterraPanel>
        )}
      </div>
      <StudioVnPlayerModal open={studioVnOpen} onClose={() => setStudioVnOpen(false)} />
    </div>
  );
};
