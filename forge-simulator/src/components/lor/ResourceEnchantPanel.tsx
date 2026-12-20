import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Dices,
  Flame,
  Hammer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  AFFINITY_STONES,
  doesArmoryItemMatchQuest,
  evaluateAffinitySynergy,
  type AffinityStoneId,
  type ArmoryItem,
} from '../../data/economyData';
import {
  computeTemperPreview,
  getEffectiveTemperedEPI,
  getNextPendingMilestone,
  TEMPER_MILESTONES,
} from '../../data/phase3Data';
import {
  useGameStore,
  type ForgeCompletionSummary,
} from '../../store/useGameStore';
import type { MetalEntry } from '../../types/forge';
import { getFormIconUrl } from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import { computeRpgWeaponStats } from '../../utils/weaponStats';
import { AltarSlot } from '../ui/AltarSlot';
import {
  RuneterraButton,
  RuneterraCard,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraProgressBar,
  RuneterraTabBar,
} from '../ui/RuneterraPrimitives';

interface ResourceEnchantPanelProps {
  armoryItem: ArmoryItem | null;
  completion: ForgeCompletionSummary | null;
  metals: MetalEntry[];
  onRerollName: (itemId: string) => void;
  onOpenShowcase?: (itemId: string) => void;
  onForgeNew: () => void;
  onGoToMarket: () => void;
  onGoToQuests: () => void;
}

type AltarRightTab = 'temper' | 'affinity';

/**
 * Step 6 — Forged Item Reveal Card + Tempering (+1..+99 & Annealing) + Affinity Stones
 * 100% locked to RuneterraPrimitives with a single-row tab bar.
 */
export const ResourceEnchantPanel: React.FC<ResourceEnchantPanelProps> = ({
  armoryItem,
  completion,
  metals,
  onRerollName,
  onOpenShowcase,
  onForgeNew,
  onGoToMarket,
  onGoToQuests,
}) => {
  const {
    state,
    activeQuests,
    enchantArmoryItem,
    quickSellItem,
    toggleListForSale,
    temperArmoryItem,
    annealArmoryItem,
    selectTemperMilestone,
    synchronizeUniqueItem,
  } = useGameStore();

  const [rightTab, setRightTab] = useState<AltarRightTab>('temper');
  const [selectedStoneId, setSelectedStoneId] = useState<AffinityStoneId>('fire_stone');
  const [useStabilizer, setUseStabilizer] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<{
    tone: 'teal' | 'danger' | 'amber' | 'gold';
    text: string;
  } | null>(null);
  const [soldFeedback, setSoldFeedback] = useState<string | null>(null);

  const liveItem = armoryItem
    ? state.armory.find((a) => a.id === armoryItem.id) ?? armoryItem
    : null;
  const isStillInArmory = Boolean(
    liveItem && state.armory.some((a) => a.id === liveItem.id)
  );

  if (!liveItem) {
    return (
      <RuneterraPanel title="FORGE ALTAR" className="max-w-md mx-auto">
        <div className="p-6 text-center space-y-3">
          <div className="font-display text-sm font-bold text-[#F0E6D2]">
            {soldFeedback ?? 'Belum ada karya aktif di Altar.'}
          </div>
          <RuneterraButton variant="gold" size="md" onClick={onForgeNew}>
            MULAI TEMPA BARU
          </RuneterraButton>
        </div>
      </RuneterraPanel>
    );
  }

  const isSlag = liveItem.grade === 'SLAG';
  const primaryMetal =
    metals.find((m) => m.id === liveItem.primaryMetalId) ?? metals[0];
  const selectedStone =
    AFFINITY_STONES.find((s) => s.id === selectedStoneId) ?? AFFINITY_STONES[0];
  const selectedStock = state.affinityStones[selectedStoneId] ?? 0;
  const synergyPreview = evaluateAffinitySynergy(selectedStone, primaryMetal);

  const temperLevel = liveItem.temperLevel ?? 0;
  const temperFatigue = liveItem.temperFatigue ?? 0;
  const syncPercent = liveItem.syncPercent ?? 0;
  const effectiveEPI = getEffectiveTemperedEPI(liveItem);
  const rpgStats = computeRpgWeaponStats(liveItem);
  const pendingMilestone = getNextPendingMilestone(liveItem);
  const matchingQuest = activeQuests.find((q) => doesArmoryItemMatchQuest(liveItem, q)) ?? null;

  const temperPreview = computeTemperPreview({
    item: liveItem,
    smith: state.smith,
    completedTrialCount: state.completedTrialIds.length,
    useStabilizer,
    insightStacks: state.temperInsightStacks,
  });

  const handleInfuse = () => {
    const res = enchantArmoryItem(liveItem.id, selectedStoneId, primaryMetal);
    if (!res.ok) {
      forgeAudio.playUiFoley('tick');
      setStatusBanner({ tone: 'danger', text: res.reason ?? 'Gagal melakukan infusi.' });
      return;
    }
    forgeAudio.playForgeComplete(false, res.synergy?.status === 'SYNERGY');
    setStatusBanner({
      tone: res.synergy?.status === 'THERMAL_SHOCK' ? 'danger' : 'teal',
      text: `${res.synergy?.label}: ${res.synergy?.detail} Harga Jual: ${res.updatedItem?.sellPrice} Coin!`,
    });
  };

  const handleTemperOnce = () => {
    const res = temperArmoryItem(liveItem.id, useStabilizer);
    if (!res.ok) {
      forgeAudio.playUiFoley('tick');
      setStatusBanner({ tone: 'danger', text: res.message });
      return;
    }
    if (res.outcome === 'SUCCESS') {
      forgeAudio.playAnvilStrike('perfect', 'precision');
      setStatusBanner({ tone: res.unlockedMilestone ? 'gold' : 'teal', text: res.message });
    } else if (res.outcome === 'KINTSUGI_RESCUED') {
      forgeAudio.playForgeComplete(true, true);
      setStatusBanner({ tone: 'gold', text: res.message });
    } else if (res.outcome === 'THERMAL_SLIP') {
      forgeAudio.playAnvilStrike('solid', 'fold');
      setStatusBanner({ tone: 'amber', text: res.message });
    } else {
      forgeAudio.playAnvilStrike('sloppy', 'heavy');
      setStatusBanner({ tone: 'danger', text: res.message });
    }
  };

  const handleAnneal = () => {
    const res = annealArmoryItem(liveItem.id);
    if (!res.ok) {
      forgeAudio.playUiFoley('tick');
      setStatusBanner({ tone: 'danger', text: res.msg });
      return;
    }
    forgeAudio.playQuenchHiss('clean');
    setStatusBanner({ tone: 'teal', text: res.msg });
  };

  const handlePickMilestone = (checkpoint: 25 | 50 | 75 | 99, optionId: string) => {
    const res = selectTemperMilestone(liveItem.id, checkpoint, optionId);
    if (res.ok) {
      forgeAudio.playForgeComplete(true, true);
      setStatusBanner({ tone: 'gold', text: res.msg });
    }
  };

  const handleSyncUnique = () => {
    const res = synchronizeUniqueItem(liveItem.id);
    if (!res.ok) {
      forgeAudio.playUiFoley('tick');
      setStatusBanner({ tone: 'danger', text: res.msg });
      return;
    }
    forgeAudio.playForgeComplete(true, true);
    setStatusBanner({ tone: 'gold', text: res.msg });
  };

  const totalManaNeeded =
    temperPreview.phaseInfo.manaStoneCost + (useStabilizer ? temperPreview.stabilizerManaCost : 0);
  const itemBattleXp = liveItem.battleTestedXp ?? 0;
  const itemWins = liveItem.expeditionWins ?? 0;
  const needsSingularityBattleXp =
    !state.sandboxUnlockAll &&
    temperPreview.singularityBattleXpRequired > 0 &&
    itemBattleXp < temperPreview.singularityBattleXpRequired;
  const canAffordTemper =
    !needsSingularityBattleXp &&
    (state.sandboxUnlockAll ||
      (state.coins >= temperPreview.phaseInfo.coinCost &&
        state.manaStones >= totalManaNeeded &&
        state.renown >= temperPreview.phaseInfo.renownRequired));

  return (
    <div className="w-full max-w-5xl mx-auto max-h-[calc(100vh-5.5rem)] overflow-y-auto rt-scroll pr-1 space-y-3 animate-step-enter">
      {/* Completion Ribbon */}
      {completion && (
        <RuneterraPanel accent={completion.levelsGained > 0 ? 'amber' : 'teal'}>
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <RuneterraKeywordPill tone="teal">✦ {completion.xpSummary}</RuneterraKeywordPill>
              {completion.levelsGained > 0 && (
                <RuneterraKeywordPill tone="gold">
                  <TrendingUp className="w-3 h-3" /> LEVEL UP · LVL {completion.newLevel} (+
                  {completion.levelsGained} FP)
                </RuneterraKeywordPill>
              )}
              {completion.pickaxeUpgradedTo && (
                <RuneterraKeywordPill tone="teal">
                  PICKAXE UPGRADED → TIER {completion.pickaxeUpgradedTo}
                </RuneterraKeywordPill>
              )}
              {completion.scrapRecovered > 0 && (
                <RuneterraKeywordPill tone="danger">
                  SCRAP RECOVERY: +{completion.scrapRecovered}
                </RuneterraKeywordPill>
              )}
              {completion.discoveries.map((d, i) => (
                <RuneterraKeywordPill key={i} tone="amber">
                  ✦ NEW CODEX: {d}
                </RuneterraKeywordPill>
              ))}
            </div>

            <RuneterraButton variant="obsidian" size="xs" onClick={onGoToQuests}>
              PROVING &amp; QUESTS →
            </RuneterraButton>
          </div>
        </RuneterraPanel>
      )}

      {/* 2-Column Chamfered Reveal & Tempering/Enchantment Station */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* LEFT 5 COLS: Forged Item Reveal Card */}
        <RuneterraPanel
          className="lg:col-span-5"
          title={`${liveItem.result.name}${
            liveItem.result.isUnique1of1
              ? ` · ${syncPercent}%`
              : temperLevel > 0
              ? ` +${temperLevel}`
              : ''
          }`}
          subtitle={`${liveItem.formName.toUpperCase()} · ${liveItem.primaryMetalName.toUpperCase()} (T${liveItem.thermalTier}) · ${liveItem.result.rarity.toUpperCase()}`}
          accent={
            isSlag
              ? 'danger'
              : liveItem.isStressed
              ? 'danger'
              : temperLevel >= 25 || liveItem.grade === 'S'
              ? 'amber'
              : 'gold'
          }
          headerRight={
            <div className="flex items-center gap-1.5">
              {!isSlag && onOpenShowcase && (
                <button
                  type="button"
                  onClick={() => {
                    forgeAudio.playUiFoley('metal');
                    onOpenShowcase(liveItem.id);
                  }}
                  title="Buka Close-Up Weapon Showcase"
                  className="px-1.5 py-1 border border-[#C8AA6E]/55 hover:border-[#F0E6D2] bg-[#080d16] text-[9px] font-display font-bold tracking-wider uppercase text-[#F3D68C]"
                >
                  ✦ VIEW
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  forgeAudio.playUiFoley('tick');
                  onRerollName(liveItem.id);
                }}
                title="Reroll Nama"
                className="p-1 border border-[#C8AA6E]/45 hover:border-[#F0E6D2] bg-[#080d16] text-[#C8AA6E]"
              >
                <Dices className="w-3.5 h-3.5" />
              </button>
              <RuneterraKeywordPill
                tone={liveItem.grade === 'S' ? 'gold' : isSlag ? 'danger' : 'teal'}
              >
                {liveItem.grade}
              </RuneterraKeywordPill>
            </div>
          }
        >
          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex justify-center">
                <AltarSlot
                  blazing={
                    !isSlag &&
                    (liveItem.grade === 'S' ||
                      liveItem.affinity !== 'None' ||
                      temperLevel >= 10 ||
                      syncPercent >= 20)
                  }
                  size="md"
                  badge={
                    liveItem.result.isUnique1of1
                      ? `SYNC ${syncPercent}%`
                      : temperLevel > 0
                      ? `+${temperLevel} · ${
                          liveItem.affinity !== 'None' ? liveItem.affinity : liveItem.result.rarity
                        }`
                      : liveItem.affinity !== 'None'
                      ? liveItem.affinity
                      : liveItem.result.rarity
                  }
                >
                  <img
                    src={getFormIconUrl(liveItem.formId, isSlag)}
                    alt={liveItem.result.name}
                    className="w-full h-full object-cover"
                  />
                </AltarSlot>
              </div>

              {/* Discipline Finishing Badges (Runeword / Hamon / Pure Steel / Ergonomics) */}
              {liveItem.result.disciplineBadges && liveItem.result.disciplineBadges.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1">
                  {liveItem.result.disciplineBadges.map((b, idx) => (
                    <RuneterraKeywordPill
                      key={idx}
                      tone={b.includes('RUNEWORD') ? 'teal' : b.includes('HAMON') ? 'amber' : 'gold'}
                    >
                      {b}
                    </RuneterraKeywordPill>
                  ))}
                </div>
              )}

              {/* Live Guild Quest Match Alert! */}
              {isStillInArmory && matchingQuest && (
                <div className="p-2 bg-[#092228]/90 border border-[#0AC8B9] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-[10px] font-bold text-[#0AC8B9] truncate">
                      ✦ COCOK KONTRAK: {matchingQuest.title.toUpperCase()}
                    </div>
                    <div className="font-mono-num text-[9px] text-[#F0E6D2]">
                      +{matchingQuest.rewardCoins}c · +{matchingQuest.rewardXp} XP
                    </div>
                  </div>
                  <RuneterraButton variant="teal" size="xs" onClick={onGoToQuests}>
                    SERAHKAN →
                  </RuneterraButton>
                </div>
              )}

              {/* Full 6-Stat RPG Weapon Sheet */}
              <div className="grid grid-cols-3 gap-1.5 text-center font-mono-num text-[10px] bg-[#080d16] p-2 border border-[#C8AA6E]/30">
                <div>
                  <div className="text-[#A09B8C]">{rpgStats.primaryLabel}</div>
                  <div className="text-sm font-black text-[#F59E0B]">{rpgStats.primaryValue}</div>
                </div>
                <div>
                  <div className="text-[#A09B8C]">CRIT %</div>
                  <div className="text-sm font-bold text-[#0AC8B9]">{rpgStats.critRatePct}%</div>
                </div>
                <div>
                  <div className="text-[#A09B8C]">PIERCE</div>
                  <div className="text-sm font-bold text-[#F0E6D2]">{rpgStats.armorPiercePct}%</div>
                </div>
                <div>
                  <div className="text-[#A09B8C]">SPD / WT</div>
                  <div className="text-[11px] font-bold text-[#F0E6D2]">
                    {rpgStats.attackSpeed} · {rpgStats.weightKg}kg
                  </div>
                </div>
                <div>
                  <div className="text-[#A09B8C]">DUR</div>
                  <div className="text-[11px] font-bold text-[#C8AA6E]">
                    {rpgStats.durability} · EPI {effectiveEPI}
                  </div>
                </div>
                <div>
                  <div className="text-[#A09B8C]">SELL</div>
                  <div className="text-sm font-black text-[#F59E0B]">{liveItem.sellPrice}c</div>
                </div>
              </div>

              {/* Status Pills & Traits */}
              <div className="space-y-1 max-h-24 overflow-y-auto rt-scroll pr-1">
                {itemBattleXp > 0 && (
                  <RuneterraKeywordPill tone="gold" fullWidth>
                    ⚔️ BATTLE-TESTED: {itemBattleXp} XP · {itemWins}X MENANG (+{temperPreview.battleXpBonus}% TEMPER)
                  </RuneterraKeywordPill>
                )}
                {liveItem.isStressed && (
                  <RuneterraKeywordPill tone="danger" fullWidth>
                    <AlertTriangle className="w-3 h-3 shrink-0" /> STRESSED — BUTUH ANNEALING!
                  </RuneterraKeywordPill>
                )}
                {liveItem.isKintsugiMended && (
                  <RuneterraKeywordPill tone="gold" fullWidth>
                    <Sparkles className="w-3 h-3 shrink-0" /> KINTSUGI-MENDED (GOLDEN SEAMS)
                  </RuneterraKeywordPill>
                )}
                {liveItem.isWarped && (
                  <RuneterraKeywordPill tone="amber" fullWidth>
                    WARPED EDGE (+10% EPI / -14 DUR)
                  </RuneterraKeywordPill>
                )}
                {liveItem.result.traits.map((t, i) => (
                  <RuneterraKeywordPill key={i} tone="teal" fullWidth>
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span className="truncate">{t}</span>
                  </RuneterraKeywordPill>
                ))}
                {liveItem.result.diagnostics.map((d, i) => (
                  <RuneterraKeywordPill key={i} tone="danger" fullWidth title={d.detail}>
                    <span className="truncate">
                      {d.title}: {d.detail}
                    </span>
                  </RuneterraKeywordPill>
                ))}
              </div>
            </div>

            {/* Footer Controls */}
            <div className="space-y-2 pt-2 border-t border-[#C8AA6E]/25">
              {isStillInArmory ? (
                <div className="grid grid-cols-2 gap-2">
                  <RuneterraButton
                    variant="gold"
                    size="xs"
                    onClick={() => {
                      const earned = quickSellItem(liveItem.id);
                      forgeAudio.playUiFoley('metal');
                      setSoldFeedback(`Terjual: ${liveItem.result.name} (+${earned} Coin)`);
                    }}
                  >
                    <Coins className="w-3.5 h-3.5" /> SELL +{liveItem.sellPrice}C
                  </RuneterraButton>
                  <RuneterraButton
                    variant={liveItem.listedForSale ? 'teal' : 'obsidian'}
                    size="xs"
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      toggleListForSale(liveItem.id);
                    }}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    {liveItem.listedForSale
                      ? 'ON DISPLAY ✓'
                      : `DISPLAY +${Math.round(liveItem.sellPrice * 1.15)}C`}
                  </RuneterraButton>
                </div>
              ) : (
                <RuneterraKeywordPill tone="gold" fullWidth>
                  {soldFeedback}
                </RuneterraKeywordPill>
              )}

              <div className="grid grid-cols-2 gap-2">
                <RuneterraButton variant="obsidian" size="xs" onClick={onGoToMarket}>
                  WEAPON SHOP →
                </RuneterraButton>
                <RuneterraButton variant="gold" size="xs" onClick={onForgeNew}>
                  <RotateCcw className="w-3 h-3" /> FORGE NEW
                </RuneterraButton>
              </div>
            </div>
          </div>
        </RuneterraPanel>

        {/* RIGHT 7 COLS: TEMPERING (+1..+99 & ANNEALING) | AFFINITY STONES */}
        <RuneterraPanel
          className="lg:col-span-7"
          title={
            rightTab === 'temper'
              ? liveItem.result.isUnique1of1
                ? 'AKASHIC SYNCHRONIZATION (1-OF-1 FINALITY LOCK)'
                : `OVER-TEMPERING +1–+99 · ${temperPreview.phaseInfo.name.toUpperCase()}`
              : 'BATU AFINITAS TAMBANG (OPSI NON-RUNESMITH)'
          }
          accent={rightTab === 'temper' ? (liveItem.isStressed ? 'danger' : 'amber') : 'teal'}
        >
          {/* Single clean tab row */}
          <RuneterraTabBar
            activeId={rightTab}
            onChange={setRightTab}
            tabs={[
              {
                id: 'temper',
                label: liveItem.result.isUnique1of1
                  ? `SYNC (${syncPercent}%)`
                  : `OVER-TEMPER (+${temperLevel}/99)`,
                badge: pendingMilestone ? '★' : liveItem.isStressed ? '!' : undefined,
              },
              {
                id: 'affinity',
                label: 'BATU AFINITAS (TAMBANG)',
                badge: liveItem.affinity !== 'None' ? liveItem.affinity.toUpperCase() : undefined,
              },
            ]}
          />

          {isSlag ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-2">
              <AlertTriangle className="w-8 h-8 text-[#EF4444]" />
              <div className="font-display text-sm font-bold uppercase text-[#FCA5A5]">
                Shattered Slag Tidak Bisa Di-Temper atau Di-Enchant
              </div>
              <p className="text-xs text-[#A09B8C] max-w-md">
                25% nilai bahan telah diselamatkan sebagai Scrap. Daur ulang 4 Scrap menjadi Iron
                Ingot di Kuali Smelt!
              </p>
            </div>
          ) : rightTab === 'temper' ? (
            liveItem.result.isUnique1of1 ? (
              /* 1-OF-1 GODLY / COSMIC SYNCHRONIZATION MODE */
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="p-3 bg-[#0c0a18]/90 border border-[#C8AA6E]/40 space-y-2">
                    <div className="font-display text-xs font-bold uppercase text-[#F59E0B]">
                      FINALITY LOCK — HUKUM TUNGGAL (1-OF-1)
                    </div>
                    <p className="text-xs text-[#c7c0b0] leading-relaxed">
                      Artefak <strong>{liveItem.result.rarity}</strong> tidak dapat dipalu ulang
                      melalui Tempering +1–+99. Tingkatkan ikatan resonansinya hingga{' '}
                      <strong>100% Akashic Bond</strong> menggunakan Mana Stone!
                    </p>
                  </div>

                  <RuneterraProgressBar
                    label="AKASHIC SYNCHRONIZATION"
                    valueLabel={`${syncPercent}% / 100%`}
                    value={syncPercent}
                    max={100}
                    tone="gold"
                  />

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-num bg-[#080d16] p-3 border border-[#C8AA6E]/25">
                    <div className="text-[#A09B8C]">
                      CURRENT EPI: <strong className="text-[#0AC8B9]">{effectiveEPI}</strong>
                    </div>
                    <div className="text-[#A09B8C]">
                      COST: <strong className="text-[#F59E0B]">120 Coin + 2 Mana Stone</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {statusBanner && (
                    <RuneterraKeywordPill tone={statusBanner.tone} fullWidth>
                      {statusBanner.text}
                    </RuneterraKeywordPill>
                  )}
                  <RuneterraButton
                    variant="gold"
                    size="md"
                    className="w-full"
                    disabled={
                      !isStillInArmory ||
                      syncPercent >= 100 ||
                      (!state.sandboxUnlockAll && (state.coins < 120 || state.manaStones < 2))
                    }
                    onClick={handleSyncUnique}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {syncPercent >= 100
                        ? '100% AKASHIC BOND TERCAPAI'
                        : 'SYNCHRONIZE +10% (120C + 2 MANA)'}
                    </span>
                  </RuneterraButton>
                </div>
              </div>
            ) : (
              /* STANDARD +1..+99 TEMPERING, ANNEALING & MILESTONE EVOLUTION */
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  {/* Pending Milestone Evolution Choice Banner */}
                  {pendingMilestone && (
                    <div className="p-3 bg-[#151109]/95 border border-[#F59E0B]/75 space-y-2 animate-step-enter">
                      <div className="flex items-center gap-2 font-display text-xs font-bold uppercase text-[#F59E0B]">
                        <Award className="w-4 h-4" />
                        <span>{TEMPER_MILESTONES[pendingMilestone].title} — PILIH EVOLUSI!</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {TEMPER_MILESTONES[pendingMilestone].options.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handlePickMilestone(pendingMilestone, opt.id)}
                            className="text-left p-2.5 bg-[#080d16] border border-[#C8AA6E]/55 hover:border-[#F59E0B] hover:bg-[#1a150b] transition-colors space-y-1"
                          >
                            <div className="font-display text-[11px] font-bold text-[#F0E6D2]">
                              ✦ {opt.label}
                            </div>
                            <div className="text-[10px] text-[#A09B8C] leading-snug">
                              {opt.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Progress Bars: Temper Level & Metal Fatigue */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <RuneterraProgressBar
                      label={`PHASE ${temperPreview.phaseInfo.phase} · ${temperPreview.phaseInfo.rangeLabel}`}
                      valueLabel={`+${temperLevel} / +99 (${temperPreview.projectedMultiplier}x)`}
                      value={temperLevel}
                      max={99}
                      tone="gold"
                    />
                    <RuneterraProgressBar
                      label={liveItem.isStressed ? 'METAL FATIGUE (STRESSED!)' : 'METAL FATIGUE'}
                      valueLabel={`${temperFatigue}%`}
                      value={temperFatigue}
                      max={100}
                      tone={liveItem.isStressed || temperFatigue >= 65 ? 'danger' : 'amber'}
                    />
                  </div>

                  {/* Transparent Rate Breakdown Ledger */}
                  <div className="p-3 bg-[#080d16]/92 border border-[#C8AA6E]/35 space-y-1.5 font-mono-num text-[11px]">
                    <div className="flex justify-between text-[#A09B8C]">
                      <span>Base Rate (+{temperLevel} → +{temperPreview.nextLevel}):</span>
                      <strong className="text-[#F0E6D2]">{temperPreview.baseRate}%</strong>
                    </div>
                    <div className="flex justify-between text-[#A09B8C]">
                      <span>Thermal + Mentor Trials ({state.completedTrialIds.length}/7) + Insight ({state.temperInsightStacks}):</span>
                      <strong className="text-[#0AC8B9]">
                        +{temperPreview.thermalBonus + temperPreview.mentorBonus + temperPreview.insightBonus}%
                      </strong>
                    </div>
                    <div className="flex justify-between text-[#A09B8C]">
                      <span>Battle-Tested XP ({itemBattleXp} XP di Proving Grounds):</span>
                      <strong className={temperPreview.battleXpBonus > 0 ? 'text-[#C8AA6E]' : 'text-[#64748b]'}>
                        +{temperPreview.battleXpBonus}%
                      </strong>
                    </div>
                    <div className="flex justify-between text-[#A09B8C]">
                      <span>Stabilizer Flux {useStabilizer ? '(AKTIF)' : '(OFF)'}:</span>
                      <strong className={useStabilizer ? 'text-[#F59E0B]' : 'text-[#64748b]'}>
                        +{temperPreview.stabilizerBonus}%
                      </strong>
                    </div>
                    <div className="flex justify-between text-[#A09B8C]">
                      <span>Fatigue &amp; Stressed Penalty:</span>
                      <strong className="text-[#EF4444]">
                        -{temperPreview.fatiguePenalty + temperPreview.stressedPenalty}%
                      </strong>
                    </div>
                    <div className="flex justify-between items-center pt-1.5 border-t border-[#C8AA6E]/25">
                      <span className="font-display text-xs font-bold uppercase text-[#C8AA6E]">
                        TOTAL SUCCESS RATE &gt;&gt;&gt;
                      </span>
                      <strong
                        className={`text-base font-black ${
                          temperPreview.totalRate >= 70
                            ? 'text-[#0AC8B9]'
                            : temperPreview.totalRate >= 45
                            ? 'text-[#F59E0B]'
                            : 'text-[#EF4444]'
                        }`}
                      >
                        {temperPreview.totalRate}%
                      </strong>
                    </div>
                  </div>

                  {/* Cost & Risk Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    <RuneterraKeywordPill tone="amber">
                      COST: {temperPreview.phaseInfo.coinCost}C
                      {totalManaNeeded > 0 ? ` + ${totalManaNeeded} MANA` : ''}
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone={temperPreview.phaseInfo.phase >= 3 ? 'danger' : 'gold'}>
                      RISIKO: {temperPreview.phaseInfo.riskLabel}
                    </RuneterraKeywordPill>
                    {state.smith.keystones.kintsugiDoctrine && (
                      <RuneterraKeywordPill tone="gold">KINTSUGI SAVER READY</RuneterraKeywordPill>
                    )}
                    {needsSingularityBattleXp && (
                      <RuneterraKeywordPill tone="danger" fullWidth>
                        SINGULARITY (+91–+99) WAJIB ≥{temperPreview.singularityBattleXpRequired} BATTLE-XP (UJI DI QUESTS → PROVING GROUNDS!)
                      </RuneterraKeywordPill>
                    )}
                  </div>
                </div>

                {/* Controls: Stabilizer Toggle, Annealing & Main Temper Button */}
                <div className="space-y-2 pt-2 border-t border-[#C8AA6E]/20">
                  {statusBanner && (
                    <RuneterraKeywordPill tone={statusBanner.tone} fullWidth>
                      {statusBanner.text}
                    </RuneterraKeywordPill>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <RuneterraButton
                      variant={useStabilizer ? 'gold' : 'obsidian'}
                      size="xs"
                      onClick={() => {
                        forgeAudio.playUiFoley('tick');
                        setUseStabilizer((v) => !v);
                      }}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        {useStabilizer ? 'STABILIZER ON (+18%)' : 'USE STABILIZER (1 MANA)'}
                      </span>
                    </RuneterraButton>
                    <RuneterraButton
                      variant={liveItem.isStressed ? 'danger' : 'teal'}
                      size="xs"
                      disabled={!isStillInArmory || (!liveItem.isStressed && temperFatigue <= 0)}
                      onClick={handleAnneal}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>
                        ANNEAL ({temperPreview.annealCoinCost}C · {temperPreview.annealStaminaCost}
                        STM)
                      </span>
                    </RuneterraButton>
                  </div>

                  <RuneterraButton
                    variant={temperLevel >= 99 ? 'teal' : 'gold'}
                    size="md"
                    className="w-full"
                    disabled={
                      !isStillInArmory ||
                      temperLevel >= 99 ||
                      Boolean(pendingMilestone) ||
                      !canAffordTemper
                    }
                    onClick={handleTemperOnce}
                  >
                    <Hammer className="w-4 h-4" />
                    <span>
                      {temperLevel >= 99
                        ? 'APEX MASTERWORK (+99 MAX)'
                        : pendingMilestone
                        ? `PILIH MILESTONE +${pendingMilestone} DAHULU`
                        : `TEMPER → +${temperPreview.nextLevel} (${temperPreview.totalRate}%)`}
                    </span>
                  </RuneterraButton>
                </div>
              </div>
            )
          ) : (
            /* RESOURCE-BASED AFFINITY STONE ENCHANTMENT */
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              {liveItem.affinity !== 'None' && !liveItem.affinityStoneUsed ? (
                <div className="p-2.5 bg-[#092126]/90 border border-[#0AC8B9] text-[11px] text-[#F0E6D2] leading-snug">
                  <strong className="text-[#0AC8B9]">
                    ✦ AFINITAS MEJA DISIPLIN AKTIF ({liveItem.affinity.toUpperCase()} +
                    {liveItem.affinityPower}):
                  </strong>{' '}
                  Senjata ini sudah memiliki elemen dari ukiran Rune / Core / Hamon Step 5 dan{' '}
                  <strong>langsung sah untuk Kontrak Quest &amp; Trials</strong>! Menginfus batu di bawah
                  hanya diperlukan bila kamu ingin menimpa elemennya.
                </div>
              ) : (
                <div className="p-2 bg-[#0b131d] border border-[#C8AA6E]/30 text-[10px] text-[#c7c0b0] leading-snug">
                  <strong>Jalur Alternatif Non-Runesmith:</strong> Belum membuka Meja Ukir Rune di Step 5?
                  Gunakan Batu Afinitas hasil tambang di sini untuk menanam elemen pada senjata!
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {AFFINITY_STONES.map((stone) => {
                  const stock = state.affinityStones[stone.id] ?? 0;
                  const evalSyn = evaluateAffinitySynergy(stone, primaryMetal);
                  const empty = !state.sandboxUnlockAll && stock < 1;

                  return (
                    <RuneterraCard
                      key={stone.id}
                      compact
                      title={stone.name}
                      subtitle={`${stone.affinity} +${evalSyn.effectivePower}`}
                      iconUrl={stone.iconUrl}
                      badgeText={`×${state.sandboxUnlockAll ? '∞' : stock}`}
                      selected={selectedStoneId === stone.id}
                      locked={empty}
                      lockLabel="Stock: 0"
                      onClick={() => {
                        forgeAudio.playUiFoley('tick');
                        setSelectedStoneId(stone.id);
                      }}
                    />
                  );
                })}
              </div>

              <div className="p-3 bg-[#080d16]/90 border border-[#C8AA6E]/35 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-[#F0E6D2] flex items-center gap-1.5">
                    {synergyPreview.status === 'THERMAL_SHOCK' ? (
                      <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
                    ) : (
                      <Flame className="w-4 h-4 text-[#F59E0B]" />
                    )}
                    <span>
                      {selectedStone.name} × {primaryMetal.name}
                    </span>
                  </span>
                  <RuneterraKeywordPill
                    tone={
                      synergyPreview.status === 'SYNERGY'
                        ? 'teal'
                        : synergyPreview.status === 'THERMAL_SHOCK'
                        ? 'danger'
                        : 'gold'
                    }
                  >
                    {synergyPreview.label}
                  </RuneterraKeywordPill>
                </div>
                <p className="text-[11px] text-[#c7c0b0] leading-snug">{synergyPreview.detail}</p>
              </div>

              {statusBanner && (
                <RuneterraKeywordPill tone={statusBanner.tone} fullWidth>
                  {statusBanner.tone === 'teal' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{statusBanner.text}</span>
                </RuneterraKeywordPill>
              )}

              <RuneterraButton
                variant={selectedStock > 0 || state.sandboxUnlockAll ? 'teal' : 'obsidian'}
                size="md"
                className="w-full"
                disabled={!isStillInArmory || (!state.sandboxUnlockAll && selectedStock < 1)}
                onClick={handleInfuse}
              >
                <Zap className="w-4 h-4" />
                <span>
                  INFUSE {selectedStone.name.toUpperCase()} (1/{state.sandboxUnlockAll ? '∞' : selectedStock})
                </span>
              </RuneterraButton>
            </div>
          )}
        </RuneterraPanel>
      </div>
    </div>
  );
};
