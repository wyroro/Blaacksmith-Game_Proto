import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  PenTool,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import {
  getBlueprintRule,
  getBlueprintStudyRule,
  getCraftComponentById,
} from '../../data/economyData';
import {
  EQUIPMENT_FILTER_PILLS,
  getEquipmentCategoryLabel,
  type EquipmentCategoryFilter,
} from '../../data/equipmentCategories';
import { ITEM_FORMS } from '../../data/itemForms';
import { POE_UI } from '../../data/poeAssets';
import {
  getUniqueDisplayIconUrl,
  getUniqueEquipSlot,
  getUniqueSubTypeLabel,
  UNIQUE_PYRAMID_ITEMS,
} from '../../data/uniqueItemsPyramid';
import { ALL_CODEX_ITEMS, WIKI_CANON_ITEMS } from '../../data/wikiCanonCodex';
import { useGameStore } from '../../store/useGameStore';
import { forgeAudio } from '../../utils/forgeAudio';
import { RARITY_COLOR_PALETTES } from '../../utils/weaponStats';
import { GameSceneShell } from '../layout/GameSceneShell';
import { UniqueRelicShowcaseModal } from '../steps/UniqueRelicShowcaseModal';
import { BlueprintSilhouette } from '../ui/BlueprintSilhouette';
import {
  RuneterraButton,
  RuneterraCard,
  RuneterraDialButton,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraProgressBar,
  RuneterraTabBar,
} from '../ui/RuneterraPrimitives';

interface HomeViewProps {
  unspentForgePoints: number;
  onOpenProfile: () => void;
  onActorPulse: () => void;
}

type HomeTab = 'drafting' | 'hearth' | 'codex';
type HearthActivityId = 'rest' | 'ale' | 'stew' | 'sleep' | 'identity';
type CodexTierFilter = 'all' | 1 | 2 | 3 | 4 | 5;
type CodexSourceFilter = 'all' | 'pyramid' | 'wiki_canon';

/**
 * Pure Home Sanctuary & Drawing Desk (Overhaul V2)
 * Strictly dedicated to Home activities only (Hearth Rest, Spiced Ale, Hearth Stew, Sleep,
 * Avatar Reflection, and Blueprint Theory/Sketching) — zero Forge/Mining/Smelt/Shop clutter!
 */
export const HomeView: React.FC<HomeViewProps> = ({
  unspentForgePoints,
  onOpenProfile,
  onActorPulse,
}) => {
  const {
    state,
    worldEvent,
    hearthRest,
    drinkSpicedAle,
    eatHearthStew,
    advanceDay,
    studyAtDesk,
    draftBlueprint,
  } = useGameStore();

  const [tab, setTab] = useState<HomeTab>('drafting');
  const [selectedFormId, setSelectedFormId] = useState<string>(() => {
    const firstUnlearned = ITEM_FORMS.find(
      (f) => !state.learnedBlueprintIds.includes(f.id)
    );
    return firstUnlearned?.id ?? 'dagger';
  });
  const [selectedActivityId, setSelectedActivityId] = useState<HearthActivityId>('ale');
  const [draftCategory, setDraftCategory] = useState<EquipmentCategoryFilter>('all');
  const [codexCategory, setCodexCategory] = useState<EquipmentCategoryFilter>('all');
  const [codexTier, setCodexTier] = useState<CodexTierFilter>('all');
  const [codexSource, setCodexSource] = useState<CodexSourceFilter>('all');
  const [selectedCodexId, setSelectedCodexId] = useState<string>('solarite-dawnbreaker');
  const [showcaseCodexOpen, setShowcaseCodexOpen] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredCodexItems = useMemo(
    () =>
      ALL_CODEX_ITEMS.filter((u) => {
        const origin = u.collection ?? 'pyramid';
        if (codexSource !== 'all' && origin !== codexSource) return false;
        if (codexCategory !== 'all' && getUniqueEquipSlot(u) !== codexCategory) return false;
        if (codexTier !== 'all' && u.tier !== codexTier) return false;
        return true;
      }),
    [codexSource, codexCategory, codexTier]
  );

  const selectedCodexItem =
    filteredCodexItems.find((u) => u.id === selectedCodexId) ??
    ALL_CODEX_ITEMS.find((u) => u.id === selectedCodexId) ??
    filteredCodexItems[0] ??
    ALL_CODEX_ITEMS[0];

  const stepCodexShowcase = (delta: number) => {
    const list = filteredCodexItems.length > 0 ? filteredCodexItems : ALL_CODEX_ITEMS;
    const idx = list.findIndex((u) => u.id === selectedCodexItem.id);
    const nextIdx = (idx + delta + list.length) % list.length;
    setSelectedCodexId(list[nextIdx].id);
  };

  const isRecovering = state.stamina < state.maxStamina;

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback((cur) => (cur === msg ? null : cur)), 3200);
  };

  // Sort forms cleanly: Scrolls owned first -> Unlearned by req level -> Learned at bottom
  const sortedDraftForms = useMemo(
    () =>
      [...ITEM_FORMS].sort((a, b) => {
        const aLearned = state.learnedBlueprintIds.includes(a.id) ? 1 : 0;
        const bLearned = state.learnedBlueprintIds.includes(b.id) ? 1 : 0;
        if (aLearned !== bLearned) return aLearned - bLearned;
        const aScroll = state.ownedScrollIds.includes(a.id) ? 0 : 1;
        const bScroll = state.ownedScrollIds.includes(b.id) ? 0 : 1;
        if (aScroll !== bScroll) return aScroll - bScroll;
        const ra = getBlueprintRule(a.id);
        const rb = getBlueprintRule(b.id);
        if (ra.requiredLevel !== rb.requiredLevel) return ra.requiredLevel - rb.requiredLevel;
        return ra.ingotCost - rb.ingotCost;
      }),
    [state.learnedBlueprintIds, state.ownedScrollIds]
  );

  const filteredDraftForms = useMemo(
    () =>
      draftCategory === 'all'
        ? sortedDraftForms
        : sortedDraftForms.filter((f) => f.equipSlot === draftCategory),
    [sortedDraftForms, draftCategory]
  );

  const selectedForm =
    ITEM_FORMS.find((f) => f.id === selectedFormId) ?? ITEM_FORMS[0];
  const selectedRule = getBlueprintRule(selectedForm.id);
  const selectedStudy = getBlueprintStudyRule(selectedForm.id);
  const isSelectedLearned = state.learnedBlueprintIds.includes(selectedForm.id);
  const isSelectedFresh = state.freshSketchIds.includes(selectedForm.id);
  const hasSelectedScroll = state.ownedScrollIds.includes(selectedForm.id);
  const reqInsight = hasSelectedScroll
    ? selectedStudy.scrollInsightCost
    : selectedStudy.insightCost;
  const reqMana = hasSelectedScroll ? 0 : selectedStudy.manaResearchCost;
  const canDraftSelected =
    !isSelectedLearned &&
    (state.sandboxUnlockAll ||
      (state.sketchInsight >= reqInsight && state.manaStones >= reqMana));

  const handleStudyTheory = () => {
    const res = studyAtDesk();
    if (res.ok) {
      forgeAudio.playCoreSoakReady();
      onActorPulse();
    } else {
      forgeAudio.playUiFoley('tick');
    }
    flash(res.msg);
  };

  const handleDraftSelected = () => {
    if (isSelectedLearned) {
      forgeAudio.playUiFoley('tick');
      flash(`${selectedForm.name} blueprint is already in your folio!`);
      return;
    }
    const res = draftBlueprint(selectedForm.id);
    if (res.ok) {
      forgeAudio.playForgeComplete(false, true);
      onActorPulse();
    } else {
      forgeAudio.playUiFoley('tick');
    }
    flash(res.msg);
  };

  const executeHearthActivity = () => {
    if (selectedActivityId === 'rest') {
      const res = hearthRest();
      if (res.ok) {
        forgeAudio.playCoreSoakReady();
        onActorPulse();
      } else {
        forgeAudio.playUiFoley('tick');
      }
      flash(res.msg);
      return;
    }
    if (selectedActivityId === 'ale') {
      const res = drinkSpicedAle();
      if (res.ok) {
        forgeAudio.playCoreSoakReady();
        onActorPulse();
      } else {
        forgeAudio.playUiFoley('tick');
      }
      flash(res.msg);
      return;
    }
    if (selectedActivityId === 'stew') {
      const res = eatHearthStew();
      if (res.ok) {
        forgeAudio.playCoreSoakReady();
        onActorPulse();
      } else {
        forgeAudio.playUiFoley('tick');
      }
      flash(res.msg);
      return;
    }
    if (selectedActivityId === 'identity') {
      forgeAudio.playUiFoley('tick');
      onOpenProfile();
      return;
    }
    forgeAudio.playForgeComplete(false, true);
    advanceDay();
    flash('A new dawn begins — Stamina restored & market refreshed!');
  };

  const ACTIVITY_META: Record<
    HearthActivityId,
    {
      title: string;
      dialLabel: string;
      dialSub: string;
      dialVariant: 'gold' | 'amber' | 'teal';
      desc: string;
      disabled?: boolean;
    }
  > = {
    rest: {
      title: 'SHORT HEARTH REST (1×/DAY)',
      dialLabel: 'REST',
      dialSub: 'FREE · +35 STM',
      dialVariant: 'teal',
      desc: 'Take a quiet breath by the embers (1×/day, free): restores +35 Stamina and advances 1 Time Slot.',
      disabled: !state.sandboxUnlockAll && state.hearthRestUsedToday,
    },
    ale: {
      title: 'SPICED ALE (1×/DAY)',
      dialLabel: 'DRINK',
      dialSub: '-15 COINS',
      dialVariant: 'amber',
      desc: 'Warm hearth brew (1×/day): restores +20 Stamina and grants Steady Hand (+6% Anvil Sweet Spot until tomorrow).',
      disabled: !state.sandboxUnlockAll && (state.aleUsedToday || state.coins < 15),
    },
    stew: {
      title: 'HEARTH STEW (1×/DAY)',
      dialLabel: 'EAT',
      dialSub: '-25 COINS',
      dialVariant: 'teal',
      desc: 'Hearty meal by the fire (1×/day): restores +40 Stamina and +12 Sketch Insight without ending the day.',
      disabled: !state.sandboxUnlockAll && (state.stewUsedToday || state.coins < 25),
    },
    sleep: {
      title: 'SLEEP UNTIL DAWN',
      dialLabel: 'SLEEP',
      dialSub: `DAY ${state.day + 1}`,
      dialVariant: 'gold',
      desc: 'Rest until morning to refill Stamina, collect display sales, restock merchants, and rotate trends.',
    },
    identity: {
      title: 'PROFILE & LINEAGE',
      dialLabel: 'PROFILE',
      dialSub: `LVL ${state.smith.level}`,
      dialVariant: 'gold',
      desc: 'Inspect your race physiology, forging tolerances, keystones, and blacksmith progression.',
    },
  };

  const activeActivityMeta = ACTIVITY_META[selectedActivityId];

  const leftPanel = (
    <RuneterraPanel
      title="HEARTH & DRAFTING DESK"
      className="h-full"
      footer={
        <div className="flex items-center justify-between font-mono-num text-[10px] text-[#A09B8C]">
          <span>
            INSIGHT: <strong className="text-[#0AC8B9]">{state.sketchInsight}</strong>
          </span>
          <span>
            LEARNED:{' '}
            <strong className="text-[#f2cf83]">
              {state.learnedBlueprintIds.length}/{ITEM_FORMS.length}
            </strong>
          </span>
        </div>
      }
    >
      <RuneterraTabBar
        activeId={tab}
        onChange={setTab}
        tabs={[
          {
            id: 'drafting',
            label: 'DRAFTING',
            badge: state.ownedScrollIds.length > 0 ? state.ownedScrollIds.length : undefined,
          },
          { id: 'hearth', label: 'HEARTH' },
          { id: 'codex', label: 'CODEX', badge: ALL_CODEX_ITEMS.length },
        ]}
      />

      {tab === 'drafting' ? (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Study Action Strip */}
          <div className="p-2.5 border-b border-[#C8AA6E]/25 bg-[#07111e]/85 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-num text-[10px] text-[#7DD3FC] flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
                INSIGHT: <strong className="text-[#F0E6D2]">{state.sketchInsight}</strong>
              </span>
              <span className="font-mono-num text-[10px] text-[#C8AA6E] flex items-center gap-1">
                <ScrollText className="w-3 h-3" />
                SCROLL: <strong>{state.ownedScrollIds.length}</strong>
              </span>
            </div>
            <RuneterraButton
              variant="teal"
              size="xs"
              iconSrc={POE_UI.actions.book}
              className="w-full"
              disabled={!state.sandboxUnlockAll && state.stamina < 10}
              onClick={handleStudyTheory}
            >
              STUDY THEORY (-15 STM → +25 INS)
            </RuneterraButton>
          </div>

          {/* Equipment Category Filter Strip (ALL | WEAP | OFF | ARMOR | ACC | TOOLS) */}
          <div className="px-2 py-1.5 border-b border-[#8a683a]/30 bg-[#0d0a08]/90 flex items-center gap-1 shrink-0">
            {EQUIPMENT_FILTER_PILLS.map((cat) => {
              const active = draftCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  title={cat.title}
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    setDraftCategory(cat.id);
                  }}
                  className={`flex-1 py-0.5 font-mono-num text-[8.5px] font-bold border transition ${
                    active
                      ? 'bg-[#2a1f12] border-[#f2cf83] text-[#fff4d4]'
                      : 'bg-[#120e0a] border-[#59432d]/55 text-[#a8987f] hover:border-[#b5894b]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* 2-Column Blueprint Silhouette Drafting Grid */}
          <div className="flex-1 overflow-y-auto rt-scroll p-2.5 grid grid-cols-2 gap-2 content-start">
            {filteredDraftForms.map((f) => {
              const learned = state.learnedBlueprintIds.includes(f.id);
              const fresh = state.freshSketchIds.includes(f.id);
              const hasScroll = state.ownedScrollIds.includes(f.id);
              const study = getBlueprintStudyRule(f.id);
              const cost = hasScroll ? study.scrollInsightCost : study.insightCost;
              const isSelected = selectedFormId === f.id;
              const silState = isSelected
                ? 'selected'
                : fresh
                ? 'fresh'
                : learned
                ? 'learned'
                : hasScroll
                ? 'scroll_ready'
                : 'locked';

              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    setSelectedFormId(f.id);
                  }}
                  className={`rt-chamfer-4 p-2 border text-left transition flex flex-col items-center gap-1.5 relative ${
                    isSelected
                      ? 'bg-[#1a1812]/95 border-[#C8AA6E] shadow-[0_0_14px_rgba(200,170,110,0.28)]'
                      : learned
                      ? 'bg-[#091321]/90 border-[#38BDF8]/35 hover:border-[#C8AA6E]/75'
                      : hasScroll
                      ? 'bg-[#1a150b]/90 border-[#F59E0B]/65 hover:border-[#F59E0B]'
                      : 'bg-[#080d16]/85 border-[#C8AA6E]/20 hover:border-[#C8AA6E]/55'
                  }`}
                >
                  <BlueprintSilhouette formId={f.id} name={f.name} state={silState} size="sm" />
                  <div className="w-full text-center">
                    <div className="font-display text-[10px] font-bold text-[#F0E6D2] line-clamp-1">
                      {f.name}
                    </div>
                    <div className="font-mono-num text-[9px] mt-0.5">
                      {fresh ? (
                        <span className="text-[#0AC8B9]">✦ FRESH SKETCH</span>
                      ) : learned ? (
                        <span className="text-[#7beaf2]">✓ LEARNED</span>
                      ) : hasScroll ? (
                        <span className="text-[#F59E0B]">📜 SCROLL ({cost} INS)</span>
                      ) : (
                        <span className="text-[#A09B8C]">
                          {cost} INS{study.manaResearchCost > 0 ? ` · ${study.manaResearchCost}M` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : tab === 'hearth' ? (
        <div className="flex-1 overflow-y-auto poe-scroll p-2 grid grid-cols-2 gap-1.5 content-start">
          <RuneterraCard
            compact
            title="Hearth Rest"
            subtitle="Free · +35 STM · +1 Slot"
            iconUrl={POE_UI.actions.sleep}
            badgeText={state.hearthRestUsedToday ? 'USED' : '1×/DAY'}
            selected={selectedActivityId === 'rest'}
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              setSelectedActivityId('rest');
            }}
          />
          <RuneterraCard
            compact
            title="Spiced Ale"
            subtitle="-15 Coin · +20 STM"
            iconUrl={POE_UI.actions.ale}
            badgeText={state.aleUsedToday ? 'USED' : state.steadyHandBuff ? 'ON' : 'BUFF'}
            selected={selectedActivityId === 'ale'}
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              setSelectedActivityId('ale');
            }}
          />
          <RuneterraCard
            compact
            title="Hearth Stew"
            subtitle="-25c · +40 STM · +12 INS"
            iconUrl={POE_UI.actions.stew}
            badgeText={state.stewUsedToday ? 'USED' : 'MEAL'}
            selected={selectedActivityId === 'stew'}
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              setSelectedActivityId('stew');
            }}
          />
          <RuneterraCard
            compact
            title="Sleep (Dawn)"
            subtitle={`Day ${state.day + 1} · Full STM`}
            iconUrl={POE_UI.actions.sleep}
            selected={selectedActivityId === 'sleep'}
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              setSelectedActivityId('sleep');
            }}
          />
          <RuneterraCard
            compact
            title="Profile & Race"
            subtitle={`Lvl ${state.smith.level} · ${unspentForgePoints} FP`}
            iconUrl={POE_UI.icons.astrolabe}
            selected={selectedActivityId === 'identity'}
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              setSelectedActivityId('identity');
            }}
          />
        </div>
      ) : (
        /* 105-ITEM CLASSIFIED CODEX (60 Pyramid Uniques + 45 Canonical Wiki Artifacts) */
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="px-2 pt-2 pb-1.5 border-b border-[#8a683a]/35 bg-[#120d0a]/90 space-y-1.5 shrink-0">
            {/* Row 0: Collection Origin Toggle (ALL 105 | PYRAMID 60 | WIKI 45) */}
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: `ALL ${ALL_CODEX_ITEMS.length}` },
                  { id: 'pyramid', label: `PYRAMID ${UNIQUE_PYRAMID_ITEMS.length}` },
                  { id: 'wiki_canon', label: `WIKI ${WIKI_CANON_ITEMS.length}` },
                ] as Array<{ id: CodexSourceFilter; label: string }>
              ).map((src) => {
                const active = codexSource === src.id;
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setCodexSource(src.id);
                    }}
                    className={`flex-1 py-0.5 font-mono-num text-[8.5px] font-bold border transition ${
                      active
                        ? 'bg-[#2a1f12] border-[#f2cf83] text-[#fff4d4]'
                        : 'bg-[#120e0a] border-[#59432d]/55 text-[#a8987f] hover:border-[#b5894b]'
                    }`}
                  >
                    {src.label}
                  </button>
                );
              })}
            </div>
            {/* Row 1: Equipment Category Classification */}
            <div className="flex items-center gap-1">
              {EQUIPMENT_FILTER_PILLS.map((cat) => {
                const active = codexCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    title={cat.title}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setCodexCategory(cat.id);
                    }}
                    className={`flex-1 py-1 font-mono-num text-[8.5px] font-bold border transition ${
                      active
                        ? 'bg-[#10282e] border-[#3cc2cc] text-[#aef5fa]'
                        : 'bg-[#120e0a] border-[#59432d]/60 text-[#a8987f] hover:border-[#b5894b]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            {/* Row 2: Pyramid Tier Filter */}
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: 'ALL' },
                  { id: 1, label: 'T1' },
                  { id: 2, label: 'T2' },
                  { id: 3, label: 'T3' },
                  { id: 4, label: 'T4✦' },
                  { id: 5, label: 'T5✦' },
                ] as Array<{ id: CodexTierFilter; label: string }>
              ).map((f) => {
                const active = codexTier === f.id;
                return (
                  <button
                    key={String(f.id)}
                    type="button"
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setCodexTier(f.id);
                    }}
                    className={`flex-1 py-0.5 font-mono-num text-[9px] font-bold border transition ${
                      active
                        ? 'bg-[#2a1f12] border-[#f2cf83] text-[#fff4d4]'
                        : 'bg-[#120e0a] border-[#59432d]/55 text-[#a8987f] hover:border-[#b5894b]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto poe-scroll p-2 grid grid-cols-2 gap-2 content-start">
            {filteredCodexItems.length === 0 ? (
              <div className="col-span-2 py-8 text-center font-mono-num text-[10.5px] text-[#baa78e]">
                No uniques in this category &amp; tier combination.
              </div>
            ) : (
              filteredCodexItems.map((u) => (
                <RuneterraCard
                  key={u.id}
                  compact
                  title={u.name}
                  subtitle={`${getEquipmentCategoryLabel(getUniqueEquipSlot(u))} · ${getUniqueSubTypeLabel(u)}`}
                  iconUrl={getUniqueDisplayIconUrl(u)}
                  badgeText={
                    u.isUnique1of1
                      ? '1-OF-1'
                      : u.animatedIconUrl
                      ? `T${u.tier}✦`
                      : u.collection === 'wiki_canon'
                      ? `W·T${u.tier}`
                      : `T${u.tier}`
                  }
                  tier={u.tier}
                  selected={selectedCodexItem.id === u.id}
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    setSelectedCodexId(u.id);
                  }}
                />
              ))
            )}
          </div>
        </div>
      )}
    </RuneterraPanel>
  );

  const rightInspector =
    tab === 'drafting' ? (
      <RuneterraPanel
        title={`DRAFT · ${selectedForm.name.toUpperCase()}`}
        subtitle={
          isSelectedLearned
            ? 'RECORDED IN FOLIO'
            : hasSelectedScroll
            ? 'RECIPE SCROLL OWNED (-50%)'
            : 'BLUEPRINT RESEARCH'
        }
        titleIcon={<PenTool className="w-3.5 h-3.5 text-[#7beaf2]" />}
        accent={isSelectedLearned ? 'teal' : hasSelectedScroll ? 'amber' : 'gold'}
      >
        <div className="px-1 py-1 space-y-2">
          <div className="flex items-center gap-2.5">
            <BlueprintSilhouette
              formId={selectedForm.id}
              name={selectedForm.name}
              state={
                isSelectedFresh
                  ? 'fresh'
                  : isSelectedLearned
                  ? 'learned'
                  : hasSelectedScroll
                  ? 'scroll_ready'
                  : 'selected'
              }
              size="md"
            />
            <div className="space-y-0.5 font-mono-num text-[10px] flex-1">
              <div className="text-[#baa78e]">
                CLASS: <strong className="text-[#f3e5cc]">{selectedForm.category}</strong>
              </div>
              <div className="text-[#baa78e]">
                COST: <strong className="text-[#f2cf83]">{selectedRule.ingotCost} Ingots</strong>
              </div>
              <div className="text-[#baa78e]">
                VALUE: <strong className="text-[#7beaf2]">×{selectedRule.formMultiplier}</strong>
              </div>
              {!isSelectedLearned && (
                <div className="text-[#baa78e]">
                  DRAFT:{' '}
                  <strong className={state.sketchInsight >= reqInsight ? 'text-[#7beaf2]' : 'text-[#ff8b85]'}>
                    {reqInsight} INS
                  </strong>
                  {reqMana > 0 && (
                    <strong className={state.manaStones >= reqMana ? 'text-[#7beaf2]' : 'text-[#ff8b85]'}>
                      {' '}
                      + {reqMana} Mana
                    </strong>
                  )}
                </div>
              )}
            </div>
          </div>

          {selectedRule.extraMaterials.length > 0 && (
            <div className="flex flex-wrap gap-1 border-t border-[#8a683a]/30 pt-1.5">
              {selectedRule.extraMaterials.map((req) => {
                const def = getCraftComponentById(req.componentId);
                const have = state.components[req.componentId] ?? 0;
                return (
                  <RuneterraKeywordPill
                    key={req.componentId}
                    tone={have >= req.amount ? 'teal' : 'amber'}
                  >
                    <img
                      src={def.iconUrl}
                      alt={def.shortName}
                      className="w-4 h-4 object-contain shrink-0"
                    />
                    <span>
                      {def.shortName} {have}/{req.amount}
                    </span>
                  </RuneterraKeywordPill>
                );
              })}
            </div>
          )}

          <div className="space-y-1">
            {isSelectedFresh && (
              <RuneterraKeywordPill tone="teal" fullWidth>
                ✦ FRESH SKETCH: +10 QUALITY ON FIRST FORGE
              </RuneterraKeywordPill>
            )}
            {isSelectedLearned && !isSelectedFresh && (
              <RuneterraKeywordPill tone="gold" fullWidth>
                <CheckCircle2 className="w-3 h-3" /> BLUEPRINT LEARNED
              </RuneterraKeywordPill>
            )}
            {feedback && (
              <RuneterraKeywordPill tone="teal" fullWidth>
                {feedback}
              </RuneterraKeywordPill>
            )}
          </div>
        </div>
      </RuneterraPanel>
    ) : tab === 'codex' ? (
      (() => {
        const pal = RARITY_COLOR_PALETTES[selectedCodexItem.rarity] ?? RARITY_COLOR_PALETTES.Normal;
        return (
          <RuneterraPanel
            title={selectedCodexItem.name}
            subtitle={`TIER ${selectedCodexItem.tier} · ${selectedCodexItem.rarity.toUpperCase()}`}
            accent={selectedCodexItem.tier >= 4 ? 'teal' : 'gold'}
          >
            <div className="p-3 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full blur-md opacity-55"
                    style={{ backgroundColor: pal.accentHex }}
                  />
                  <img
                    src={getUniqueDisplayIconUrl(selectedCodexItem)}
                    alt={selectedCodexItem.name}
                    className="relative w-16 h-16 object-contain"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <span
                    className="inline-block px-2 py-0.5 border font-display text-[9.5px] font-bold tracking-[0.14em] uppercase"
                    style={{
                      borderColor: `${pal.accentHex}aa`,
                      color: pal.accentLightHex,
                      background: `${pal.accentHex}24`,
                    }}
                  >
                    {pal.tierLabel}
                  </span>
                  {selectedCodexItem.animatedIconUrl && (
                    <div className="font-mono-num text-[9.5px] font-bold text-[#7beaf2]">
                      ✦ LIVE 30-FPS ANIMATED
                    </div>
                  )}
                  {selectedCodexItem.collection === 'wiki_canon' && (
                    <div className="font-mono-num text-[9.5px] font-bold text-[#f2cf83]">
                      {selectedCodexItem.isUnique1of1
                        ? '✦ WIKI CANON · 1-OF-1 SINGULARITY'
                        : '✦ WIKI CANON ARTIFACT'}
                    </div>
                  )}
                  <div className="font-mono-num text-[10px] text-[#baa78e] uppercase">
                    {getEquipmentCategoryLabel(getUniqueEquipSlot(selectedCodexItem))} ·{' '}
                    {getUniqueSubTypeLabel(selectedCodexItem)}
                  </div>
                </div>
              </div>

              <div className="p-2 bg-[#0c0a09]/90 border border-[#8a683a]/35 space-y-0.5">
                <div
                  className="font-display text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: pal.accentLightHex }}
                >
                  ✦ {selectedCodexItem.passiveTitle}
                </div>
                <div className="text-[10.5px] text-[#ded6c8] leading-snug">
                  {selectedCodexItem.passiveDesc}
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                <RuneterraKeywordPill tone="gold">
                  {selectedCodexItem.primaryMetalId.toUpperCase()}
                </RuneterraKeywordPill>
                {selectedCodexItem.secondaryMetalId && (
                  <RuneterraKeywordPill tone="amber">
                    × {selectedCodexItem.secondaryMetalId.toUpperCase()}
                  </RuneterraKeywordPill>
                )}
                {selectedCodexItem.signatureAccent && (
                  <RuneterraKeywordPill tone="teal">
                    + {selectedCodexItem.signatureAccent.replace(/-/g, ' ').toUpperCase()}
                  </RuneterraKeywordPill>
                )}
              </div>

              <p className="text-[10.5px] text-[#c7c0b0] leading-snug border-t border-[#8a683a]/25 pt-2">
                {selectedCodexItem.lore}
              </p>
            </div>
          </RuneterraPanel>
        );
      })()
    ) : (
      <RuneterraPanel
        title={activeActivityMeta.title}
        titleIcon={<Sparkles className="w-3.5 h-3.5" />}
        accent={state.steadyHandBuff ? 'amber' : 'gold'}
      >
        <div className="p-3.5 space-y-3">
          <RuneterraProgressBar
            label="STAMINA"
            valueLabel={`${state.stamina}/${state.maxStamina}`}
            value={state.stamina}
            max={state.maxStamina}
            tone={state.stamina < 20 ? 'danger' : 'teal'}
          />
          <p className="text-[11px] text-[#c7c0b0] leading-snug border-t border-[#C8AA6E]/20 pt-2">
            {activeActivityMeta.desc}
          </p>
          <div className="space-y-1.5 pt-0.5">
            <RuneterraKeywordPill tone={isRecovering ? 'teal' : 'gold'} fullWidth>
              {isRecovering
                ? `TIME: ${state.timeOfDay.toUpperCase()} · WARMTH +1 STM / 12S`
                : `TIME: ${state.timeOfDay.toUpperCase()} · STAMINA FULL`}
            </RuneterraKeywordPill>
            <RuneterraKeywordPill tone="amber" fullWidth>
              ✦ {worldEvent.name}
            </RuneterraKeywordPill>
            {feedback && (
              <RuneterraKeywordPill tone="teal" fullWidth>
                {feedback}
              </RuneterraKeywordPill>
            )}
          </div>
        </div>
      </RuneterraPanel>
    );

  const rightDial =
    tab === 'drafting' ? (
      <RuneterraDialButton
        label={isSelectedLearned ? 'LEARNED' : 'SKETCH'}
        sublabel={
          isSelectedLearned
            ? '✓ RECORDED'
            : `${reqInsight} INS${reqMana > 0 ? ` · ${reqMana}M` : ''}`
        }
        hotkey="CLICK"
        variant={isSelectedLearned ? 'teal' : 'gold'}
        disabled={isSelectedLearned || !canDraftSelected}
        onClick={handleDraftSelected}
      />
    ) : tab === 'codex' ? (
      <RuneterraDialButton
        label="INSPECT"
        sublabel={selectedCodexItem.animatedIconUrl ? 'LIVE ANIMATED' : `TIER ${selectedCodexItem.tier}`}
        hotkey="CLICK"
        iconSrc={getUniqueDisplayIconUrl(selectedCodexItem)}
        variant={selectedCodexItem.animatedIconUrl ? 'teal' : 'gold'}
        onClick={() => {
          forgeAudio.playUiFoley('metal');
          setShowcaseCodexOpen(true);
        }}
      />
    ) : (
      <RuneterraDialButton
        label={activeActivityMeta.dialLabel}
        sublabel={activeActivityMeta.dialSub}
        hotkey="CLICK"
        variant={activeActivityMeta.dialVariant}
        disabled={activeActivityMeta.disabled}
        onClick={executeHearthActivity}
      />
    );

  return (
    <>
      <GameSceneShell
        leftPanel={leftPanel}
        rightInspector={rightInspector}
        rightDial={rightDial}
      />
      <UniqueRelicShowcaseModal
        item={showcaseCodexOpen ? selectedCodexItem : null}
        onClose={() => setShowcaseCodexOpen(false)}
        onPrev={() => stepCodexShowcase(-1)}
        onNext={() => stepCodexShowcase(1)}
      />
    </>
  );
};
