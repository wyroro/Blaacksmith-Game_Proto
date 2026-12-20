import React, { useMemo, useState } from 'react';
import {
  Award,
  Coins,
  Gem,
  ShoppingBag,
  Store,
  Tag,
  Users,
  Zap,
} from 'lucide-react';
import {
  computeDailyWorkshopUpkeep,
  FACTION_BARTER_CATALOG,
  MERCHANT_CATALOG,
  type ArmoryItem,
  type FactionBarterDeal,
  type MerchantListing,
} from '../../data/economyData';
import {
  EQUIPMENT_FILTER_PILLS,
  getEquipmentCategoryForFormId,
  type EquipmentCategoryFilter,
} from '../../data/equipmentCategories';
import { POE_UI } from '../../data/poeAssets';
import { getEffectiveTemperedEPI } from '../../data/phase3Data';
import { resolveForgedItemArtwork } from '../../data/uniqueItemsPyramid';
import { useGameStore } from '../../store/useGameStore';
import type { MetalEntry } from '../../types/forge';
import { forgeAudio } from '../../utils/forgeAudio';
import { getThermalTrainingCost, HAMMER_UPGRADE_COSTS } from '../../utils/progressionMath';
import { computeRpgWeaponStats } from '../../utils/weaponStats';
import { GameSceneShell } from '../layout/GameSceneShell';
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

export type MarketSubTab = 'display' | 'armory' | 'merchant' | 'barter';

interface MarketInventoryViewProps {
  metals: MetalEntry[];
  onOpenEnchantForItem: (item: ArmoryItem) => void;
  onOpenShowcase?: (itemId: string) => void;
  onGoToForge?: () => void;
  onGoToHome?: () => void;
  initialSubTab?: MarketSubTab;
  recentCustomerSale?: { itemName: string; coinsEarned: number } | null;
}

/**
 * Weapon Shop Scene (Unified GameSceneShell + RuneterraPrimitives)
 * Strictly 1 single-row tab bar: ETALASE | ARMORY | TOKO | BARTER
 */
export const MarketInventoryView: React.FC<MarketInventoryViewProps> = ({
  onOpenEnchantForItem,
  onOpenShowcase,
  onGoToForge,
  onGoToHome,
  initialSubTab = 'display',
  recentCustomerSale = null,
}) => {
  const {
    state,
    marketTrend,
    quickSellItem,
    toggleListForSale,
    sellAllScrap,
    buyFromMerchant,
    executeFactionBarter,
    upgradeHammer,
    trainThermal,
    advanceDay,
  } = useGameStore();

  const [subTab, setSubTab] = useState<MarketSubTab>(initialSubTab);
  const [armoryCategory, setArmoryCategory] = useState<EquipmentCategoryFilter>('all');
  const [selectedArmoryId, setSelectedArmoryId] = useState<string | null>(
    state.armory[0]?.id ?? null
  );
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>(
    MERCHANT_CATALOG[0].id
  );
  const [selectedBarterId, setSelectedBarterId] = useState<string>(
    FACTION_BARTER_CATALOG[0].id
  );
  const [selectedSacrificeId, setSelectedSacrificeId] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((cur) => (cur === msg ? null : cur)), 3200);
  };

  const displayItems = useMemo(
    () => state.armory.filter((a) => a.listedForSale),
    [state.armory]
  );

  const activeArmoryItem = useMemo(() => {
    const pool = subTab === 'display' ? displayItems : state.armory;
    return pool.find((a) => a.id === selectedArmoryId) ?? pool[0] ?? null;
  }, [subTab, displayItems, state.armory, selectedArmoryId]);

  const nextHammerTier = state.smith.hammerTier < 5 ? state.smith.hammerTier + 1 : null;
  const nextHammerInfo = nextHammerTier ? HAMMER_UPGRADE_COSTS[nextHammerTier] : null;
  const thermalCost = getThermalTrainingCost(state.smith.thermalControl);
  const dailyUpkeep = computeDailyWorkshopUpkeep(
    state.smith.level,
    state.day,
    state.sandboxUnlockAll
  );

  const activeMerchantItem: MerchantListing | null =
    selectedMerchantId === '__hammer__' || selectedMerchantId === '__thermal__'
      ? null
      : MERCHANT_CATALOG.find((m) => m.id === selectedMerchantId) ?? MERCHANT_CATALOG[0];

  const activeBarterDeal: FactionBarterDeal =
    FACTION_BARTER_CATALOG.find((b) => b.id === selectedBarterId) ??
    FACTION_BARTER_CATALOG[0];

  const eligibleSacrificeRelics = useMemo(() => {
    if (!activeBarterDeal.requiresMasterworkGrade) return [];
    const minTier = activeBarterDeal.requiresMasterworkMinTier ?? 3;
    return state.armory.filter(
      (a) =>
        a.thermalTier >= minTier &&
        (activeBarterDeal.requiresMasterworkGrade === 'S'
          ? a.grade === 'S'
          : a.grade === 'A' || a.grade === 'S')
    );
  }, [activeBarterDeal, state.armory]);

  const chosenSacrificeItem =
    eligibleSacrificeRelics.find((a) => a.id === selectedSacrificeId) ??
    eligibleSacrificeRelics[0] ??
    null;

  const getMerchantRemainingStock = (listing: MerchantListing): number | null => {
    if (!listing.dailyStock) return null;
    if (state.sandboxUnlockAll) return listing.dailyStock;
    const bought = state.merchantDailyPurchases[listing.id] ?? 0;
    return Math.max(0, listing.dailyStock - bought);
  };

  const getBarterRemainingQuota = (deal: FactionBarterDeal): number => {
    if (state.sandboxUnlockAll) return deal.dailyLimit;
    const used = state.barterDailyClaims[deal.id] ?? 0;
    return Math.max(0, deal.dailyLimit - used);
  };

  const handleDialAction = () => {
    if (subTab === 'merchant') {
      if (selectedMerchantId === '__hammer__' && nextHammerTier && nextHammerInfo) {
        if (upgradeHammer(nextHammerTier, nextHammerInfo.cost)) {
          forgeAudio.playForgeComplete(false, true);
          flash(`HAMMER UPGRADED T${nextHammerTier}!`);
        }
        return;
      }
      if (selectedMerchantId === '__thermal__') {
        if (trainThermal(thermalCost)) {
          forgeAudio.playCoreSoakReady();
          flash('THERMAL CONTROL +3!');
        }
        return;
      }
      if (activeMerchantItem && buyFromMerchant(activeMerchantItem)) {
        forgeAudio.playUiFoley('metal');
        flash(`BOUGHT ${activeMerchantItem.name.toUpperCase()}`);
      }
      return;
    }

    if (subTab === 'barter') {
      const res = executeFactionBarter(
        activeBarterDeal.id,
        chosenSacrificeItem?.id
      );
      if (res.ok) {
        forgeAudio.playForgeComplete(false, true);
      } else {
        forgeAudio.playUiFoley('tick');
      }
      flash(res.msg);
      return;
    }

    if (activeArmoryItem) {
      forgeAudio.playUiFoley('tick');
      toggleListForSale(activeArmoryItem.id);
      flash(
        activeArmoryItem.listedForSale
          ? 'REMOVED FROM DISPLAY'
          : 'PLACED ON DISPLAY (+15%)'
      );
      return;
    }

    forgeAudio.playForgeComplete(false, displayItems.length > 0);
    advanceDay();
  };

  // Compute Dial Props
  let dialLabel = 'END DAY';
  let dialSub = dailyUpkeep > 0 ? `UPKEEP -${dailyUpkeep}C` : `DAY ${state.day + 1}`;
  let dialVariant: 'gold' | 'amber' | 'teal' | 'danger' = 'gold';
  let dialDisabled = false;

  if (subTab === 'merchant') {
    if (selectedMerchantId === '__hammer__' && nextHammerTier && nextHammerInfo) {
      dialLabel = 'UPGRADE';
      dialSub = `${nextHammerInfo.cost} COIN`;
      dialVariant = 'amber';
      dialDisabled = state.coins < nextHammerInfo.cost;
    } else if (selectedMerchantId === '__thermal__') {
      dialLabel = 'TRAIN';
      dialSub = `${thermalCost} COIN`;
      dialVariant = 'amber';
      dialDisabled = state.coins < thermalCost || state.smith.thermalControl >= 100;
    } else if (activeMerchantItem) {
      const isScrollLearned =
        activeMerchantItem.kind === 'scroll' &&
        state.learnedBlueprintIds.includes(activeMerchantItem.targetId);
      const isScrollOwned =
        activeMerchantItem.kind === 'scroll' &&
        state.ownedScrollIds.includes(activeMerchantItem.targetId);
      const locked =
        !state.sandboxUnlockAll && state.smith.level < activeMerchantItem.requiredLevel;
      const remStock = getMerchantRemainingStock(activeMerchantItem);
      const soldOut = remStock !== null && remStock <= 0;

      if (isScrollLearned || isScrollOwned) {
        dialLabel = isScrollLearned ? 'LEARNED' : 'OWNED';
        dialSub = isScrollLearned ? '✓ READY TO FORGE' : 'DRAFT AT HOME';
        dialVariant = 'teal';
        dialDisabled = true;
      } else if (soldOut) {
        dialLabel = 'SOLD OUT';
        dialSub = 'RESTOCK NEXT DAY';
        dialVariant = 'danger';
        dialDisabled = true;
      } else {
        dialLabel = locked ? 'LOCKED' : 'BUY';
        dialSub = locked
          ? `LVL ${activeMerchantItem.requiredLevel}+`
          : `${activeMerchantItem.priceCoins} COIN`;
        dialVariant = locked || state.coins < activeMerchantItem.priceCoins ? 'danger' : 'gold';
        dialDisabled = locked || state.coins < activeMerchantItem.priceCoins;
      }
    }
  } else if (subTab === 'barter') {
    const remQuota = getBarterRemainingQuota(activeBarterDeal);
    const renownLocked = !state.sandboxUnlockAll && state.renown < activeBarterDeal.minRenown;
    const manaShort = !state.sandboxUnlockAll && state.manaStones < activeBarterDeal.manaCost;
    const relicMissing =
      !state.sandboxUnlockAll &&
      Boolean(activeBarterDeal.requiresMasterworkGrade) &&
      !chosenSacrificeItem;

    if (remQuota <= 0) {
      dialLabel = 'CLAIMED';
      dialSub = 'RESET NEXT DAY';
      dialVariant = 'teal';
      dialDisabled = true;
    } else if (renownLocked) {
      dialLabel = 'LOCKED';
      dialSub = `RENOWN ${activeBarterDeal.minRenown}+`;
      dialVariant = 'danger';
      dialDisabled = true;
    } else if (relicMissing) {
      dialLabel = 'NEED RELIC';
      dialSub = `T${activeBarterDeal.requiresMasterworkMinTier ?? 3}+ GR ${activeBarterDeal.requiresMasterworkGrade}`;
      dialVariant = 'danger';
      dialDisabled = true;
    } else {
      dialLabel = 'BARTER';
      dialSub = `${activeBarterDeal.manaCost} MANA`;
      dialVariant = manaShort ? 'danger' : 'teal';
      dialDisabled = manaShort;
    }
  } else if (activeArmoryItem) {
    dialLabel = activeArmoryItem.listedForSale ? 'UNLIST' : 'DISPLAY';
    dialSub = `+${Math.round(activeArmoryItem.sellPrice * 1.15)} COIN`;
    dialVariant = activeArmoryItem.listedForSale ? 'teal' : 'gold';
  }

  const leftPanel = (
    <RuneterraPanel
      title="WEAPON SHOP"
      className="h-full"
      footer={
        <div className="flex items-center justify-between font-mono-num text-[10px] text-[#A09B8C]">
          <span>
            UPKEEP: <strong className="text-[#F59E0B]">{dailyUpkeep}C/DAY</strong>
          </span>
          <span>
            TREND: <strong className="text-[#C8AA6E]">×{marketTrend.multiplier}</strong>
          </span>
        </div>
      }
    >
      <RuneterraTabBar
        activeId={subTab}
        onChange={setSubTab}
        tabs={[
          { id: 'display', label: 'SHELF', badge: displayItems.length || undefined },
          { id: 'armory', label: 'ARMORY', badge: state.armory.length || undefined },
          { id: 'merchant', label: 'SHOP' },
          { id: 'barter', label: 'BARTER' },
        ]}
      />

      {subTab === 'display' || subTab === 'armory' ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Unified Equipment Category Classification Filter Strip */}
          <div className="px-2 py-1.5 border-b border-[#8a683a]/30 bg-[#120d0a]/90 flex items-center gap-1 shrink-0">
            {EQUIPMENT_FILTER_PILLS.map((cat) => {
              const active = armoryCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  title={cat.title}
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    setArmoryCategory(cat.id);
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
          <div className="flex-1 overflow-y-auto poe-scroll p-2">
          {(() => {
            const rawList = subTab === 'display' ? displayItems : state.armory;
            const visibleList =
              armoryCategory === 'all'
                ? rawList
                : rawList.filter((it) => getEquipmentCategoryForFormId(it.formId) === armoryCategory);
            if (visibleList.length === 0) {
              return (
                <div className="py-10 text-center space-y-2.5">
                  <Store className="w-7 h-7 text-[#f2cf83]/60 mx-auto" />
                  <p className="font-mono-num text-[11px] text-[#baa78e]">
                    {rawList.length === 0
                      ? subTab === 'display'
                        ? 'Display shelf is empty. Select gear in ARMORY and click DISPLAY.'
                        : 'Armory is empty. Forge your first weapon at the Anvil!'
                      : 'No forged items in this category yet.'}
                  </p>
                  {rawList.length === 0 && onGoToForge && (
                    <RuneterraButton variant="gold" size="xs" onClick={onGoToForge}>
                      TO FORGE
                    </RuneterraButton>
                  )}
                </div>
              );
            }
            return (
              <div className="grid grid-cols-2 gap-2.5 content-start">
                {visibleList.map((item) => {
                  const art = resolveForgedItemArtwork({
                    formId: item.formId,
                    primaryMetalId: item.primaryMetalId,
                    secondaryMetalId: item.secondaryMetalId ?? null,
                    isSlag: item.grade === 'SLAG',
                  });
                  return (
                    <RuneterraCard
                      key={item.id}
                      title={`${item.result.name}${item.temperLevel ? ` +${item.temperLevel}` : ''}`}
                      subtitle={`${item.sellPrice} Coins · EPI ${getEffectiveTemperedEPI(item)}`}
                      iconUrl={art.iconUrl}
                      badgeText={
                        item.listedForSale
                          ? 'SHELF'
                          : item.temperLevel
                          ? `+${item.temperLevel}`
                          : item.grade
                      }
                      selected={activeArmoryItem?.id === item.id}
                      onClick={() => {
                        forgeAudio.playUiFoley('tick');
                        setSelectedArmoryId(item.id);
                      }}
                    />
                  );
                })}
              </div>
            );
          })()}
          </div>
        </div>
      ) : subTab === 'merchant' ? (
        <div className="flex-1 overflow-y-auto rt-scroll p-3 grid grid-cols-2 gap-2.5 content-start">
          {/* Workshop Upgrades inside Merchant Grid */}
          {nextHammerTier && nextHammerInfo && (
            <RuneterraCard
              title={`Hammer T${nextHammerTier}`}
              subtitle={`${nextHammerInfo.cost} Coins`}
              iconUrl="/assets/forms/forging-hammer.png"
              badgeText="UPG"
              selected={selectedMerchantId === '__hammer__'}
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                setSelectedMerchantId('__hammer__');
              }}
            />
          )}
          {state.smith.thermalControl < 100 && (
            <RuneterraCard
              title="Thermal +3"
              subtitle={`${thermalCost} Coins`}
              iconUrl={POE_UI.actions.ignite}
              badgeText="UPG"
              selected={selectedMerchantId === '__thermal__'}
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                setSelectedMerchantId('__thermal__');
              }}
            />
          )}

          {MERCHANT_CATALOG.map((listing) => {
            const levelLocked =
              !state.sandboxUnlockAll && state.smith.level < listing.requiredLevel;
            const isScroll = listing.kind === 'scroll';
            const scrollLearned =
              isScroll && state.learnedBlueprintIds.includes(listing.targetId);
            const scrollOwned =
              isScroll && state.ownedScrollIds.includes(listing.targetId);
            const alreadyHaveScroll = scrollLearned || scrollOwned;
            const remStock = getMerchantRemainingStock(listing);
            const soldOut = remStock !== null && remStock <= 0;

            return (
              <RuneterraCard
                key={listing.id}
                title={listing.name}
                subtitle={
                  scrollLearned
                    ? '✓ Learned'
                    : scrollOwned
                    ? 'In Home Desk'
                    : soldOut
                    ? 'Sold Out'
                    : `${listing.priceCoins}c · ${
                        remStock !== null ? `Stock ${remStock}/${listing.dailyStock}` : `×${listing.amount}`
                      }`
                }
                iconUrl={isScroll ? undefined : listing.iconUrl}
                iconNode={
                  isScroll ? (
                    <BlueprintSilhouette
                      formId={listing.targetId}
                      name={listing.name}
                      state={
                        scrollLearned
                          ? 'learned'
                          : scrollOwned
                          ? 'scroll_ready'
                          : levelLocked
                          ? 'locked'
                          : 'selected'
                      }
                      size="sm"
                    />
                  ) : undefined
                }
                badgeText={
                  scrollLearned
                    ? '✓'
                    : scrollOwned
                    ? 'OWNED'
                    : soldOut
                    ? '0'
                    : `×${listing.amount}`
                }
                selected={selectedMerchantId === listing.id}
                locked={levelLocked || alreadyHaveScroll || soldOut}
                allowInspectWhenLocked
                lockLabel={
                  scrollLearned
                    ? '✓ Learned'
                    : scrollOwned
                    ? 'In Home Desk'
                    : soldOut
                    ? 'Sold Out'
                    : `Lvl ${listing.requiredLevel}+`
                }
                onClick={() => {
                  forgeAudio.playUiFoley('tick');
                  setSelectedMerchantId(listing.id);
                }}
              />
            );
          })}
        </div>
      ) : (
        /* TIER-3 FACTION BARTER & RENOWN EXCHANGE */
        <div className="flex-1 overflow-y-auto rt-scroll p-3 grid grid-cols-2 gap-2.5 content-start">
          {FACTION_BARTER_CATALOG.map((deal) => {
            const renownLocked =
              !state.sandboxUnlockAll && state.renown < deal.minRenown;
            const remQuota = getBarterRemainingQuota(deal);
            const exhausted = remQuota <= 0;

            return (
              <RuneterraCard
                key={deal.id}
                title={deal.title}
                subtitle={
                  exhausted
                    ? 'Kuota Hari Ini Habis'
                    : `${deal.manaCost} Mana · R${deal.minRenown}+`
                }
                iconUrl={deal.iconUrl}
                badgeText={
                  exhausted
                    ? '0'
                    : deal.requiresMasterworkGrade
                    ? '1-OF-1'
                    : `${remQuota}/${deal.dailyLimit}`
                }
                selected={activeBarterDeal.id === deal.id}
                locked={renownLocked || exhausted}
                allowInspectWhenLocked
                lockLabel={
                  exhausted ? 'Restock Besok' : `Renown ${deal.minRenown}+`
                }
                onClick={() => {
                  forgeAudio.playUiFoley('tick');
                  setSelectedBarterId(deal.id);
                }}
              />
            );
          })}
        </div>
      )}
    </RuneterraPanel>
  );

  const rightInspector = (
    <RuneterraPanel
      title={
        subTab === 'merchant'
          ? selectedMerchantId === '__hammer__'
            ? `HAMMER TIER ${nextHammerTier}`
            : selectedMerchantId === '__thermal__'
            ? 'THERMAL TRAINING'
            : activeMerchantItem?.name ?? 'MERCHANT'
          : subTab === 'barter'
          ? activeBarterDeal.title
          : activeArmoryItem
          ? `${activeArmoryItem.formName} · ${activeArmoryItem.primaryMetalName}`
          : 'SHOP LEDGER'
      }
      titleIcon={
        subTab === 'merchant' ? (
          <ShoppingBag className="w-3.5 h-3.5" />
        ) : subTab === 'barter' ? (
          <Gem className="w-3.5 h-3.5" />
        ) : (
          <Store className="w-3.5 h-3.5" />
        )
      }
      accent={subTab === 'barter' ? 'teal' : displayItems.length > 0 ? 'teal' : 'gold'}
    >
      <div className="p-3.5 space-y-3">
        {subTab === 'merchant' ? (
          selectedMerchantId === '__hammer__' && nextHammerInfo ? (
            <>
              <RuneterraProgressBar
                label="HAMMER TIER"
                valueLabel={`T${state.smith.hammerTier}/5`}
                value={state.smith.hammerTier}
                max={5}
                tone="amber"
              />
              <p className="text-[11px] text-[#c7c0b0] leading-snug">{nextHammerInfo.desc}</p>
              <RuneterraKeywordPill
                tone={state.coins >= nextHammerInfo.cost ? 'gold' : 'danger'}
                fullWidth
              >
                COST: {nextHammerInfo.cost} COINS
              </RuneterraKeywordPill>
            </>
          ) : selectedMerchantId === '__thermal__' ? (
            <>
              <RuneterraProgressBar
                label="THERMAL CONTROL"
                valueLabel={`${state.smith.thermalControl}/100`}
                value={state.smith.thermalControl}
                max={100}
                tone="amber"
              />
              <p className="text-[11px] text-[#c7c0b0] leading-snug">
                Meningkatkan kontrol panas permanen (+3 TC) untuk Burn Margin lebih luas.
              </p>
              <RuneterraKeywordPill
                tone={state.coins >= thermalCost ? 'gold' : 'danger'}
                fullWidth
              >
                COST: {thermalCost} COINS
              </RuneterraKeywordPill>
            </>
          ) : activeMerchantItem ? (
            <>
              <div className="flex items-center gap-3 pb-1">
                <img
                  src={activeMerchantItem.iconUrl}
                  alt={activeMerchantItem.name}
                  className="w-14 h-14 object-contain shrink-0 drop-shadow-[0_0_14px_rgba(200,170,110,0.45)]"
                />
                <div className="flex-1 space-y-1 text-[11px] font-mono-num">
                  <div className="flex justify-between text-[#A09B8C]">
                    <span>BUNDLE:</span>
                    <strong className="text-[#F0E6D2]">×{activeMerchantItem.amount}</strong>
                  </div>
                  <div className="flex justify-between text-[#A09B8C]">
                    <span>PRICE:</span>
                    <strong className="text-[#F59E0B]">{activeMerchantItem.priceCoins} COINS</strong>
                  </div>
                  <div className="flex justify-between text-[#A09B8C]">
                    <span>LEVEL REQ:</span>
                    <strong className="text-[#C8AA6E]">LVL {activeMerchantItem.requiredLevel}+</strong>
                  </div>
                  {activeMerchantItem.dailyStock && (
                    <div className="flex justify-between text-[#A09B8C]">
                      <span>DAILY STOCK:</span>
                      <strong className="text-[#0AC8B9]">
                        {getMerchantRemainingStock(activeMerchantItem)} / {activeMerchantItem.dailyStock}
                      </strong>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-[#c7c0b0] leading-snug border-t border-[#C8AA6E]/20 pt-2">
                {activeMerchantItem.desc}
              </p>
              {activeMerchantItem.kind === 'scroll' &&
              (state.ownedScrollIds.includes(activeMerchantItem.targetId) ||
                state.learnedBlueprintIds.includes(activeMerchantItem.targetId)) ? (
                <div className="space-y-1.5">
                  <RuneterraKeywordPill tone="teal" fullWidth>
                    {state.learnedBlueprintIds.includes(activeMerchantItem.targetId)
                      ? '✓ BLUEPRINT ALREADY LEARNED'
                      : 'SCROLL OWNED — STUDY AT HOME DESK!'}
                  </RuneterraKeywordPill>
                  {onGoToHome && !state.learnedBlueprintIds.includes(activeMerchantItem.targetId) && (
                    <RuneterraButton
                      variant="gold"
                      size="xs"
                      className="w-full"
                      onClick={onGoToHome}
                    >
                      OPEN HOME DRAFTING DESK →
                    </RuneterraButton>
                  )}
                </div>
              ) : getMerchantRemainingStock(activeMerchantItem) === 0 ? (
                <RuneterraKeywordPill tone="danger" fullWidth>
                  SOLD OUT TODAY — ADVANCE DAY TO RESTOCK!
                </RuneterraKeywordPill>
              ) : (
                <RuneterraKeywordPill
                  tone={state.coins >= activeMerchantItem.priceCoins ? 'teal' : 'danger'}
                  fullWidth
                >
                  {state.coins >= activeMerchantItem.priceCoins
                    ? 'WALLET: AFFORDABLE'
                    : 'INSUFFICIENT COINS'}
                </RuneterraKeywordPill>
              )}
            </>
          ) : null
        ) : subTab === 'barter' ? (
          <>
            <div className="space-y-1 text-[11px] font-mono-num">
              <div className="flex justify-between text-[#A09B8C]">
                <span>FACTION:</span>
                <strong className="text-[#F0E6D2] truncate max-w-[145px]">
                  {activeBarterDeal.faction}
                </strong>
              </div>
              <div className="flex justify-between text-[#A09B8C]">
                <span>RENOWN REQ:</span>
                <strong
                  className={
                    state.renown >= activeBarterDeal.minRenown || state.sandboxUnlockAll
                      ? 'text-[#0AC8B9]'
                      : 'text-[#EF4444]'
                  }
                >
                  {state.renown} / {activeBarterDeal.minRenown}
                </strong>
              </div>
              <div className="flex justify-between text-[#A09B8C]">
                <span>MANA COST:</span>
                <strong
                  className={
                    state.manaStones >= activeBarterDeal.manaCost || state.sandboxUnlockAll
                      ? 'text-[#0AC8B9]'
                      : 'text-[#EF4444]'
                  }
                >
                  {activeBarterDeal.manaCost} MANA
                </strong>
              </div>
              <div className="flex justify-between text-[#A09B8C]">
                <span>KUOTA HARIAN:</span>
                <strong className="text-[#C8AA6E]">
                  {getBarterRemainingQuota(activeBarterDeal)} / {activeBarterDeal.dailyLimit}
                </strong>
              </div>
            </div>

            <p className="text-[10.5px] text-[#c7c0b0] leading-snug border-t border-[#C8AA6E]/20 pt-2">
              {activeBarterDeal.lore}
            </p>

            <div className="flex flex-wrap gap-1">
              {activeBarterDeal.rewards.map((r) => (
                <RuneterraKeywordPill key={r.targetId} tone="gold">
                  ✦ {r.label}
                </RuneterraKeywordPill>
              ))}
            </div>

            {activeBarterDeal.requiresMasterworkGrade && (
              <div className="space-y-1 pt-1.5 border-t border-[#C8AA6E]/20">
                <div className="font-display text-[10px] font-bold uppercase text-[#F59E0B]">
                  <Award className="w-3 h-3 inline mr-1" />
                  SYARAT RELIK T{activeBarterDeal.requiresMasterworkMinTier ?? 3}+ GRADE{' '}
                  {activeBarterDeal.requiresMasterworkGrade}
                </div>
                {eligibleSacrificeRelics.length > 0 ? (
                  <div className="space-y-1 max-h-20 overflow-y-auto rt-scroll">
                    {eligibleSacrificeRelics.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => setSelectedSacrificeId(rel.id)}
                        className={`w-full text-left px-2 py-1 border text-[10px] font-mono-num truncate ${
                          chosenSacrificeItem?.id === rel.id
                            ? 'bg-[#19140a] border-[#F59E0B] text-[#F0E6D2]'
                            : 'bg-[#080d16] border-[#C8AA6E]/30 text-[#A09B8C]'
                        }`}
                      >
                        {rel.result.name} ({rel.grade} · T{rel.thermalTier})
                      </button>
                    ))}
                  </div>
                ) : (
                  <RuneterraKeywordPill tone="danger" fullWidth>
                    BELUM ADA KARYA T{activeBarterDeal.requiresMasterworkMinTier ?? 3}+ GRADE{' '}
                    {activeBarterDeal.requiresMasterworkGrade} DI ARMORY
                  </RuneterraKeywordPill>
                )}
              </div>
            )}
          </>
        ) : activeArmoryItem ? (
          (() => {
            const armoryStats = computeRpgWeaponStats(activeArmoryItem);
            return (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display text-xs font-bold text-[#F0E6D2] truncate">
                    {activeArmoryItem.result.name}
                    {activeArmoryItem.temperLevel ? ` +${activeArmoryItem.temperLevel}` : ''}
                  </div>
                  {activeArmoryItem.grade !== 'SLAG' && onOpenShowcase && (
                    <button
                      type="button"
                      onClick={() => {
                        forgeAudio.playUiFoley('metal');
                        onOpenShowcase(activeArmoryItem.id);
                      }}
                      title="Buka Close-Up Weapon Showcase"
                      className="shrink-0 px-1.5 py-0.5 border border-[#C8AA6E]/55 hover:border-[#F0E6D2] bg-[#080d16] text-[9px] font-display font-bold tracking-wider uppercase text-[#F3D68C]"
                    >
                      ✦ VIEW
                    </button>
                  )}
                </div>

                {/* Compact Full RPG Weapon Stat Sheet */}
                <div className="grid grid-cols-3 gap-1 text-center font-mono-num text-[9.5px] bg-[#080d16] p-1.5 border border-[#C8AA6E]/30">
                  <div>
                    <div className="text-[#A09B8C]">{armoryStats.primaryLabel}</div>
                    <div className="text-xs font-black text-[#F59E0B]">{armoryStats.primaryValue}</div>
                  </div>
                  <div>
                    <div className="text-[#A09B8C]">CRIT</div>
                    <div className="text-xs font-bold text-[#0AC8B9]">{armoryStats.critRatePct}%</div>
                  </div>
                  <div>
                    <div className="text-[#A09B8C]">PIERCE</div>
                    <div className="text-xs font-bold text-[#F0E6D2]">{armoryStats.armorPiercePct}%</div>
                  </div>
                  <div>
                    <div className="text-[#A09B8C]">SPD</div>
                    <div className="text-[10.5px] font-bold text-[#F0E6D2]">{armoryStats.attackSpeed}</div>
                  </div>
                  <div>
                    <div className="text-[#A09B8C]">WT</div>
                    <div className="text-[10.5px] font-bold text-[#C8AA6E]">{armoryStats.weightKg}kg</div>
                  </div>
                  <div>
                    <div className="text-[#A09B8C]">DUR</div>
                    <div className="text-[10.5px] font-bold text-[#F0E6D2]">{armoryStats.durability}</div>
                  </div>
                </div>

                <div className="space-y-1 text-[10.5px] font-mono-num">
                  <div className="flex justify-between text-[#A09B8C]">
                    <span>QUICK SELL:</span>
                    <strong className="text-[#F0E6D2]">{activeArmoryItem.sellPrice} COIN</strong>
                  </div>
                  <div className="flex justify-between text-[#A09B8C]">
                    <span>DISPLAY (+15%):</span>
                    <strong className="text-[#0AC8B9]">
                      {Math.round(activeArmoryItem.sellPrice * 1.15)} COIN
                    </strong>
                  </div>
                </div>

            <div className="space-y-1.5">
              <RuneterraKeywordPill
                tone={
                  activeArmoryItem.grade === 'S'
                    ? 'gold'
                    : activeArmoryItem.grade === 'SLAG'
                    ? 'danger'
                    : 'teal'
                }
                fullWidth
              >
                GRADE: {activeArmoryItem.grade} · {activeArmoryItem.affinity.toUpperCase()}
              </RuneterraKeywordPill>
              {(activeArmoryItem.battleTestedXp ?? 0) > 0 && (
                <RuneterraKeywordPill tone="gold" fullWidth>
                  ⚔️ BATTLE-XP: {activeArmoryItem.battleTestedXp} · ★
                  {activeArmoryItem.expeditionWins ?? 0} WINS
                </RuneterraKeywordPill>
              )}
              <RuneterraKeywordPill
                tone={activeArmoryItem.listedForSale ? 'teal' : 'amber'}
                fullWidth
              >
                <Users className="w-3 h-3" />
                {activeArmoryItem.listedForSale
                  ? 'ON DISPLAY · NPC BUY ~14s'
                  : 'NOT DISPLAYED'}
              </RuneterraKeywordPill>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {activeArmoryItem.grade !== 'SLAG' && (
                <RuneterraButton
                  variant="teal"
                  size="xs"
                  onClick={() => {
                    forgeAudio.playUiFoley('metal');
                    onOpenEnchantForItem(activeArmoryItem);
                  }}
                >
                  <Zap className="w-3 h-3" /> TEMPER / ENCHANT
                </RuneterraButton>
              )}
              <RuneterraButton
                variant="gold"
                size="xs"
                className={activeArmoryItem.grade === 'SLAG' ? 'col-span-2' : ''}
                onClick={() => {
                  const earned = quickSellItem(activeArmoryItem.id);
                  forgeAudio.playUiFoley('metal');
                  flash(`SOLD +${earned} COINS`);
                }}
              >
                <Coins className="w-3 h-3" /> SELL +{activeArmoryItem.sellPrice}
              </RuneterraButton>
            </div>
              </>
            );
          })()
        ) : (
          <div className="space-y-2 text-[11px] text-[#baa78e]">
            <p className="leading-snug">
              List forged gear on the Display Shelf so NPC buyers visit automatically every ~14s.
            </p>
            <RuneterraKeywordPill tone={dailyUpkeep > 0 ? 'amber' : 'teal'} fullWidth>
              {dailyUpkeep > 0
                ? `DAILY WORKSHOP UPKEEP: -${dailyUpkeep}C / DAY`
                : 'GUILD APPRENTICE SUBSIDY: 0C UPKEEP (UNTIL DAY 2 · LVL 3)'}
            </RuneterraKeywordPill>
            {state.scrap > 0 && (
              <RuneterraButton
                variant="obsidian"
                size="xs"
                className="w-full"
                onClick={() => {
                  const c = sellAllScrap();
                  forgeAudio.playUiFoley('metal');
                  flash(`SCRAP SOLD +${c} COINS`);
                }}
              >
                <Tag className="w-3 h-3" /> SELL {state.scrap} SCRAP (+{state.scrap * 6}c)
              </RuneterraButton>
            )}
          </div>
        )}

        {recentCustomerSale && (
          <RuneterraKeywordPill tone="gold" fullWidth>
            LAST SALE: +{recentCustomerSale.coinsEarned}C
          </RuneterraKeywordPill>
        )}
        {notice && (
          <RuneterraKeywordPill tone="teal" fullWidth>
            {notice}
          </RuneterraKeywordPill>
        )}
      </div>
    </RuneterraPanel>
  );

  const rightDial = (
    <RuneterraDialButton
      label={dialLabel}
      sublabel={dialSub}
      hotkey="CLICK"
      variant={dialVariant}
      disabled={dialDisabled}
      onClick={handleDialAction}
    />
  );

  return (
    <GameSceneShell
      leftPanel={leftPanel}
      rightInspector={rightInspector}
      rightDial={rightDial}
    />
  );
};
