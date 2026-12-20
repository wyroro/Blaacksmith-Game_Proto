import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Coins,
  Compass,
  Flame,
  Lock,
  Recycle,
  ShieldAlert,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import { COIN_SMELT_RECIPES, MINT_BRIBE_COST } from '../../data/phase3Data';
import {
  BLACK_MARKET_OFFERS,
  canSmithSmeltMetal,
  WORLD_EVENT_CARAVAN_DEALS,
} from '../../data/smeltingSystem';
import { useGameStore } from '../../store/useGameStore';
import type { MetalEntry } from '../../types/forge';
import { CARAVAN_MASTER_PORTRAIT_URL, getMetalIconUrl } from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import { GameSceneShell } from '../layout/GameSceneShell';
import { CrucibleSmeltStage } from '../steps/CrucibleSmeltStage';
import {
  RuneterraButton,
  RuneterraCard,
  RuneterraDialButton,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraProgressBar,
  RuneterraTabBar,
} from '../ui/RuneterraPrimitives';

interface SmeltingViewProps {
  metals: MetalEntry[];
  onGoToForge: () => void;
  onGoToMining: () => void;
  onSmeltPulse: () => void;
}

type SmeltTab = 'ores' | 'coin' | 'pasar' | 'queue';

const SHOWCASE_GATE_METALS = new Set([
  'copper',
  'iron',
  'silver',
  'gold',
  'titanium',
  'dark-iron',
  'mythril',
  'magmaite',
  'adamantite',
]);

export const SmeltingView: React.FC<SmeltingViewProps> = ({
  metals,
  onGoToForge,
  onGoToMining,
  onSmeltPulse,
}) => {
  const {
    state,
    worldEvent,
    totalIngotStock,
    enqueueSmelt,
    batchSmelt,
    smeltScrapToIron,
    smeltCoin,
    bribeTreasuryInspector,
    buyFromBlackMarket,
    claimEventCaravanDeal,
  } = useGameStore();

  const [tab, setTab] = useState<SmeltTab>('ores');
  const [selectedId, setSelectedId] = useState<string>('copper');
  const [selectedCoinId, setSelectedCoinId] = useState<string>(COIN_SMELT_RECIPES[0].id);

  // Market tab selection: either an active World Event Caravan deal or a Black Market contraband offer
  const activeEventDeals = useMemo(
    () => WORLD_EVENT_CARAVAN_DEALS[state.worldEventId] ?? [],
    [state.worldEventId]
  );
  const [selectedMarketKey, setSelectedMarketKey] = useState<string>(
    activeEventDeals[0] ? `ev:${activeEventDeals[0].id}` : `bm:${BLACK_MARKET_OFFERS[0].id}`
  );
  const [selectedServiceMetalId, setSelectedServiceMetalId] = useState<string>('');

  const [burstAnim, setBurstAnim] = useState<{ label: string; metalId: string } | null>(null);
  const [notice, setNotice] = useState<{ tone: 'teal' | 'danger' | 'amber'; text: string } | null>(
    null
  );

  const triggerSmeltBurst = (label: string, metalId: string) => {
    setBurstAnim({ label, metalId });
    window.setTimeout(() => {
      setBurstAnim((cur) => (cur?.label === label ? null : cur));
    }, 1800);
  };

  const flash = (text: string, tone: 'teal' | 'danger' | 'amber' = 'teal') => {
    setNotice({ tone, text });
    window.setTimeout(() => setNotice((cur) => (cur?.text === text ? null : cur)), 3800);
  };

  // Show all metals player owns ore/ingot for + canonical T1–T3 reference metals sorted by Tier
  const visibleMetals = useMemo(
    () =>
      metals
        .filter(
          (m) =>
            (state.ores[m.id] ?? 0) > 0 ||
            (state.ingots[m.id] ?? 0) > 0 ||
            m.thermalTier === 1 ||
            SHOWCASE_GATE_METALS.has(m.id)
        )
        .sort((a, b) => {
          if (a.thermalTier !== b.thermalTier) return a.thermalTier - b.thermalTier;
          return a.forgingLevel - b.forgingLevel;
        }),
    [metals, state.ingots, state.ores]
  );

  const isScrapSelected = selectedId === '__scrap__';
  const selectedMetal =
    visibleMetals.find((m) => m.id === selectedId) ?? visibleMetals[0] ?? metals[0];
  const selectedSmeltEval = canSmithSmeltMetal(
    selectedMetal,
    state.smith,
    state.manaStones,
    state.sandboxUnlockAll
  );

  const selectedCoinRecipe =
    COIN_SMELT_RECIPES.find((r) => r.id === selectedCoinId) ?? COIN_SMELT_RECIPES[0];

  const oreCount = isScrapSelected ? state.scrap : state.ores[selectedMetal.id] ?? 0;
  const ingotCount = isScrapSelected
    ? state.ingots.iron ?? 0
    : state.ingots[selectedMetal.id] ?? 0;
  const maxMake = isScrapSelected ? Math.floor(state.scrap / 4) : Math.floor(oreCount / 2);
  const canSmeltOne = maxMake >= 1 && (isScrapSelected || selectedSmeltEval.ok);
  const canSmeltCoin = state.sandboxUnlockAll || state.coins >= selectedCoinRecipe.coinCost;

  // Resolve active Market selection (World Event Caravan or Black Market)
  const selectedEventDeal = selectedMarketKey.startsWith('ev:')
    ? activeEventDeals.find((d) => `ev:${d.id}` === selectedMarketKey) ?? null
    : null;
  const selectedBlackMarket =
    !selectedEventDeal
      ? BLACK_MARKET_OFFERS.find((o) => `bm:${o.id}` === selectedMarketKey) ??
        (activeEventDeals[0] ? null : BLACK_MARKET_OFFERS[0])
      : null;
  const resolvedEventDeal =
    selectedEventDeal ?? (!selectedBlackMarket ? activeEventDeals[0] ?? null : null);

  // Eligible ores for Travelling Master Smelter Service (T2..maxTier ores in backpack)
  const serviceEligibleMetals = useMemo(() => {
    if (!resolvedEventDeal || resolvedEventDeal.kind !== 'master_smelt_service') return [];
    const minT = resolvedEventDeal.serviceMinTier ?? 2;
    const maxT = resolvedEventDeal.serviceMaxTier ?? 4;
    return metals.filter(
      (m) =>
        m.thermalTier >= minT &&
        m.thermalTier <= maxT &&
        (state.sandboxUnlockAll || (state.ores[m.id] ?? 0) >= (resolvedEventDeal.serviceOreCost ?? 4))
    );
  }, [metals, resolvedEventDeal, state.ores, state.sandboxUnlockAll]);

  const activeServiceMetal =
    serviceEligibleMetals.find((m) => m.id === selectedServiceMetalId) ??
    serviceEligibleMetals[0] ??
    null;

  const totalQueued = state.smeltQueue.reduce((sum, j) => sum + j.remainingCount, 0);
  const activeJobForSelected = state.smeltQueue.find((j) => j.metalId === selectedMetal.id);
  const metalNameMap = useMemo(() => new Map(metals.map((m) => [m.id, m.name])), [metals]);

  // Evaluate affordability for active PASAR selection
  const marketActionState = useMemo(() => {
    if (resolvedEventDeal) {
      const used = state.eventCaravanDailyClaims[resolvedEventDeal.id] ?? 0;
      const soldOut = !state.sandboxUnlockAll && used >= resolvedEventDeal.dailyLimit;
      const coinOk = state.sandboxUnlockAll || state.coins >= resolvedEventDeal.coinCost;
      const manaOk = state.sandboxUnlockAll || state.manaStones >= resolvedEventDeal.manaCost;
      const serviceOreOk =
        resolvedEventDeal.kind !== 'master_smelt_service' || Boolean(activeServiceMetal);
      return {
        canAct: !soldOut && coinOk && manaOk && serviceOreOk,
        soldOut,
        used,
        limit: resolvedEventDeal.dailyLimit,
        label:
          resolvedEventDeal.kind === 'master_smelt_service' ? 'HIRE' : 'BUY LOT',
        sublabel: `${resolvedEventDeal.coinCost}C${
          resolvedEventDeal.manaCost > 0 ? ` · ${resolvedEventDeal.manaCost}M` : ''
        }`,
      };
    }
    if (selectedBlackMarket) {
      const used = state.blackMarketDailyClaims[selectedBlackMarket.id] ?? 0;
      const soldOut = !state.sandboxUnlockAll && used >= selectedBlackMarket.dailyLimit;
      const coinOk = state.sandboxUnlockAll || state.coins >= selectedBlackMarket.coinCost;
      const manaOk = state.sandboxUnlockAll || state.manaStones >= selectedBlackMarket.manaCost;
      return {
        canAct: !soldOut && coinOk && manaOk,
        soldOut,
        used,
        limit: selectedBlackMarket.dailyLimit,
        label: 'SMUGGLE',
        sublabel: `${selectedBlackMarket.coinCost}C${
          selectedBlackMarket.manaCost > 0 ? ` · ${selectedBlackMarket.manaCost}M` : ''
        }`,
      };
    }
    return { canAct: false, soldOut: false, used: 0, limit: 1, label: 'BELI', sublabel: '—' };
  }, [
    activeServiceMetal,
    resolvedEventDeal,
    selectedBlackMarket,
    state.blackMarketDailyClaims,
    state.coins,
    state.eventCaravanDailyClaims,
    state.manaStones,
    state.sandboxUnlockAll,
  ]);

  const handleDialAction = () => {
    if (tab === 'coin') {
      const res = smeltCoin(selectedCoinRecipe.id);
      if (!res.ok) {
        forgeAudio.playUiFoley('tick');
        flash(res.msg, 'danger');
        return;
      }
      if (res.inspected) {
        forgeAudio.playAnvilStrike('sloppy', 'heavy');
        flash(res.msg, 'danger');
      } else {
        forgeAudio.playBellowsWhoosh(0.85);
        onSmeltPulse();
        triggerSmeltBurst(
          `PELEBURAN KOIN · ${selectedCoinRecipe.outputLabel.toUpperCase()}`,
          selectedCoinRecipe.outputMetalId ?? 'gold'
        );
        flash(res.msg, 'amber');
      }
      return;
    }

    if (tab === 'pasar') {
      if (resolvedEventDeal) {
        const res = claimEventCaravanDeal(resolvedEventDeal.id, activeServiceMetal?.id);
        if (!res.ok) {
          forgeAudio.playUiFoley('tick');
          flash(res.msg, 'danger');
          return;
        }
        forgeAudio.playBellowsWhoosh(0.85);
        onSmeltPulse();
        triggerSmeltBurst(
          `KARAVAN EVENT · ${resolvedEventDeal.title.toUpperCase()}`,
          res.metalId ?? resolvedEventDeal.primaryMetalId
        );
        flash(res.msg, 'teal');
        return;
      }
      if (selectedBlackMarket) {
        const res = buyFromBlackMarket(selectedBlackMarket.id);
        if (!res.ok) {
          forgeAudio.playUiFoley('tick');
          flash(res.msg, 'danger');
          return;
        }
        if (res.inspected) {
          forgeAudio.playAnvilStrike('sloppy', 'heavy');
          flash(res.msg, 'danger');
        } else {
          forgeAudio.playBellowsWhoosh(0.8);
          onSmeltPulse();
          triggerSmeltBurst(
            `PASAR GELAP · ${selectedBlackMarket.title.toUpperCase()}`,
            selectedBlackMarket.primaryMetalId
          );
          flash(res.msg, 'amber');
        }
        return;
      }
      return;
    }

    if (!canSmeltOne) {
      forgeAudio.playUiFoley('tick');
      if (!isScrapSelected && !selectedSmeltEval.ok && selectedSmeltEval.reason) {
        flash(selectedSmeltEval.reason, 'danger');
      }
      return;
    }

    if (isScrapSelected) {
      if (smeltScrapToIron()) {
        forgeAudio.playBellowsWhoosh(0.75);
        onSmeltPulse();
        triggerSmeltBurst('DAUR ULANG SCRAP → IRON INGOT', 'iron');
        flash('+1 IRON INGOT FROM SCRAP', 'teal');
      }
      return;
    }

    const res = enqueueSmelt(selectedMetal.id, 1, selectedMetal);
    if (res.ok) {
      forgeAudio.playBellowsWhoosh(0.7);
      onSmeltPulse();
      flash(res.msg ?? `QUEUED +1 ${selectedMetal.name.toUpperCase()}`, 'teal');
    } else {
      forgeAudio.playUiFoley('tick');
      flash(res.msg ?? 'Gagal memulai peleburan.', 'danger');
    }
  };

  const leftPanel = (
    <RuneterraPanel
      title="CRUCIBLE SMELT"
      className="h-full"
      footer={
        <div className="flex items-center justify-between font-mono-num text-[10px] text-[#A09B8C]">
          <span>
            HEAT:{' '}
            <strong className={state.mintSuspicion >= 60 ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>
              {state.mintSuspicion}%
            </strong>
          </span>
          <span>
            TC: <strong className="text-[#0AC8B9]">{state.smith.thermalControl}</strong> · INGOTS:{' '}
            <strong className="text-[#F0E6D2]">{totalIngotStock}</strong>
          </span>
        </div>
      }
    >
      <RuneterraTabBar
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'ores', label: 'ORES' },
          {
            id: 'coin',
            label: 'COINS',
            badge: state.mintSuspicion >= 60 ? '!' : undefined,
          },
          {
            id: 'pasar',
            label: 'MARKET',
            badge: activeEventDeals.length > 0 ? '✦' : undefined,
          },
          { id: 'queue', label: 'QUEUE', badge: totalQueued || undefined },
        ]}
      />

      {tab === 'ores' ? (
        <div className="flex-1 overflow-y-auto rt-scroll p-3 grid grid-cols-2 gap-2.5 content-start">
          {visibleMetals.map((m) => {
            const ore = state.ores[m.id] ?? 0;
            const ing = state.ingots[m.id] ?? 0;
            const evalRes = canSmithSmeltMetal(
              m,
              state.smith,
              state.manaStones,
              state.sandboxUnlockAll
            );
            const isGateLocked = !evalRes.levelOk || !evalRes.tcOk;
            return (
              <RuneterraCard
                key={m.id}
                title={m.name}
                subtitle={`Ore ${ore} · Ingot ${ing}`}
                iconUrl={getMetalIconUrl(m.id)}
                badgeText={`T${m.thermalTier}`}
                tier={Math.max(1, Math.min(5, m.thermalTier)) as 1 | 2 | 3 | 4 | 5}
                selected={!isScrapSelected && selectedMetal.id === m.id}
                locked={isGateLocked}
                allowInspectWhenLocked
                lockLabel={`Lvl ${evalRes.rule.minLevel} · TC ${evalRes.rule.minThermalControl}`}
                onClick={() => {
                  forgeAudio.playUiFoley('tick');
                  setSelectedId(m.id);
                }}
              />
            );
          })}

          {state.scrap > 0 && (
            <RuneterraCard
              title="Scrap Iron"
              subtitle={`${state.scrap} Scrap (4→1)`}
              iconNode={<Recycle className="w-6 h-6 text-[#0AC8B9]" />}
              selected={isScrapSelected}
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                setSelectedId('__scrap__');
              }}
            />
          )}
        </div>
      ) : tab === 'coin' ? (
        <div className="flex-1 overflow-y-auto rt-scroll p-3 space-y-2.5">
          <div className="p-2.5 bg-[#120b0d]/90 border border-[#EF4444]/40 text-[10px] text-[#fca5a5] leading-snug flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
            <span>
              <strong>Mint Defacement Law:</strong> Melting official currency yields instant ingots
              but raises <em>Heat</em>. At 100%, Treasury Inspectors levy heavy fines!
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 content-start">
            {COIN_SMELT_RECIPES.map((recipe) => {
              const affordable = state.sandboxUnlockAll || state.coins >= recipe.coinCost;
              return (
                <RuneterraCard
                  key={recipe.id}
                  title={recipe.label}
                  subtitle={`${recipe.coinCost}c → ${recipe.purityPct}%`}
                  iconUrl={
                    recipe.outputMetalId ? getMetalIconUrl(recipe.outputMetalId) : undefined
                  }
                  iconNode={
                    !recipe.outputMetalId ? (
                      <Sparkles className="w-6 h-6 text-[#C8AA6E]" />
                    ) : undefined
                  }
                  badgeText={`+${recipe.suspicionGain}%`}
                  selected={selectedCoinRecipe.id === recipe.id}
                  locked={!affordable}
                  allowInspectWhenLocked
                  lockLabel={`${recipe.coinCost}c`}
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    setSelectedCoinId(recipe.id);
                  }}
                />
              );
            })}
          </div>
        </div>
      ) : tab === 'pasar' ? (
        <div className="flex-1 overflow-y-auto rt-scroll p-3 space-y-3">
          {/* WORLD EVENT CARAVAN SECTION (0% HEAT) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-[#0AC8B9]/30 pb-1">
              <span className="font-display text-[10px] font-bold tracking-[0.14em] uppercase text-[#0AC8B9] flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> EVENT: {worldEvent.name}
              </span>
              <span className="font-mono-num text-[9px] text-[#0AC8B9] uppercase">0% HEAT</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {activeEventDeals.map((deal) => {
                const used = state.eventCaravanDailyClaims[deal.id] ?? 0;
                const soldOut = !state.sandboxUnlockAll && used >= deal.dailyLimit;
                const key = `ev:${deal.id}`;
                return (
                  <RuneterraCard
                    key={deal.id}
                    title={deal.title}
                    subtitle={
                      soldOut
                        ? 'Sold Out'
                        : `${deal.coinCost}c${deal.manaCost > 0 ? ` · ${deal.manaCost}M` : ''}`
                    }
                    iconUrl={getMetalIconUrl(deal.primaryMetalId)}
                    badgeText={deal.kind === 'master_smelt_service' ? 'HIRE' : `T${deal.tier}`}
                    tier={deal.tier}
                    selected={resolvedEventDeal?.id === deal.id}
                    locked={soldOut}
                    allowInspectWhenLocked
                    lockLabel={`${used}/${deal.dailyLimit}`}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setSelectedMarketKey(key);
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* BLACK MARKET CONTRABAND SECTION (+HEAT, BYPASS SMELT LEVEL) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-[#EF4444]/35 pb-1">
              <span className="font-display text-[10px] font-bold tracking-[0.14em] uppercase text-[#fca5a5] flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[#EF4444]" /> BLACK MARKET (BYPASS)
              </span>
              <span className="font-mono-num text-[9px] text-[#EF4444] uppercase">+HEAT</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {BLACK_MARKET_OFFERS.map((offer) => {
                const used = state.blackMarketDailyClaims[offer.id] ?? 0;
                const soldOut = !state.sandboxUnlockAll && used >= offer.dailyLimit;
                const key = `bm:${offer.id}`;
                return (
                  <RuneterraCard
                    key={offer.id}
                    title={offer.title}
                    subtitle={
                      soldOut
                        ? 'Sold Out'
                        : `${offer.coinCost}c${offer.manaCost > 0 ? ` · ${offer.manaCost}M` : ''}`
                    }
                    iconUrl={getMetalIconUrl(offer.primaryMetalId)}
                    badgeText={`+${offer.heatGain}%`}
                    tier={offer.tier}
                    selected={selectedBlackMarket?.id === offer.id}
                    locked={soldOut}
                    allowInspectWhenLocked
                    lockLabel={`${used}/${offer.dailyLimit}`}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setSelectedMarketKey(key);
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto rt-scroll p-3 space-y-2.5">
          {state.smeltQueue.length === 0 ? (
            <div className="py-10 text-center font-mono-num text-[11px] text-[#baa78e]">
              Crucible queue empty. Select an ore and press SMELT.
            </div>
          ) : (
            state.smeltQueue.map((job) => {
              const name = metalNameMap.get(job.metalId) ?? job.metalId;
              return (
                <div
                  key={job.id}
                  className="p-2.5 bg-[#0a101a]/88 border border-[#F59E0B]/55 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <img
                      src={getMetalIconUrl(job.metalId)}
                      alt={name}
                      className="w-8 h-8 object-cover border border-[#C8AA6E]/70"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-display font-bold uppercase text-[#F0E6D2] truncate">
                          {name}
                        </span>
                        <span className="font-mono-num font-black text-[#F59E0B]">
                          ×{job.remainingCount} ({job.secPerIngot.toFixed(1)}s)
                        </span>
                      </div>
                      <RuneterraProgressBar
                        value={job.progressSec}
                        max={job.secPerIngot}
                        tone="amber"
                        size="thin"
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </RuneterraPanel>
  );

  const rightInspector =
    tab === 'coin' ? (
      <RuneterraPanel
        title={selectedCoinRecipe.label.toUpperCase()}
        titleIcon={<Coins className="w-3.5 h-3.5" />}
        accent={state.mintSuspicion >= 70 ? 'danger' : 'amber'}
      >
        <div className="p-3.5 space-y-3">
          <RuneterraProgressBar
            label="MINT & BLACK MARKET HEAT"
            valueLabel={`${state.mintSuspicion}% / 100%`}
            value={state.mintSuspicion}
            max={100}
            tone={
              state.mintSuspicion >= 75
                ? 'danger'
                : state.mintSuspicion >= 40
                ? 'amber'
                : 'teal'
            }
          />

          <div className="space-y-1 text-[11px] font-mono-num">
            <div className="flex justify-between text-[#A09B8C]">
              <span>DENOMINASI:</span>
              <strong className="text-[#F59E0B]">{selectedCoinRecipe.coinDenomination}</strong>
            </div>
            <div className="flex justify-between text-[#A09B8C]">
              <span>HASIL LEBUR:</span>
              <strong className="text-[#0AC8B9]">{selectedCoinRecipe.outputLabel}</strong>
            </div>
            <div className="flex justify-between text-[#A09B8C]">
              <span>KEMURNIAN:</span>
              <strong className="text-[#F0E6D2]">{selectedCoinRecipe.purityPct}%</strong>
            </div>
            <div className="flex justify-between text-[#A09B8C]">
              <span>RISIKO HEAT:</span>
              <strong className="text-[#EF4444]">+{selectedCoinRecipe.suspicionGain}%</strong>
            </div>
          </div>

          <p className="text-[11px] text-[#c7c0b0] leading-snug border-t border-[#C8AA6E]/20 pt-2">
            {selectedCoinRecipe.desc}
          </p>

          <div className="space-y-1.5">
            {state.mintSuspicion + selectedCoinRecipe.suspicionGain >= 100 ? (
              <RuneterraKeywordPill tone="danger" fullWidth>
                <AlertTriangle className="w-3 h-3" /> NEXT MELT TRIGGERS INSPECTION!
              </RuneterraKeywordPill>
            ) : (
              <RuneterraKeywordPill tone="gold" fullWidth>
                WALLET: {state.coins}C · COST: {selectedCoinRecipe.coinCost}C
              </RuneterraKeywordPill>
            )}
            {notice && (
              <RuneterraKeywordPill tone={notice.tone} fullWidth>
                {notice.text}
              </RuneterraKeywordPill>
            )}
          </div>

          {state.mintSuspicion > 0 && (
            <RuneterraButton
              variant="obsidian"
              size="xs"
              className="w-full"
              disabled={!state.sandboxUnlockAll && state.coins < MINT_BRIBE_COST}
              onClick={() => {
                const res = bribeTreasuryInspector();
                forgeAudio.playUiFoley(res.ok ? 'metal' : 'tick');
                flash(res.msg, res.ok ? 'teal' : 'danger');
              }}
            >
              REDAM HEAT (-{MINT_BRIBE_COST} COIN)
            </RuneterraButton>
          )}

          <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#C8AA6E]/20">
            <RuneterraButton variant="obsidian" size="xs" onClick={onGoToMining}>
              TO MINING
            </RuneterraButton>
            <RuneterraButton variant="gold" size="xs" onClick={onGoToForge}>
              TO FORGE
            </RuneterraButton>
          </div>
        </div>
      </RuneterraPanel>
    ) : tab === 'pasar' ? (
      resolvedEventDeal ? (
        <RuneterraPanel
          title={resolvedEventDeal.title.toUpperCase()}
          titleIcon={<Compass className="w-3.5 h-3.5" />}
          accent="teal"
        >
          <div className="p-3.5 space-y-2.5">
            <RuneterraKeywordPill tone="teal" fullWidth>
              ✦ {resolvedEventDeal.caravanName.toUpperCase()} · 0% HEAT
            </RuneterraKeywordPill>

            <div className="space-y-1 text-[11px] font-mono-num">
              <div className="flex justify-between text-[#A09B8C]">
                <span>BIAYA:</span>
                <strong className="text-[#F59E0B]">
                  {resolvedEventDeal.coinCost}c
                  {resolvedEventDeal.manaCost > 0 ? ` · ${resolvedEventDeal.manaCost} Mana` : ''}
                </strong>
              </div>
              <div className="flex justify-between text-[#A09B8C]">
                <span>KUOTA HARI INI:</span>
                <strong className="text-[#F0E6D2]">
                  {marketActionState.used} / {marketActionState.limit}
                </strong>
              </div>
            </div>

            {resolvedEventDeal.kind === 'ingot_pack' && resolvedEventDeal.ingotsGranted ? (
              <div className="space-y-1 border-t border-[#C8AA6E]/20 pt-2">
                <div className="text-[9px] font-mono-num uppercase tracking-wider text-[#A09B8C]">
                  INGOT SIAP TEMPA DITERIMA:
                </div>
                {resolvedEventDeal.ingotsGranted.map((g) => (
                  <RuneterraKeywordPill key={g.metalId} tone="gold" fullWidth>
                    {g.label}
                  </RuneterraKeywordPill>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5 border-t border-[#C8AA6E]/20 pt-2">
                <div className="text-[9px] font-mono-num uppercase tracking-wider text-[#0AC8B9]">
                  PILIH BIJIH T{resolvedEventDeal.serviceMinTier}–T{resolvedEventDeal.serviceMaxTier}{' '}
                  ({resolvedEventDeal.serviceOreCost ?? 4} ORE → +{resolvedEventDeal.serviceIngotYield ?? 2}{' '}
                  INGOT):
                </div>
                {serviceEligibleMetals.length === 0 ? (
                  <RuneterraKeywordPill tone="danger" fullWidth>
                    TIDAK ADA {resolvedEventDeal.serviceOreCost ?? 4}+ ORE T
                    {resolvedEventDeal.serviceMinTier}–T{resolvedEventDeal.serviceMaxTier} DI TAS
                  </RuneterraKeywordPill>
                ) : (
                  <div className="grid grid-cols-2 gap-1">
                    {serviceEligibleMetals.slice(0, 6).map((m) => (
                      <RuneterraButton
                        key={m.id}
                        size="xs"
                        variant={activeServiceMetal?.id === m.id ? 'teal' : 'obsidian'}
                        onClick={() => {
                          forgeAudio.playUiFoley('tick');
                          setSelectedServiceMetalId(m.id);
                        }}
                      >
                        {m.name} ({state.ores[m.id] ?? 0})
                      </RuneterraButton>
                    ))}
                  </div>
                )}
              </div>
            )}

            <p className="text-[10.5px] text-[#c7c0b0] leading-snug border-t border-[#C8AA6E]/20 pt-2">
              {resolvedEventDeal.lore}
            </p>

            {notice && (
              <RuneterraKeywordPill tone={notice.tone} fullWidth>
                {notice.text}
              </RuneterraKeywordPill>
            )}

            <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#C8AA6E]/20">
              <RuneterraButton variant="obsidian" size="xs" onClick={onGoToMining}>
                TO MINING
              </RuneterraButton>
              <RuneterraButton variant="gold" size="xs" onClick={onGoToForge}>
                TO FORGE
              </RuneterraButton>
            </div>
          </div>
        </RuneterraPanel>
      ) : selectedBlackMarket ? (
        <RuneterraPanel
          title={selectedBlackMarket.title.toUpperCase()}
          titleIcon={<Store className="w-3.5 h-3.5" />}
          accent={state.mintSuspicion >= 70 ? 'danger' : 'amber'}
        >
          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center gap-2.5 pb-1 border-b border-[#C8AA6E]/20">
              <img
                src={CARAVAN_MASTER_PORTRAIT_URL}
                alt={selectedBlackMarket.brokerName}
                draggable={false}
                className="w-12 h-12 object-contain shrink-0 select-none"
              />
              <div className="min-w-0 flex-1">
                <div className="font-display text-[10px] font-bold uppercase tracking-wider text-[#F59E0B] truncate">
                  {selectedBlackMarket.brokerName}
                </div>
                <div className="font-mono-num text-[9.5px] text-[#A09B8C]">
                  SHADOW CARAVAN BROKER
                </div>
              </div>
            </div>

            <RuneterraProgressBar
              label="SUSPICION HEAT"
              valueLabel={`${state.mintSuspicion}% / 100%`}
              value={state.mintSuspicion}
              max={100}
              tone={
                state.mintSuspicion >= 75
                  ? 'danger'
                  : state.mintSuspicion >= 40
                  ? 'amber'
                  : 'teal'
              }
            />

            <div className="space-y-1 text-[11px] font-mono-num">
              <div className="flex justify-between text-[#A09B8C]">
                <span>BROKER:</span>
                <strong className="text-[#F0E6D2] truncate max-w-[140px]">
                  {selectedBlackMarket.brokerName}
                </strong>
              </div>
              <div className="flex justify-between text-[#A09B8C]">
                <span>HARGA GELAP:</span>
                <strong className="text-[#F59E0B]">
                  {selectedBlackMarket.coinCost}c
                  {selectedBlackMarket.manaCost > 0
                    ? ` · ${selectedBlackMarket.manaCost} Mana`
                    : ''}
                </strong>
              </div>
              <div className="flex justify-between text-[#A09B8C]">
                <span>RISIKO HEAT:</span>
                <strong className="text-[#EF4444]">+{selectedBlackMarket.heatGain}%</strong>
              </div>
              <div className="flex justify-between text-[#A09B8C]">
                <span>STOK HARI INI:</span>
                <strong className="text-[#C8AA6E]">
                  {marketActionState.used} / {marketActionState.limit}
                </strong>
              </div>
            </div>

            <div className="space-y-1 border-t border-[#C8AA6E]/20 pt-2">
              {selectedBlackMarket.ingotsGranted.map((g) => (
                <RuneterraKeywordPill key={g.metalId} tone="gold" fullWidth>
                  {g.label}
                </RuneterraKeywordPill>
              ))}
              {state.mintSuspicion + selectedBlackMarket.heatGain >= 100 && (
                <RuneterraKeywordPill tone="danger" fullWidth>
                  <AlertTriangle className="w-3 h-3" /> TRANSAKSI INI MEMICU PENGGEREBEKAN!
                </RuneterraKeywordPill>
              )}
            </div>

            <p className="text-[10.5px] text-[#c7c0b0] leading-snug border-t border-[#C8AA6E]/20 pt-2">
              {selectedBlackMarket.lore}
            </p>

            {notice && (
              <RuneterraKeywordPill tone={notice.tone} fullWidth>
                {notice.text}
              </RuneterraKeywordPill>
            )}

            {state.mintSuspicion > 0 && (
              <RuneterraButton
                variant="obsidian"
                size="xs"
                className="w-full"
                disabled={!state.sandboxUnlockAll && state.coins < MINT_BRIBE_COST}
                onClick={() => {
                  const res = bribeTreasuryInspector();
                  forgeAudio.playUiFoley(res.ok ? 'metal' : 'tick');
                  flash(res.msg, res.ok ? 'teal' : 'danger');
                }}
              >
                REDAM HEAT (-{MINT_BRIBE_COST} COIN)
              </RuneterraButton>
            )}

            <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#C8AA6E]/20">
              <RuneterraButton variant="obsidian" size="xs" onClick={onGoToMining}>
                TO MINING
              </RuneterraButton>
              <RuneterraButton variant="gold" size="xs" onClick={onGoToForge}>
                TO FORGE
              </RuneterraButton>
            </div>
          </div>
        </RuneterraPanel>
      ) : null
    ) : (
      <RuneterraPanel
        title={isScrapSelected ? 'SCRAP → IRON' : `${selectedMetal.name} SMELT`}
        titleIcon={<Flame className="w-3.5 h-3.5" />}
        accent={!isScrapSelected && !selectedSmeltEval.ok ? 'danger' : totalQueued > 0 ? 'amber' : 'gold'}
      >
        <div className="p-3.5 space-y-2.5">
          {!isScrapSelected && (
            <RuneterraKeywordPill tone={selectedSmeltEval.rule.tone} fullWidth>
              DIFFICULTY: {selectedSmeltEval.rule.difficultyLabel}
            </RuneterraKeywordPill>
          )}

          <RuneterraProgressBar
            label={isScrapSelected ? 'SCRAP STOCK' : 'ORE READY'}
            valueLabel={`${oreCount} (${maxMake} MAX)`}
            value={Math.min(20, oreCount)}
            max={20}
            tone={canSmeltOne ? 'amber' : 'danger'}
          />

          {activeJobForSelected && (
            <RuneterraProgressBar
              label="CRUCIBLE ACTIVE"
              valueLabel={`×${activeJobForSelected.remainingCount}`}
              value={activeJobForSelected.progressSec}
              max={activeJobForSelected.secPerIngot}
              tone="teal"
            />
          )}

          <div className="space-y-1 text-[10.5px] font-mono-num">
            <div className="flex justify-between text-[#baa78e]">
              <span>RATIO:</span>
              <strong className="text-[#f3e5cc]">
                {isScrapSelected ? '4 SCRAP → 1' : `2 ORE → 1 (${ingotCount} OWNED)`}
              </strong>
            </div>
            {!isScrapSelected && (
              <>
                <div className="flex justify-between text-[#baa78e]">
                  <span>REQ. LEVEL:</span>
                  <strong className={selectedSmeltEval.levelOk ? 'text-[#7beaf2]' : 'text-[#ff8b85]'}>
                    Lvl {state.smith.level} / {selectedSmeltEval.rule.minLevel}
                  </strong>
                </div>
                <div className="flex justify-between text-[#baa78e]">
                  <span>THERMAL CTRL:</span>
                  <strong className={selectedSmeltEval.tcOk ? 'text-[#7beaf2]' : 'text-[#ff8b85]'}>
                    {state.smith.thermalControl} / {selectedSmeltEval.rule.minThermalControl}
                  </strong>
                </div>
                <div className="flex justify-between text-[#baa78e]">
                  <span>TIME &amp; FLUX:</span>
                  <strong className="text-[#f2cf83]">
                    {selectedSmeltEval.rule.secPerIngot.toFixed(1)}s ·{' '}
                    {selectedSmeltEval.rule.manaFluxCost > 0
                      ? `${selectedSmeltEval.rule.manaFluxCost} Mana`
                      : 'Free'}
                  </strong>
                </div>
              </>
            )}
          </div>

          {!isScrapSelected && (
            <p className="text-[10px] text-[#c7baa6] leading-snug border-t border-[#8a683a]/30 pt-1.5">
              {selectedSmeltEval.rule.natureNote}
            </p>
          )}

          <div className="space-y-1.5">
            {!isScrapSelected && !selectedSmeltEval.ok ? (
              <>
                <RuneterraKeywordPill tone="danger" fullWidth>
                  <Lock className="w-3 h-3 shrink-0" /> SMELTING LOCKED
                </RuneterraKeywordPill>
                <RuneterraButton
                  variant="gold"
                  size="xs"
                  className="w-full"
                  onClick={() => {
                    forgeAudio.playUiFoley('metal');
                    setTab('pasar');
                  }}
                >
                  <Store className="w-3.5 h-3.5" /> BLACK MARKET / CARAVAN →
                </RuneterraButton>
              </>
            ) : (
              <>
                <RuneterraKeywordPill tone={canSmeltOne ? 'gold' : 'danger'} fullWidth>
                  {canSmeltOne ? `BATCH READY: +${maxMake} INGOTS` : 'INSUFFICIENT ORE — MINE MORE'}
                </RuneterraKeywordPill>
                <RuneterraKeywordPill tone={totalQueued > 0 ? 'amber' : 'teal'} fullWidth>
                  {totalQueued > 0
                    ? `CRUCIBLE QUEUE: ${totalQueued} ACTIVE`
                    : 'CRUCIBLE IDLE — READY'}
                </RuneterraKeywordPill>
              </>
            )}
            {notice && (
              <RuneterraKeywordPill tone={notice.tone} fullWidth>
                {notice.text}
              </RuneterraKeywordPill>
            )}
          </div>

          {!isScrapSelected && selectedSmeltEval.ok && (
            <div className="grid grid-cols-2 gap-1.5">
              <RuneterraButton
                variant="obsidian"
                size="xs"
                disabled={maxMake < 5}
                onClick={() => {
                  const res = enqueueSmelt(selectedMetal.id, 5, selectedMetal);
                  if (res.ok) {
                    forgeAudio.playBellowsWhoosh(0.85);
                    onSmeltPulse();
                    flash(res.msg ?? `QUEUED +5 ${selectedMetal.name.toUpperCase()}`, 'teal');
                  } else {
                    forgeAudio.playUiFoley('tick');
                    flash(res.msg ?? 'Gagal antre smelt.', 'danger');
                  }
                }}
              >
                QUEUE ×5
              </RuneterraButton>
              <RuneterraButton
                variant="teal"
                size="xs"
                disabled={!canSmeltOne}
                onClick={() => {
                  const res = batchSmelt(selectedMetal.id, maxMake, selectedMetal);
                  if (res.ok) {
                    forgeAudio.playBellowsWhoosh(0.9);
                    onSmeltPulse();
                    triggerSmeltBurst(
                      `CETAK CEPAT · +${maxMake} ${selectedMetal.name.toUpperCase()}`,
                      selectedMetal.id
                    );
                    flash(res.msg ?? `BATCH INSTANT +${maxMake}`, 'teal');
                  } else {
                    forgeAudio.playUiFoley('tick');
                    flash(res.msg ?? 'Gagal cetak cepat.', 'danger');
                  }
                }}
              >
                <Zap className="w-3 h-3" /> +{maxMake}
              </RuneterraButton>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#C8AA6E]/20">
            <RuneterraButton variant="obsidian" size="xs" onClick={onGoToMining}>
              TO MINING
            </RuneterraButton>
            <RuneterraButton variant="gold" size="xs" onClick={onGoToForge}>
              TO FORGE
            </RuneterraButton>
          </div>
        </div>
      </RuneterraPanel>
    );

  const rightDial =
    tab === 'coin' ? (
      <RuneterraDialButton
        label="MELT COIN"
        sublabel={`${selectedCoinRecipe.coinCost}C → 1`}
        hotkey="CLICK"
        variant={
          !canSmeltCoin
            ? 'danger'
            : state.mintSuspicion + selectedCoinRecipe.suspicionGain >= 100
            ? 'danger'
            : 'amber'
        }
        disabled={!canSmeltCoin}
        active={state.mintSuspicion > 0}
        onClick={handleDialAction}
      />
    ) : tab === 'pasar' ? (
      <RuneterraDialButton
        label={marketActionState.label}
        sublabel={marketActionState.sublabel}
        hotkey="CLICK"
        variant={
          !marketActionState.canAct
            ? 'danger'
            : resolvedEventDeal
            ? 'teal'
            : selectedBlackMarket && state.mintSuspicion + selectedBlackMarket.heatGain >= 100
            ? 'danger'
            : 'amber'
        }
        disabled={!marketActionState.canAct}
        active={Boolean(resolvedEventDeal)}
        onClick={handleDialAction}
      />
    ) : (
      <RuneterraDialButton
        label={!isScrapSelected && !selectedSmeltEval.ok ? 'LOCKED' : 'SMELT'}
        sublabel={
          isScrapSelected
            ? '4 SCRAP → 1'
            : !selectedSmeltEval.ok
            ? `LVL ${selectedSmeltEval.rule.minLevel}+`
            : '2 ORE → 1'
        }
        hotkey="CLICK"
        variant={canSmeltOne ? 'amber' : 'danger'}
        disabled={!canSmeltOne}
        active={totalQueued > 0}
        onClick={handleDialAction}
      />
    );

  const activeHeadJob = state.smeltQueue[0] ?? null;
  const activeHeadName = activeHeadJob
    ? metalNameMap.get(activeHeadJob.metalId) ?? activeHeadJob.metalId
    : selectedMetal.name;

  return (
    <GameSceneShell
      leftPanel={leftPanel}
      rightInspector={rightInspector}
      rightDial={rightDial}
      bottomCenterContent={
        <CrucibleSmeltStage
          activeJob={activeHeadJob}
          metalName={activeHeadName}
          burstLabel={burstAnim?.label ?? null}
          burstMetalId={burstAnim?.metalId ?? null}
          totalQueued={totalQueued}
        />
      }
    />
  );
};
