import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AFFINITY_STONES,
  calculateLoRSellPrice,
  computeDailyWorkshopUpkeep,
  computeForgedGrade,
  doesArmoryItemMatchQuest,
  evaluateAffinitySynergy,
  FACTION_BARTER_CATALOG,
  getAffinityStoneById,
  getBlueprintRule,
  getBlueprintStudyRule,
  getCraftComponentById,
  getIngotUnitCost,
  MARKET_TRENDS,
  QUEST_POOL,
  STARTER_BLUEPRINT_IDS,
  type AffinityStoneId,
  type AffinitySynergyEval,
  type ArmoryItem,
  type BlueprintComponentReq,
  type CraftComponentId,
  type DeliverableQuest,
  type MarketTrendDef,
  type MerchantListing,
  type MiningZoneDef,
} from '../data/economyData';
import {
  FORGES_PER_EVENT_CYCLE,
  getNextWorldEvent,
  getWorldEventById,
  type WorldEventDef,
  type WorldEventId,
} from '../data/worldEvents';
import {
  BREAKTHROUGH_TRIALS,
  COIN_SMELT_RECIPES,
  computeTemperPreview,
  doesArmoryItemPassTrial,
  MINT_BRIBE_COST,
  MINT_INSPECTION_FINE,
  MINT_INSPECTION_RENOWN_PENALTY,
  TEMPER_MILESTONES,
  type TemperAttemptReport,
  type TemperOutcomeKind,
} from '../data/phase3Data';
import {
  evaluateProvingExpedition,
  generateContractBattleFeedback,
  PROVING_EXPEDITIONS,
  type ExpeditionLogEntry,
  type ExpeditionOutcomeKind,
} from '../data/expeditionProving';
import {
  BLACK_MARKET_OFFERS,
  canSmithSmeltMetal,
  WORLD_EVENT_CARAVAN_DEALS,
} from '../data/smeltingSystem';
import {
  getNextStoryChapterId,
  getStoryChapterById,
  INITIAL_STORY_PROGRESS,
  type StoryProgressState,
  type StoryRewardBundle,
} from '../data/storyCampaign';
import { computeEnhancementMultiplier } from '../utils/metallurgyMath';
import type {
  BlacksmithConfig,
  ForgedItemResult,
  ForgeOutcomeType,
  MetalEntry,
  RaceId,
} from '../types/forge';
import type { ConstellationBuildState } from '../types/constellation';
import { getStartNodeIdForRace, reconcileAllocatedForRace } from '../utils/graphEngine';
import { applyXpGain, calculateForgeXp, getXpForNextLevel } from '../utils/progressionMath';
import {
  computeMaxStamina,
  createAlloyKey,
  FORGE_STAMINA_COST,
  getNextTimeSlot,
  getStrikeStaminaCost,
  MAX_VEINS_PER_DAY,
  resolveVeinStrike,
  rollVeinMaxHits,
  type TimeOfDay,
  type VeinStrikeOutcome,
} from '../utils/gameRules';

export {
  computeMaxStamina,
  FORGE_STAMINA_COST,
  getNextTimeSlot,
  getStrikeStaminaCost,
  MAX_VEINS_PER_DAY,
  type TimeOfDay,
  type VeinStrikeOutcome,
};

const STORAGE_KEY = 'khorvael_lor_save_v3';

export const TIME_OF_DAY_META: Record<
  TimeOfDay,
  { label: string; shortLabel: string; accent: string; hint: string }
> = {
  morning: {
    label: 'MORNING',
    shortLabel: 'DAWN',
    accent: '#f6d28b',
    hint: 'Ideal for Drawing Desk study & crisp Mining expeditions.',
  },
  afternoon: {
    label: 'AFTERNOON',
    shortLabel: 'NOON',
    accent: '#f59e0b',
    hint: 'Peak furnace draft — prime window for Smelting & Forging.',
  },
  evening: {
    label: 'EVENING',
    shortLabel: 'DUSK',
    accent: '#fb7185',
    hint: 'Customers & Proving Guild scouts gather before nightfall.',
  },
  night: {
    label: 'NIGHT',
    shortLabel: 'NIGHT',
    accent: '#818cf8',
    hint: 'Quiet hours for Hearth Rest, Story Chronicles, or Sleep Until Dawn.',
  },
};

function withSmithXp(
  prev: GameStateSnapshot,
  lvlRes: { nextSmith: BlacksmithConfig; nextXpInLevel: number },
  xpDelta: number
): Pick<GameStateSnapshot, 'smith' | 'xpInLevel' | 'totalEarnedXp' | 'maxStamina'> {
  return {
    smith: lvlRes.nextSmith,
    xpInLevel: lvlRes.nextXpInLevel,
    totalEarnedXp: prev.totalEarnedXp + xpDelta,
    maxStamina: computeMaxStamina(lvlRes.nextSmith.level),
  };
}

export interface DayAdvanceReport {
  newDay: number;
  soldItemsCount: number;
  soldCoinsEarned: number;
  upkeepPaid: number;
  rationedCharcoal?: boolean;
  newTrendName: string;
}

export interface MineLootReport {
  zoneName: string;
  staminaSpent: number;
  oresGained: Array<{ metalId: string; amount: number }>;
  componentsGained?: Array<{ componentId: CraftComponentId; name: string; amount: number }>;
  stoneGained: { stoneId: AffinityStoneId; name: string } | null;
  xpGained: number;
  levelsGained: number;
  veinBroken: boolean;
  strikeOutcome: VeinStrikeOutcome;
  hitsRemaining: number;
  maxHits: number;
  message: string;
}

export interface ZoneVeinState {
  remainingHits: number;
  maxHits: number;
}

export interface ForgeCompletionSummary {
  armoryItem: ArmoryItem;
  xpEarned: number;
  xpSummary: string;
  levelsGained: number;
  newLevel: number;
  scrapRecovered: number;
  pickaxeUpgradedTo: number | null;
  discoveries: string[];
}

export interface SmeltJob {
  id: string;
  metalId: string;
  remainingCount: number;
  totalCount: number;
  progressSec: number;
  secPerIngot: number;
}

export interface GameStateSnapshot {
  version: 3;
  savedAt: string;
  smith: BlacksmithConfig;
  xpInLevel: number;
  totalEarnedXp: number;
  coins: number;
  manaStones: number;
  renown: number;
  stamina: number;
  maxStamina: number;
  day: number;
  timeOfDay: TimeOfDay;
  dailyVeinsCleared: number;
  zoneVeins: Record<string, ZoneVeinState>;
  hearthRestUsedToday: boolean;
  aleUsedToday: boolean;
  stewUsedToday: boolean;
  equippedPickaxeTier: number;
  sandboxUnlockAll: boolean;
  steadyHandBuff: boolean; // Spiced Ale buff: +6% Sweet Spot on Anvil
  autoMineEnabled: boolean;
  autoMineZoneId: string;
  smeltQueue: SmeltJob[];
  ores: Record<string, number>;
  ingots: Record<string, number>;
  components: Record<CraftComponentId, number>;
  affinityStones: Record<AffinityStoneId, number>;
  scrap: number;
  armory: ArmoryItem[];
  activeQuestIds: string[];
  completedQuestCount: number;
  discoveredMetals: string[];
  discoveredAlloys: string[];
  discoveredOutcomes: ForgeOutcomeType[];
  forgedCount: number;
  marketTrendIndex: number;
  worldEventId: WorldEventId;
  forgesUntilNextEvent: number;
  constellation: ConstellationBuildState;
  // Phase 3: Coin Smelting, Breakthrough Trials & Tempering Insight
  mintSuspicion: number; // 0..100
  completedTrialIds: string[];
  temperInsightStacks: number; // 0..3 (+10% per stack)
  // Phase 4: Home Study & Blueprint Drafting Desk
  learnedBlueprintIds: string[];
  ownedScrollIds: string[];
  sketchInsight: number;
  freshSketchIds: string[];
  // Sprint 2: Weapon Proving Grounds & Battle-Tested Chronicle
  totalBattleTestedXp: number;
  recentExpeditionLogs: ExpeditionLogEntry[];
  // Sprint 3: Daily Merchant Stock & Faction Tier-3 Barter Limits
  merchantDailyPurchases: Record<string, number>;
  barterDailyClaims: Record<string, number>;
  // Overhaul V2 Gelombang 4: Black Market & World Event Caravan Daily Limits
  blackMarketDailyClaims: Record<string, number>;
  eventCaravanDailyClaims: Record<string, number>;
  // Interactive 5-Act Story Mode Campaign
  story: StoryProgressState;
  storyMineOrSmeltCount: number;
}

export const STARTER_SMITH: BlacksmithConfig = {
  race: 'human',
  level: 1,
  thermalControl: 48,
  hammerTier: 1,
  keystones: {
    kintsugiDoctrine: false,
    clockworkHeresy: false,
    absolutePurity: false,
    calamityVessel: false,
  },
};

function pickInitialQuests(level: number): string[] {
  const eligible = QUEST_POOL.filter((q) => q.minLevel <= Math.max(1, level));
  return eligible.slice(0, 4).map((q) => q.id);
}

export function createInitialGameState(): GameStateSnapshot {
  return {
    version: 3,
    savedAt: new Date().toISOString(),
    smith: { ...STARTER_SMITH, keystones: { ...STARTER_SMITH.keystones } },
    xpInLevel: 0,
    totalEarnedXp: 0,
    coins: 250,
    manaStones: 10,
    renown: 0,
    stamina: 100,
    maxStamina: 100,
    day: 1,
    timeOfDay: 'morning',
    dailyVeinsCleared: 0,
    zoneVeins: {},
    hearthRestUsedToday: false,
    aleUsedToday: false,
    stewUsedToday: false,
    equippedPickaxeTier: 1,
    sandboxUnlockAll: false,
    steadyHandBuff: false,
    autoMineEnabled: false,
    autoMineZoneId: 'copper-vein',
    smeltQueue: [],
    ores: {
      copper: 20,
      iron: 15,
    },
    ingots: {
      copper: 24,
      iron: 20,
    },
    components: {
      ironwood: 8,
      boar_leather: 8,
      pine_oil: 6,
      ember_bark: 2,
      wyvern_sinew: 2,
      dragonbone: 1,
    },
    affinityStones: {
      fire_stone: 3,
      frost_crystal: 1,
      volt_quartz: 2,
      whetstone: 5,
      void_essence: 0,
    },
    scrap: 0,
    armory: [],
    activeQuestIds: pickInitialQuests(1),
    completedQuestCount: 0,
    discoveredMetals: [],
    discoveredAlloys: [],
    discoveredOutcomes: [],
    forgedCount: 0,
    marketTrendIndex: 0,
    worldEventId: 'calm-skies',
    forgesUntilNextEvent: FORGES_PER_EVENT_CYCLE,
    constellation: {
      allocatedNodeIds: [getStartNodeIdForRace('human')],
      socketedRelics: {},
    },
    mintSuspicion: 0,
    completedTrialIds: [],
    temperInsightStacks: 0,
    learnedBlueprintIds: [...STARTER_BLUEPRINT_IDS],
    ownedScrollIds: [],
    sketchInsight: 30,
    freshSketchIds: [],
    totalBattleTestedXp: 0,
    recentExpeditionLogs: [],
    merchantDailyPurchases: {},
    barterDailyClaims: {},
    blackMarketDailyClaims: {},
    eventCaravanDailyClaims: {},
    story: { ...INITIAL_STORY_PROGRESS, completedChapterIds: [], seenIntroChapterIds: [], choices: {} },
    storyMineOrSmeltCount: 0,
  };
}

function loadSavedGameState(): GameStateSnapshot {
  if (typeof window === 'undefined') return createInitialGameState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameStateSnapshot>;
    if (!parsed || typeof parsed !== 'object' || !parsed.smith) {
      return createInitialGameState();
    }
    const base = createInitialGameState();
    return {
      ...base,
      ...parsed,
      version: 3,
      smith: {
        ...base.smith,
        ...parsed.smith,
        keystones: {
          ...base.smith.keystones,
          ...(parsed.smith.keystones ?? {}),
        },
      },
      maxStamina: computeMaxStamina(parsed.smith?.level ?? 1),
      timeOfDay:
        parsed.timeOfDay === 'morning' ||
        parsed.timeOfDay === 'afternoon' ||
        parsed.timeOfDay === 'evening' ||
        parsed.timeOfDay === 'night'
          ? parsed.timeOfDay
          : 'morning',
      hearthRestUsedToday: Boolean(parsed.hearthRestUsedToday),
      dailyVeinsCleared:
        typeof parsed.dailyVeinsCleared === 'number' ? parsed.dailyVeinsCleared : 0,
      zoneVeins:
        parsed.zoneVeins && typeof parsed.zoneVeins === 'object' ? parsed.zoneVeins : {},
      aleUsedToday: Boolean(parsed.aleUsedToday),
      stewUsedToday: Boolean(parsed.stewUsedToday),
      ores: { ...base.ores, ...(parsed.ores ?? {}) },
      ingots: { ...base.ingots, ...(parsed.ingots ?? {}) },
      components: { ...base.components, ...(parsed.components ?? {}) },
      affinityStones: { ...base.affinityStones, ...(parsed.affinityStones ?? {}) },
      smeltQueue: Array.isArray(parsed.smeltQueue) ? parsed.smeltQueue : [],
      armory: Array.isArray(parsed.armory) ? parsed.armory.slice(0, 48) : [],
      activeQuestIds:
        Array.isArray(parsed.activeQuestIds) && parsed.activeQuestIds.length > 0
          ? parsed.activeQuestIds
          : base.activeQuestIds,
      constellation:
        parsed.constellation && Array.isArray(parsed.constellation.allocatedNodeIds)
          ? {
              allocatedNodeIds: parsed.constellation.allocatedNodeIds,
              socketedRelics: parsed.constellation.socketedRelics ?? {},
            }
          : base.constellation,
      mintSuspicion: typeof parsed.mintSuspicion === 'number' ? parsed.mintSuspicion : 0,
      completedTrialIds: Array.isArray(parsed.completedTrialIds) ? parsed.completedTrialIds : [],
      temperInsightStacks:
        typeof parsed.temperInsightStacks === 'number' ? parsed.temperInsightStacks : 0,
      learnedBlueprintIds:
        Array.isArray(parsed.learnedBlueprintIds) && parsed.learnedBlueprintIds.length > 0
          ? parsed.learnedBlueprintIds
          : [...STARTER_BLUEPRINT_IDS],
      ownedScrollIds: Array.isArray(parsed.ownedScrollIds) ? parsed.ownedScrollIds : [],
      sketchInsight: typeof parsed.sketchInsight === 'number' ? parsed.sketchInsight : 30,
      freshSketchIds: Array.isArray(parsed.freshSketchIds) ? parsed.freshSketchIds : [],
      totalBattleTestedXp:
        typeof parsed.totalBattleTestedXp === 'number' ? parsed.totalBattleTestedXp : 0,
      recentExpeditionLogs: Array.isArray(parsed.recentExpeditionLogs)
        ? parsed.recentExpeditionLogs.slice(0, 12)
        : [],
      merchantDailyPurchases:
        parsed.merchantDailyPurchases && typeof parsed.merchantDailyPurchases === 'object'
          ? parsed.merchantDailyPurchases
          : {},
      barterDailyClaims:
        parsed.barterDailyClaims && typeof parsed.barterDailyClaims === 'object'
          ? parsed.barterDailyClaims
          : {},
      blackMarketDailyClaims:
        parsed.blackMarketDailyClaims && typeof parsed.blackMarketDailyClaims === 'object'
          ? parsed.blackMarketDailyClaims
          : {},
      eventCaravanDailyClaims:
        parsed.eventCaravanDailyClaims && typeof parsed.eventCaravanDailyClaims === 'object'
          ? parsed.eventCaravanDailyClaims
          : {},
      story:
        parsed.story && typeof parsed.story === 'object'
          ? {
              currentChapterId:
                typeof parsed.story.currentChapterId === 'string'
                  ? parsed.story.currentChapterId
                  : INITIAL_STORY_PROGRESS.currentChapterId,
              completedChapterIds: Array.isArray(parsed.story.completedChapterIds)
                ? parsed.story.completedChapterIds
                : [],
              seenIntroChapterIds: Array.isArray(parsed.story.seenIntroChapterIds)
                ? parsed.story.seenIntroChapterIds
                : [],
              choices:
                parsed.story.choices && typeof parsed.story.choices === 'object'
                  ? parsed.story.choices
                  : {},
              endingUnlocked: parsed.story.endingUnlocked ?? null,
            }
          : { ...INITIAL_STORY_PROGRESS, completedChapterIds: [], seenIntroChapterIds: [], choices: {} },
      storyMineOrSmeltCount:
        typeof parsed.storyMineOrSmeltCount === 'number' ? parsed.storyMineOrSmeltCount : 0,
    };
  } catch {
    return createInitialGameState();
  }
}

interface GameStoreContextValue {
  state: GameStateSnapshot;
  marketTrend: MarketTrendDef;
  worldEvent: WorldEventDef;
  xpForNextLevel: number;
  totalIngotStock: number;
  activeQuests: DeliverableQuest[];
  lastDayReport: DayAdvanceReport | null;
  dismissDayReport: () => void;

  // Profile & Constellation
  updateSmith: (next: BlacksmithConfig) => void;
  changeRace: (race: RaceId) => void;
  setConstellation: (next: ConstellationBuildState) => void;
  toggleSandboxMode: () => void;
  setWorldEventId: (id: WorldEventId) => void;
  resetSave: () => void;

  // Economy, Smelting, Forging & Enchantment
  batchSmelt: (
    metalId: string,
    ingotsToMake: number,
    metal?: MetalEntry
  ) => { ok: boolean; msg?: string };
  deductIngotsForForge: (
    primaryMetalId: string,
    secondaryMetalId: string | null,
    ingotCost: number,
    extraMaterials?: BlueprintComponentReq[]
  ) => { ok: boolean; reason?: string };
  registerForgedItem: (
    result: ForgedItemResult,
    primaryMetal: MetalEntry,
    secondaryMetal: MetalEntry | null,
    ingotCost: number
  ) => ForgeCompletionSummary;
  enchantArmoryItem: (
    itemId: string,
    stoneId: AffinityStoneId,
    primaryMetal: MetalEntry
  ) => { ok: boolean; synergy?: AffinitySynergyEval; updatedItem?: ArmoryItem; reason?: string };
  renameArmoryItem: (itemId: string, newName: string) => void;

  // Market & Shop Display
  quickSellItem: (itemId: string) => number;
  toggleListForSale: (itemId: string) => void;
  sellAllScrap: () => number;
  smeltScrapToIron: () => boolean;
  buyFromMerchant: (listing: MerchantListing) => boolean;
  executeFactionBarter: (
    dealId: string,
    sacrificeItemId?: string
  ) => { ok: boolean; msg: string };
  upgradeHammer: (nextTier: number, cost: number) => boolean;
  trainThermal: (cost: number) => boolean;

  // Mining & Quests & Day Cycle & Living Idle Hub
  mineZone: (zone: MiningZoneDef) => MineLootReport | null;
  deliverQuest: (
    questId: string,
    itemId: string
  ) => { ok: boolean; coins: number; xp: number; bonusLabel?: string; battleLines?: string[] };
  runProvingExpedition: (
    expeditionId: string,
    itemId: string
  ) => {
    ok: boolean;
    reason?: string;
    outcome?: ExpeditionOutcomeKind;
    tacticalScore?: number;
    logEntry?: ExpeditionLogEntry;
    levelsGained?: number;
  };
  advanceDay: () => DayAdvanceReport;
  hearthRest: () => { ok: boolean; msg: string };
  recoverStamina: (amount: number) => void;
  drinkSpicedAle: () => { ok: boolean; msg: string };
  eatHearthStew: () => { ok: boolean; msg: string };
  setAutoMine: (enabled: boolean, zoneId?: string) => void;
  enqueueSmelt: (
    metalId: string,
    ingotsToMake: number,
    metal?: MetalEntry
  ) => { ok: boolean; msg?: string };
  buyFromBlackMarket: (
    offerId: string
  ) => { ok: boolean; inspected?: boolean; msg: string };
  claimEventCaravanDeal: (
    dealId: string,
    targetMetalId?: string
  ) => { ok: boolean; msg: string; metalId?: string };
  tickSmeltQueue: (dtSec: number) => void;
  processRandomShopCustomer: () => { itemName: string; coinsEarned: number } | null;

  // Phase 3: Coin Smelting, Breakthrough Trials & Tempering +1..+99 / Annealing
  smeltCoin: (
    recipeId: string
  ) => { ok: boolean; inspected?: boolean; msg: string };
  bribeTreasuryInspector: () => { ok: boolean; msg: string };
  completeBreakthroughTrial: (
    trialId: string,
    itemId: string
  ) => { ok: boolean; msg: string; levelsGained?: number };
  temperArmoryItem: (itemId: string, useStabilizer: boolean) => TemperAttemptReport;
  annealArmoryItem: (itemId: string) => { ok: boolean; msg: string };
  selectTemperMilestone: (
    itemId: string,
    checkpoint: 25 | 50 | 75 | 99,
    optionId: string
  ) => { ok: boolean; msg: string };
  synchronizeUniqueItem: (itemId: string) => { ok: boolean; msg: string; newSync?: number };
  payRelayFee: (coinCost: number, manaCost: number) => { ok: boolean; reason?: string };
  // Home Study & Blueprint Drafting
  studyAtDesk: () => { ok: boolean; msg: string; insightGained?: number };
  draftBlueprint: (formId: string) => { ok: boolean; msg: string };
  // Story Mode Campaign
  markStoryIntroSeen: (chapterId: string) => void;
  applyStoryChoice: (choiceKey: string, optionId: string, effect: StoryRewardBundle) => void;
  completeStoryChapter: (chapterId: string) => { ok: boolean; nextChapterId: string | null };
}

const GameStoreContext = createContext<GameStoreContextValue | null>(null);

export const GameStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameStateSnapshot>(() => loadSavedGameState());
  const [lastDayReport, setLastDayReport] = useState<DayAdvanceReport | null>(null);

  // Auto-save to localStorage cleanly on state changes
  useEffect(() => {
    try {
      const payload: GameStateSnapshot = {
        ...state,
        savedAt: new Date().toISOString(),
        armory: state.armory.slice(0, 48),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const marketTrend = useMemo(
    () => MARKET_TRENDS[state.marketTrendIndex % MARKET_TRENDS.length] ?? MARKET_TRENDS[0],
    [state.marketTrendIndex]
  );

  const worldEvent = useMemo(() => getWorldEventById(state.worldEventId), [state.worldEventId]);
  const xpForNextLevel = useMemo(() => getXpForNextLevel(state.smith.level), [state.smith.level]);

  const totalIngotStock = useMemo(
    () => Object.values(state.ingots).reduce((sum, v) => sum + (v > 0 ? v : 0), 0),
    [state.ingots]
  );

  const activeQuests = useMemo(
    () =>
      state.activeQuestIds
        .map((id) => QUEST_POOL.find((q) => q.id === id))
        .filter((q): q is DeliverableQuest => Boolean(q)),
    [state.activeQuestIds]
  );

  const updateSmith = useCallback((next: BlacksmithConfig) => {
    setState((prev) => ({
      ...prev,
      smith: next,
      constellation:
        next.race !== prev.smith.race
          ? {
              ...prev.constellation,
              allocatedNodeIds: reconcileAllocatedForRace(
                prev.constellation.allocatedNodeIds,
                next.race
              ),
            }
          : prev.constellation,
    }));
  }, []);

  const changeRace = useCallback((race: RaceId) => {
    setState((prev) => ({
      ...prev,
      smith: { ...prev.smith, race },
      constellation: {
        ...prev.constellation,
        allocatedNodeIds: reconcileAllocatedForRace(prev.constellation.allocatedNodeIds, race),
      },
    }));
  }, []);

  const setConstellation = useCallback((next: ConstellationBuildState) => {
    setState((prev) => ({ ...prev, constellation: next }));
  }, []);

  const toggleSandboxMode = useCallback(() => {
    setState((prev) => ({ ...prev, sandboxUnlockAll: !prev.sandboxUnlockAll }));
  }, []);

  const setWorldEventId = useCallback((id: WorldEventId) => {
    setState((prev) => ({
      ...prev,
      worldEventId: id,
      forgesUntilNextEvent: FORGES_PER_EVENT_CYCLE,
    }));
  }, []);

  const resetSave = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setLastDayReport(null);
    setState(createInitialGameState());
  }, []);

  // Batch Smelt: 2 Ore -> 1 Ingot (with Per-Metal Smelting Difficulty Gate)
  const batchSmelt = useCallback(
    (
      metalId: string,
      ingotsToMake: number,
      metal?: MetalEntry
    ): { ok: boolean; msg?: string } => {
      const qty = Math.max(1, Math.floor(ingotsToMake));
      const oreNeeded = qty * 2;
      const curOre = state.ores[metalId] ?? 0;
      if (curOre < oreNeeded) {
        return { ok: false, msg: `Ore tidak cukup (butuh ${oreNeeded} Ore).` };
      }
      let manaFluxCost = 0;
      if (metal) {
        const check = canSmithSmeltMetal(metal, state.smith, state.manaStones, state.sandboxUnlockAll);
        if (!check.ok) {
          return { ok: false, msg: check.reason };
        }
        manaFluxCost = state.sandboxUnlockAll ? 0 : check.rule.manaFluxCost;
      }

      setState((prev) => {
        const prevOre = prev.ores[metalId] ?? 0;
        if (prevOre < oreNeeded) return prev;
        if (manaFluxCost > 0 && prev.manaStones < manaFluxCost) return prev;
        return {
          ...prev,
          manaStones: Math.max(0, prev.manaStones - manaFluxCost),
          ores: { ...prev.ores, [metalId]: prevOre - oreNeeded },
          ingots: { ...prev.ingots, [metalId]: (prev.ingots[metalId] ?? 0) + qty },
          storyMineOrSmeltCount: prev.storyMineOrSmeltCount + 1,
        };
      });
      return {
        ok: true,
        msg: `CETAK CEPAT +${qty} ${metal ? metal.name.toUpperCase() : metalId.toUpperCase()}${
          manaFluxCost > 0 ? ` (-${manaFluxCost} Mana Flux)` : ''
        }`,
      };
    },
    [state.manaStones, state.ores, state.sandboxUnlockAll, state.smith]
  );

  // Deduct Ingots & Multi-Material Support Components at IGNITE / Start Forge
  const deductIngotsForForge = useCallback(
    (
      primaryMetalId: string,
      secondaryMetalId: string | null,
      ingotCost: number,
      extraMaterials: BlueprintComponentReq[] = []
    ): { ok: boolean; reason?: string } => {
      if (state.sandboxUnlockAll) {
        return { ok: true };
      }

      const primaryStock = state.ingots[primaryMetalId] ?? 0;
      if (state.stamina < FORGE_STAMINA_COST) {
        return {
          ok: false,
          reason: `Stamina tidak cukup untuk menempa (butuh ${FORGE_STAMINA_COST} STM, tersisa ${state.stamina}). Istirahat sejenak di Hearth atau klik SLEEP UNTIL DAWN!`,
        };
      }
      if (primaryStock < ingotCost) {
        return {
          ok: false,
          reason: `Stok ${primaryMetalId} kurang! Butuh ${ingotCost} Ingot (tersedia ${primaryStock}). Lakukan Batch Smelt atau Mining dulu!`,
        };
      }

      if (secondaryMetalId) {
        const secCost = secondaryMetalId === primaryMetalId ? ingotCost + 1 : 1;
        const secStock = state.ingots[secondaryMetalId] ?? 0;
        if (secStock < secCost) {
          return {
            ok: false,
            reason: `Stok Alloy sekunder (${secondaryMetalId}) kurang! Butuh minimal 1 Ingot tambahan.`,
          };
        }
      }

      for (const req of extraMaterials) {
        const have = state.components[req.componentId] ?? 0;
        if (have < req.amount) {
          const def = getCraftComponentById(req.componentId);
          return {
            ok: false,
            reason: `Bahan resep ${def.name} kurang (${have}/${req.amount})! Dapatkan dari ${def.sourceHint}.`,
          };
        }
      }

      setState((prev) => {
        const nextIngots = { ...prev.ingots };
        nextIngots[primaryMetalId] = Math.max(0, (nextIngots[primaryMetalId] ?? 0) - ingotCost);
        if (secondaryMetalId) {
          nextIngots[secondaryMetalId] = Math.max(0, (nextIngots[secondaryMetalId] ?? 0) - 1);
        }
        const nextComponents = { ...prev.components };
        for (const req of extraMaterials) {
          nextComponents[req.componentId] = Math.max(
            0,
            (nextComponents[req.componentId] ?? 0) - req.amount
          );
        }
        return {
          ...prev,
          stamina: Math.max(0, prev.stamina - FORGE_STAMINA_COST),
          timeOfDay: getNextTimeSlot(prev.timeOfDay),
          ingots: nextIngots,
          components: nextComponents,
        };
      });

      return { ok: true };
    },
    [state.sandboxUnlockAll, state.stamina, state.ingots, state.components]
  );

  // Register Forged Result -> Armory + XP + Level Up + Scrap Recovery + Pickaxe Upgrade + Codex
  const registerForgedItem = useCallback(
    (
      result: ForgedItemResult,
      primaryMetal: MetalEntry,
      secondaryMetal: MetalEntry | null,
      ingotCost: number
    ): ForgeCompletionSummary => {
      const grade = computeForgedGrade(result);
      const unitCost = getIngotUnitCost(primaryMetal);
      const intrinsicAff = result.intrinsicAffinity ?? 'None';
      const intrinsicPwr = result.intrinsicAffinityPower ?? 0;

      const baseSellPrice = calculateLoRSellPrice({
        ingotCost,
        ingotUnitCost: unitCost,
        affinityStoneValue: 0,
        formId: result.formId,
        grade,
        marketTrend,
        hasAffinity: intrinsicAff !== 'None' || Boolean(result.runewordName),
      });
      const sellPrice = Math.max(
        18,
        Math.round(baseSellPrice * (result.disciplineSellMultiplier ?? 1) * 1.55)
      );

      const armoryItem: ArmoryItem = {
        id: result.id,
        createdAt: result.timestamp,
        result,
        formId: result.formId,
        formName: result.formName,
        primaryMetalId: primaryMetal.id,
        primaryMetalName: primaryMetal.name,
        secondaryMetalId: secondaryMetal?.id ?? null,
        thermalTier: Math.max(primaryMetal.thermalTier, secondaryMetal?.thermalTier ?? 1),
        ingotCost,
        grade,
        affinity: intrinsicAff,
        affinityPower: intrinsicPwr,
        affinityStoneUsed: null,
        sellPrice,
        listedForSale: false,
      };

      const rawForgeXp = calculateForgeXp(
        result,
        primaryMetal,
        secondaryMetal,
        state.smith.level,
        worldEvent,
        ingotCost
      );
      const forgeXp = {
        ...rawForgeXp,
        totalXp: Math.round(rawForgeXp.totalXp * 1.65),
      };
      const lvlRes = applyXpGain(state.smith, state.xpInLevel, forgeXp.totalXp);

      const scrapRecovered =
        result.outcome === 'SHATTERED_SLAG' ? Math.max(1, Math.round(ingotCost * 0.25)) : 0;

      const rule = getBlueprintRule(result.formId);
      const effectiveUnlockTier =
        result.formId === 'mining-drill' && primaryMetal.thermalTier >= 4
          ? 5
          : rule.unlockPickaxeTier;
      const pickaxeUpgradedTo =
        result.outcome !== 'SHATTERED_SLAG' &&
        effectiveUnlockTier &&
        effectiveUnlockTier > state.equippedPickaxeTier
          ? effectiveUnlockTier
          : null;

      const discoveries: string[] = [];
      if (!state.discoveredMetals.includes(primaryMetal.id)) discoveries.push(primaryMetal.name);
      if (secondaryMetal && !state.discoveredMetals.includes(secondaryMetal.id)) {
        discoveries.push(secondaryMetal.name);
      }
      if (secondaryMetal) {
        const alloyKey = createAlloyKey(primaryMetal.id, secondaryMetal.id);
        if (!state.discoveredAlloys.includes(alloyKey)) {
          discoveries.push(`Alloy ${primaryMetal.name} × ${secondaryMetal.name}`);
        }
      }
      if (!state.discoveredOutcomes.includes(result.outcome)) {
        discoveries.push(result.outcome.replace(/_/g, ' '));
      }

      setState((prev) => {
        const nextMetals = [...prev.discoveredMetals];
        if (!nextMetals.includes(primaryMetal.id)) nextMetals.push(primaryMetal.id);
        if (secondaryMetal && !nextMetals.includes(secondaryMetal.id)) {
          nextMetals.push(secondaryMetal.id);
        }

        const nextAlloys = [...prev.discoveredAlloys];
        if (secondaryMetal) {
          const alloyKey = createAlloyKey(primaryMetal.id, secondaryMetal.id);
          if (!nextAlloys.includes(alloyKey)) nextAlloys.push(alloyKey);
        }

        const nextOutcomes = prev.discoveredOutcomes.includes(result.outcome)
          ? prev.discoveredOutcomes
          : [...prev.discoveredOutcomes, result.outcome];

        const rotateEvent = prev.forgesUntilNextEvent <= 1;

        return {
          ...prev,
          ...withSmithXp(prev, lvlRes, forgeXp.totalXp),
          scrap: prev.scrap + scrapRecovered,
          equippedPickaxeTier: pickaxeUpgradedTo ?? prev.equippedPickaxeTier,
          armory: [armoryItem, ...prev.armory].slice(0, 48),
          discoveredMetals: nextMetals,
          discoveredAlloys: nextAlloys,
          discoveredOutcomes: nextOutcomes,
          forgedCount: prev.forgedCount + 1,
          worldEventId: rotateEvent ? getNextWorldEvent(prev.worldEventId).id : prev.worldEventId,
          forgesUntilNextEvent: rotateEvent
            ? FORGES_PER_EVENT_CYCLE
            : prev.forgesUntilNextEvent - 1,
          // Practice at the Anvil generates Sketch Insight (even Failure gives Insight!)
          sketchInsight:
            prev.sketchInsight + (result.outcome === 'SHATTERED_SLAG' ? 15 : 18 + Math.min(12, primaryMetal.thermalTier * 3)),
          freshSketchIds: prev.freshSketchIds.filter((id) => id !== result.formId),
        };
      });

      return {
        armoryItem,
        xpEarned: forgeXp.totalXp,
        xpSummary: forgeXp.summary,
        levelsGained: lvlRes.levelsGained,
        newLevel: lvlRes.nextSmith.level,
        scrapRecovered,
        pickaxeUpgradedTo,
        discoveries,
      };
    },
    [state, marketTrend, worldEvent]
  );

  // Resource-Based Enchantment (consumes Affinity Stone & recalculates sellPrice!)
  const enchantArmoryItem = useCallback(
    (
      itemId: string,
      stoneId: AffinityStoneId,
      primaryMetal: MetalEntry
    ): { ok: boolean; synergy?: AffinitySynergyEval; updatedItem?: ArmoryItem; reason?: string } => {
      const target = state.armory.find((a) => a.id === itemId);
      if (!target) return { ok: false, reason: 'Item tidak ditemukan di Armory.' };
      if (target.grade === 'SLAG') {
        return { ok: false, reason: 'Shattered Slag tidak dapat di-enchant dengan Affinity Stone.' };
      }

      const stone = getAffinityStoneById(stoneId);
      const stock = state.affinityStones[stoneId] ?? 0;
      if (!state.sandboxUnlockAll && stock < 1) {
        return {
          ok: false,
          reason: `Stok ${stone.name} habis (0)! Tambang atau beli di Merchant terlebih dahulu.`,
        };
      }

      const synergy = evaluateAffinitySynergy(stone, primaryMetal);
      const unitCost = getIngotUnitCost(primaryMetal);
      const nextSellPrice = calculateLoRSellPrice({
        ingotCost: target.ingotCost,
        ingotUnitCost: unitCost,
        affinityStoneValue: stone.coinValue,
        formId: target.formId,
        grade: target.grade,
        marketTrend,
        hasAffinity: true,
      });

      const nextDurability =
        synergy.status === 'THERMAL_SHOCK'
          ? Math.max(15, target.result.stats.durability - 12)
          : target.result.stats.durability;

      const updatedResult: ForgedItemResult = {
        ...target.result,
        baseEPI: target.result.baseEPI + synergy.effectivePower,
        stats: {
          ...target.result.stats,
          rawDamageOrDefense:
            target.result.stats.rawDamageOrDefense + Math.round(synergy.effectivePower * 0.6),
          durability: nextDurability,
        },
        traits: [
          ...target.result.traits.filter((t) => !t.startsWith('Infused: ')),
          `Infused: ${stone.name} (+${synergy.effectivePower} ${stone.affinity})`,
        ],
      };

      const updatedItem: ArmoryItem = {
        ...target,
        result: updatedResult,
        affinity: stone.affinity,
        affinityPower: synergy.effectivePower,
        affinityStoneUsed: stoneId,
        sellPrice: nextSellPrice,
      };

      setState((prev) => ({
        ...prev,
        affinityStones: prev.sandboxUnlockAll
          ? prev.affinityStones
          : {
              ...prev.affinityStones,
              [stoneId]: Math.max(0, (prev.affinityStones[stoneId] ?? 0) - 1),
            },
        armory: prev.armory.map((a) => (a.id === itemId ? updatedItem : a)),
      }));

      return { ok: true, synergy, updatedItem };
    },
    [state.armory, state.affinityStones, state.sandboxUnlockAll, marketTrend]
  );

  const renameArmoryItem = useCallback((itemId: string, newName: string) => {
    setState((prev) => ({
      ...prev,
      armory: prev.armory.map((a) =>
        a.id === itemId ? { ...a, result: { ...a.result, name: newName } } : a
      ),
    }));
  }, []);

  const quickSellItem = useCallback(
    (itemId: string): number => {
      const target = state.armory.find((a) => a.id === itemId);
      if (!target) return 0;
      setState((prev) => ({
        ...prev,
        coins: prev.coins + target.sellPrice,
        armory: prev.armory.filter((a) => a.id !== itemId),
      }));
      return target.sellPrice;
    },
    [state.armory]
  );

  const toggleListForSale = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      armory: prev.armory.map((a) =>
        a.id === itemId ? { ...a, listedForSale: !a.listedForSale } : a
      ),
    }));
  }, []);

  const sellAllScrap = useCallback((): number => {
    if (state.scrap <= 0) return 0;
    const earned = state.scrap * 6;
    setState((prev) => ({
      ...prev,
      coins: prev.coins + prev.scrap * 6,
      scrap: 0,
    }));
    return earned;
  }, [state.scrap]);

  const smeltScrapToIron = useCallback((): boolean => {
    if (state.scrap < 4) return false;
    setState((prev) => {
      if (prev.scrap < 4) return prev;
      return {
        ...prev,
        scrap: prev.scrap - 4,
        ingots: { ...prev.ingots, iron: (prev.ingots.iron ?? 0) + 1 },
      };
    });
    return true;
  }, [state.scrap]);

  const buyFromMerchant = useCallback(
    (listing: MerchantListing): boolean => {
      if (state.coins < listing.priceCoins) return false;
      if (!state.sandboxUnlockAll && state.smith.level < listing.requiredLevel) return false;
      if (
        !state.sandboxUnlockAll &&
        listing.dailyStock &&
        (state.merchantDailyPurchases[listing.id] ?? 0) >= listing.dailyStock
      ) {
        return false;
      }
      if (
        listing.kind === 'scroll' &&
        (state.ownedScrollIds.includes(listing.targetId) ||
          state.learnedBlueprintIds.includes(listing.targetId))
      ) {
        return false;
      }

      setState((prev) => {
        if (prev.coins < listing.priceCoins) return prev;
        if (
          !prev.sandboxUnlockAll &&
          listing.dailyStock &&
          (prev.merchantDailyPurchases[listing.id] ?? 0) >= listing.dailyStock
        ) {
          return prev;
        }
        const nextDaily = {
          ...prev.merchantDailyPurchases,
          [listing.id]: (prev.merchantDailyPurchases[listing.id] ?? 0) + 1,
        };
        if (listing.kind === 'ore') {
          return {
            ...prev,
            coins: prev.coins - listing.priceCoins,
            merchantDailyPurchases: nextDaily,
            ores: {
              ...prev.ores,
              [listing.targetId]: (prev.ores[listing.targetId] ?? 0) + listing.amount,
            },
          };
        }
        if (listing.kind === 'ingot') {
          return {
            ...prev,
            coins: prev.coins - listing.priceCoins,
            merchantDailyPurchases: nextDaily,
            ingots: {
              ...prev.ingots,
              [listing.targetId]: (prev.ingots[listing.targetId] ?? 0) + listing.amount,
            },
          };
        }
        if (listing.kind === 'component') {
          const cid = listing.targetId as CraftComponentId;
          return {
            ...prev,
            coins: prev.coins - listing.priceCoins,
            merchantDailyPurchases: nextDaily,
            components: {
              ...prev.components,
              [cid]: (prev.components[cid] ?? 0) + listing.amount,
            },
          };
        }
        if (listing.kind === 'scroll') {
          if (
            prev.ownedScrollIds.includes(listing.targetId) ||
            prev.learnedBlueprintIds.includes(listing.targetId)
          ) {
            return prev;
          }
          return {
            ...prev,
            coins: prev.coins - listing.priceCoins,
            ownedScrollIds: [...prev.ownedScrollIds, listing.targetId],
          };
        }
        const stoneId = listing.targetId as AffinityStoneId;
        return {
          ...prev,
          coins: prev.coins - listing.priceCoins,
          merchantDailyPurchases: nextDaily,
          affinityStones: {
            ...prev.affinityStones,
            [stoneId]: (prev.affinityStones[stoneId] ?? 0) + listing.amount,
          },
        };
      });
      return true;
    },
    [
      state.coins,
      state.learnedBlueprintIds,
      state.merchantDailyPurchases,
      state.ownedScrollIds,
      state.sandboxUnlockAll,
      state.smith.level,
    ]
  );

  // Sprint 3: Tier-3 Faction Barter & Renown Exchange (Mana Stones + Renown + Masterwork Relic Barter)
  const executeFactionBarter = useCallback(
    (dealId: string, sacrificeItemId?: string): { ok: boolean; msg: string } => {
      const deal = FACTION_BARTER_CATALOG.find((d) => d.id === dealId);
      if (!deal) return { ok: false, msg: 'Kontrak barter faksi tidak ditemukan.' };

      const usedToday = state.barterDailyClaims[deal.id] ?? 0;
      if (!state.sandboxUnlockAll) {
        if (usedToday >= deal.dailyLimit) {
          return {
            ok: false,
            msg: `Kuota barter harian ${deal.faction} habis (${usedToday}/${deal.dailyLimit}). Tunggu NEXT DAY!`,
          };
        }
        if (state.renown < deal.minRenown) {
          return {
            ok: false,
            msg: `Otoritas Faksi kurang! Butuh ≥${deal.minRenown} Renown (saat ini ${state.renown}).`,
          };
        }
        if (state.manaStones < deal.manaCost) {
          return {
            ok: false,
            msg: `Mana Stone kurang! Butuh ${deal.manaCost} Mana Stone.`,
          };
        }
      }

      let sacrificedWeaponName: string | null = null;
      if (deal.requiresMasterworkGrade && !state.sandboxUnlockAll) {
        const minTier = deal.requiresMasterworkMinTier ?? 3;
        const candidate = sacrificeItemId
          ? state.armory.find((a) => a.id === sacrificeItemId)
          : state.armory.find(
              (a) =>
                a.thermalTier >= minTier &&
                (deal.requiresMasterworkGrade === 'S'
                  ? a.grade === 'S'
                  : a.grade === 'A' || a.grade === 'S')
            );
        const validGrade =
          candidate &&
          candidate.thermalTier >= minTier &&
          (deal.requiresMasterworkGrade === 'S'
            ? candidate.grade === 'S'
            : candidate.grade === 'A' || candidate.grade === 'S');
        if (!candidate || !validGrade) {
          return {
            ok: false,
            msg: `Barter Singularity 1-of-1 wajib menyerahkan 1 Karya T${minTier}+ Grade ${
              deal.requiresMasterworkGrade === 'S' ? 'S' : 'A/S'
            } dari Armory!`,
          };
        }
        sacrificeItemId = candidate.id;
        sacrificedWeaponName = candidate.result.name;
      }

      setState((prev) => {
        const nextIngots = { ...prev.ingots };
        const nextOres = { ...prev.ores };
        const nextStones = { ...prev.affinityStones };
        const nextDiscovered = [...prev.discoveredMetals];

        for (const r of deal.rewards) {
          if (r.kind === 'ingot') {
            nextIngots[r.targetId] = (nextIngots[r.targetId] ?? 0) + r.amount;
            if (!nextDiscovered.includes(r.targetId)) nextDiscovered.push(r.targetId);
          } else if (r.kind === 'ore') {
            nextOres[r.targetId] = (nextOres[r.targetId] ?? 0) + r.amount;
            if (!nextDiscovered.includes(r.targetId)) nextDiscovered.push(r.targetId);
          } else if (r.kind === 'stone') {
            const sid = r.targetId as AffinityStoneId;
            nextStones[sid] = (nextStones[sid] ?? 0) + r.amount;
          }
        }

        return {
          ...prev,
          manaStones: prev.sandboxUnlockAll
            ? prev.manaStones
            : Math.max(0, prev.manaStones - deal.manaCost),
          ingots: nextIngots,
          ores: nextOres,
          affinityStones: nextStones,
          discoveredMetals: nextDiscovered,
          armory:
            sacrificeItemId && !prev.sandboxUnlockAll
              ? prev.armory.filter((a) => a.id !== sacrificeItemId)
              : prev.armory,
          barterDailyClaims: {
            ...prev.barterDailyClaims,
            [deal.id]: (prev.barterDailyClaims[deal.id] ?? 0) + 1,
          },
        };
      });

      const rewardLabels = deal.rewards.map((r) => r.label).join(' · ');
      return {
        ok: true,
        msg: `✦ BARTER TIER-3 SUKSES (${deal.faction}): ${rewardLabels}${
          sacrificedWeaponName ? ` [Relik dipersembahkan: ${sacrificedWeaponName}]` : ''
        }!`,
      };
    },
    [
      state.armory,
      state.barterDailyClaims,
      state.manaStones,
      state.renown,
      state.sandboxUnlockAll,
    ]
  );

  const upgradeHammer = useCallback(
    (nextTier: number, cost: number): boolean => {
      if (state.coins < cost || state.smith.hammerTier >= nextTier) return false;
      setState((prev) => ({
        ...prev,
        coins: prev.coins - cost,
        smith: { ...prev.smith, hammerTier: nextTier },
      }));
      return true;
    },
    [state.coins, state.smith.hammerTier]
  );

  const trainThermal = useCallback(
    (cost: number): boolean => {
      if (state.coins < cost || state.smith.thermalControl >= 100) return false;
      setState((prev) => ({
        ...prev,
        coins: prev.coins - cost,
        smith: { ...prev.smith, thermalControl: Math.min(100, prev.smith.thermalControl + 3) },
      }));
      return true;
    },
    [state.coins, state.smith.thermalControl]
  );

  // Mining Grounds action: multi-strike randomized Ore Vein breaking (1 Time Slot per shattered vein)
  const mineZone = useCallback(
    (zone: MiningZoneDef): MineLootReport | null => {
      if (!state.sandboxUnlockAll && state.equippedPickaxeTier < zone.requiredPickaxeTier) {
        return null;
      }
      if (!state.sandboxUnlockAll && state.dailyVeinsCleared >= MAX_VEINS_PER_DAY) {
        return null;
      }
      const strikeCost = getStrikeStaminaCost(zone.staminaCost);
      if (!state.sandboxUnlockAll && state.stamina < strikeCost) return null;

      const existingVein = state.zoneVeins[zone.id];
      const maxHits = existingVein?.maxHits ?? rollVeinMaxHits(zone.tier);
      const currentRemaining = existingVein?.remainingHits ?? maxHits;
      const strike = resolveVeinStrike(currentRemaining);

      let oresGained: Array<{ metalId: string; amount: number }> = [];
      let componentsGained: Array<{ componentId: CraftComponentId; name: string; amount: number }> = [];
      let stoneDef: (typeof AFFINITY_STONES)[number] | null = null;
      let xpGained = 0;
      let message = '';

      if (strike.veinBroken) {
        // Full randomized Ore Vein Motherlode on shatter!
        oresGained = zone.oreDrops
          .map((d) => {
            const luckyRoll = Math.random();
            // Secondary rarer metals aren't guaranteed every single vein -> real randomness!
            if (zone.oreDrops.indexOf(d) > 0 && luckyRoll < 0.25) return null;
            const baseAmt = d.min + Math.floor(Math.random() * (d.max - d.min + 1));
            const bonus = luckyRoll > 0.85 ? 2 : 0;
            return {
              metalId: d.metalId,
              amount: Math.max(1, Math.round(baseAmt * 1.15) + bonus),
            };
          })
          .filter((x): x is { metalId: string; amount: number } => Boolean(x));
        if (oresGained.length === 0 && zone.oreDrops[0]) {
          oresGained = [{ metalId: zone.oreDrops[0].metalId, amount: zone.oreDrops[0].min }];
        }
        componentsGained = (zone.componentDrops ?? [])
          .filter(() => Math.random() < 0.65)
          .map((c) => {
            const def = getCraftComponentById(c.componentId);
            return {
              componentId: c.componentId,
              name: def.shortName,
              amount: c.min + Math.floor(Math.random() * (c.max - c.min + 1)),
            };
          });
        if (Math.random() < zone.rareStoneDrop.chance) {
          stoneDef = AFFINITY_STONES.find((s) => s.id === zone.rareStoneDrop.stoneId) ?? null;
        }
        xpGained = zone.xpReward;
        message = `💎 Urat batu pecah! ${oresGained.map((o) => `+${o.amount} ${o.metalId}`).join(', ')} (Waktu +1 Slot)`;
      } else if (strike.looseChip || (strike.outcome === 'crit' && Math.random() < 0.55)) {
        // Small surprise loose ore chip mid-vein
        const pickDrop = zone.oreDrops[Math.floor(Math.random() * Math.min(2, zone.oreDrops.length))];
        const chipAmt = Math.random() < 0.35 ? 2 : 1;
        oresGained = [{ metalId: pickDrop.metalId, amount: chipAmt }];
        xpGained = Math.max(2, Math.round(zone.xpReward * 0.15));
        message =
          strike.outcome === 'crit'
            ? `✦ Hantaman telak (-2 retak)! Serpihan jatuh: +${chipAmt} ${pickDrop.metalId} (${strike.nextRemaining}/${maxHits} lagi)`
            : `⛏ Celah batu melepas +${chipAmt} ${pickDrop.metalId}! (${strike.nextRemaining}/${maxHits} ketukan lagi)`;
      } else {
        xpGained = Math.max(1, Math.round(zone.xpReward * 0.08));
        message =
          strike.outcome === 'crit'
            ? `✦ Hantaman telak (-2 retak)! Urat logam mulai terlihat (${strike.nextRemaining}/${maxHits} lagi)`
            : `⛏ Batu retak... belum ada bijih terlepas (${strike.nextRemaining}/${maxHits} ketukan lagi)`;
      }

      const nextFreshVeinHits = strike.veinBroken ? rollVeinMaxHits(zone.tier) : maxHits;
      const lvlRes = applyXpGain(state.smith, state.xpInLevel, xpGained);

      setState((prev) => {
        const nextOres = { ...prev.ores };
        for (const g of oresGained) {
          nextOres[g.metalId] = (nextOres[g.metalId] ?? 0) + g.amount;
        }
        const nextComponents = { ...prev.components };
        for (const cg of componentsGained) {
          nextComponents[cg.componentId] = (nextComponents[cg.componentId] ?? 0) + cg.amount;
        }
        const nextStones = { ...prev.affinityStones };
        if (stoneDef) {
          nextStones[stoneDef.id] = (nextStones[stoneDef.id] ?? 0) + 1;
        }
        const nextZoneVeins: Record<string, ZoneVeinState> = {
          ...prev.zoneVeins,
          [zone.id]: strike.veinBroken
            ? { remainingHits: nextFreshVeinHits, maxHits: nextFreshVeinHits }
            : { remainingHits: strike.nextRemaining, maxHits },
        };
        return {
          ...prev,
          stamina: prev.sandboxUnlockAll ? prev.stamina : Math.max(0, prev.stamina - strikeCost),
          ...withSmithXp(prev, lvlRes, xpGained),
          timeOfDay: strike.veinBroken ? getNextTimeSlot(prev.timeOfDay) : prev.timeOfDay,
          dailyVeinsCleared: strike.veinBroken
            ? prev.dailyVeinsCleared + 1
            : prev.dailyVeinsCleared,
          zoneVeins: nextZoneVeins,
          storyMineOrSmeltCount: strike.veinBroken
            ? prev.storyMineOrSmeltCount + 1
            : prev.storyMineOrSmeltCount,
          ores: nextOres,
          components: nextComponents,
          affinityStones: nextStones,
        };
      });

      return {
        zoneName: zone.name,
        staminaSpent: strikeCost,
        oresGained,
        componentsGained,
        stoneGained: stoneDef ? { stoneId: stoneDef.id, name: stoneDef.name } : null,
        xpGained,
        levelsGained: lvlRes.levelsGained,
        veinBroken: strike.veinBroken,
        strikeOutcome: strike.outcome,
        hitsRemaining: strike.nextRemaining,
        maxHits,
        message,
      };
    },
    [
      state.sandboxUnlockAll,
      state.equippedPickaxeTier,
      state.dailyVeinsCleared,
      state.stamina,
      state.zoneVeins,
      state.smith,
      state.xpInLevel,
    ]
  );

  // Deliver matching Armory item to Quest Board
  const deliverQuest = useCallback(
    (
      questId: string,
      itemId: string
    ): { ok: boolean; coins: number; xp: number; bonusLabel?: string; battleLines?: string[] } => {
      const quest = QUEST_POOL.find((q) => q.id === questId);
      const item = state.armory.find((a) => a.id === itemId);
      if (!quest || !item || !doesArmoryItemMatchQuest(item, quest)) {
        return { ok: false, coins: 0, xp: 0 };
      }

      const battleLines = generateContractBattleFeedback(item, quest);
      const lvlRes = applyXpGain(state.smith, state.xpInLevel, quest.rewardXp);

      setState((prev) => {
        const nextOres = { ...prev.ores };
        const nextStones = { ...prev.affinityStones };
        let nextManaStones = prev.manaStones;

        if (quest.rewardBonus) {
          if (quest.rewardBonus.kind === 'ore' && quest.rewardBonus.targetId) {
            nextOres[quest.rewardBonus.targetId] =
              (nextOres[quest.rewardBonus.targetId] ?? 0) + quest.rewardBonus.amount;
          } else if (quest.rewardBonus.kind === 'stone' && quest.rewardBonus.targetId) {
            const sid = quest.rewardBonus.targetId as AffinityStoneId;
            nextStones[sid] = (nextStones[sid] ?? 0) + quest.rewardBonus.amount;
          } else if (quest.rewardBonus.kind === 'manaStones') {
            nextManaStones += quest.rewardBonus.amount;
          }
        }

        // Rotate a fresh eligible quest into the slot
        const remainingIds = prev.activeQuestIds.filter((id) => id !== questId);
        const candidates = QUEST_POOL.filter(
          (q) => !remainingIds.includes(q.id) && q.minLevel <= Math.max(1, lvlRes.nextSmith.level + 4)
        );
        const replacement =
          candidates.find((c) => c.id !== questId) ??
          QUEST_POOL.find((c) => !remainingIds.includes(c.id)) ??
          quest;

        return {
          ...prev,
          coins: prev.coins + quest.rewardCoins,
          manaStones: nextManaStones,
          renown: prev.renown + 15,
          ...withSmithXp(prev, lvlRes, quest.rewardXp),
          ores: nextOres,
          affinityStones: nextStones,
          armory: prev.armory.filter((a) => a.id !== itemId),
          activeQuestIds: [...remainingIds, replacement.id],
          completedQuestCount: prev.completedQuestCount + 1,
        };
      });

      return {
        ok: true,
        coins: quest.rewardCoins,
        xp: quest.rewardXp,
        bonusLabel: quest.rewardBonus?.label,
        battleLines,
      };
    },
    [state.armory, state.smith, state.xpInLevel]
  );

  // Sprint 2: Weapon Proving Grounds (Weapon returns to Armory with Battle-Tested XP & Rare Ore Loot!)
  const runProvingExpedition = useCallback(
    (
      expeditionId: string,
      itemId: string
    ): {
      ok: boolean;
      reason?: string;
      outcome?: ExpeditionOutcomeKind;
      tacticalScore?: number;
      logEntry?: ExpeditionLogEntry;
      levelsGained?: number;
    } => {
      const exp = PROVING_EXPEDITIONS.find((e) => e.id === expeditionId);
      if (!exp) return { ok: false, reason: 'Ekspedisi tidak ditemukan.' };
      if (!state.sandboxUnlockAll && state.smith.level < exp.minLevel) {
        return {
          ok: false,
          reason: `Butuh minimal Level ${exp.minLevel} untuk mengirim utusan ke ${exp.title}.`,
        };
      }
      if (!state.sandboxUnlockAll && state.stamina < exp.staminaCost) {
        return {
          ok: false,
          reason: `Stamina kurang (butuh ${exp.staminaCost} STM)! Istirahat di HOME atau klik NEXT DAY.`,
        };
      }
      const item = state.armory.find((a) => a.id === itemId);
      if (!item || item.grade === 'SLAG') {
        return { ok: false, reason: 'Pilih senjata atau gear non-Slag dari Armory.' };
      }

      const evalRes = evaluateProvingExpedition(item, exp);
      const isHeroic = evalRes.outcome === 'HEROIC_TRIUMPH';
      const isVictory = evalRes.outcome === 'TACTICAL_VICTORY' || isHeroic;

      const coinsWon = isHeroic
        ? Math.round(exp.rewardCoins * 1.25)
        : isVictory
        ? exp.rewardCoins
        : Math.round(exp.rewardCoins * 0.35);
      const smithXpWon = isHeroic
        ? Math.round(exp.rewardSmithXp * 1.2)
        : isVictory
        ? exp.rewardSmithXp
        : Math.round(exp.rewardSmithXp * 0.45);
      const battleXpWon = isHeroic
        ? Math.round(exp.rewardBattleXp * 1.25)
        : isVictory
        ? exp.rewardBattleXp
        : Math.round(exp.rewardBattleXp * 0.4);
      const manaWon = isVictory ? exp.rewardManaStones ?? 0 : 0;
      const renownDelta = isHeroic
        ? Math.round(exp.rewardRenown * 1.25)
        : isVictory
        ? exp.rewardRenown
        : -4;
      const insightFallback = isVictory ? 4 : 12;

      const oresAwarded = isHeroic
        ? exp.rewardOres
        : isVictory
        ? exp.rewardOres.slice(0, 1)
        : [];
      const stoneAwarded = isHeroic && exp.rewardStone ? exp.rewardStone : null;
      const monsterPartAwarded: { id: CraftComponentId; amount: number; label: string } | null =
        isVictory
          ? exp.order <= 1
            ? { id: 'boar_leather', amount: isHeroic ? 2 : 1, label: `+${isHeroic ? 2 : 1} Boar Leather` }
            : exp.order <= 4
            ? { id: 'wyvern_sinew', amount: isHeroic ? 2 : 1, label: `+${isHeroic ? 2 : 1} Wyvern Sinew` }
            : { id: 'dragonbone', amount: isHeroic ? 2 : 1, label: `+${isHeroic ? 2 : 1} Dragonbone` }
          : null;

      const rewardParts: string[] = [
        `+${coinsWon}c`,
        `+${smithXpWon} XP`,
        `+${battleXpWon} Battle-XP`,
      ];
      if (manaWon > 0) rewardParts.push(`+${manaWon} Mana`);
      for (const o of oresAwarded) rewardParts.push(o.label);
      if (monsterPartAwarded) rewardParts.push(monsterPartAwarded.label);
      if (stoneAwarded) rewardParts.push(stoneAwarded.label);
      if (!isVictory) rewardParts.push('+12 Sketch Insight');
      const rewardsSummary = rewardParts.join(' · ');

      const nowIso = new Date().toISOString();
      const logEntry: ExpeditionLogEntry = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowIso,
        day: state.day,
        expeditionId: exp.id,
        expeditionTitle: exp.title,
        weaponId: item.id,
        weaponName: item.result.name,
        outcome: evalRes.outcome,
        tacticalScore: evalRes.tacticalScore,
        lines: evalRes.chronicleLines,
        rewardsSummary,
      };

      const lvlRes = applyXpGain(state.smith, state.xpInLevel, smithXpWon);

      setState((prev) => {
        const nextOres = { ...prev.ores };
        for (const o of oresAwarded) {
          nextOres[o.metalId] = (nextOres[o.metalId] ?? 0) + o.amount;
        }
        const nextStones = { ...prev.affinityStones };
        if (stoneAwarded) {
          nextStones[stoneAwarded.stoneId] = (nextStones[stoneAwarded.stoneId] ?? 0) + 1;
        }
        const nextComponents = { ...prev.components };
        if (monsterPartAwarded) {
          nextComponents[monsterPartAwarded.id] =
            (nextComponents[monsterPartAwarded.id] ?? 0) + monsterPartAwarded.amount;
        }

        const nextArmory = prev.armory.map((a) => {
          if (a.id !== itemId) return a;
          const prevWins = a.expeditionWins ?? 0;
          const nextWins = isVictory ? prevWins + 1 : prevWins;
          const vetPriceBoost = isVictory && prevWins < 3 ? 1.06 : 1.0;
          const fatigueGain = isHeroic ? 4 : isVictory ? 12 : 25;
          const nextFatigue = Math.min(100, (a.temperFatigue ?? 0) + fatigueGain);
          return {
            ...a,
            battleTestedXp: (a.battleTestedXp ?? 0) + battleXpWon,
            expeditionWins: nextWins,
            sellPrice: Math.round(a.sellPrice * vetPriceBoost),
            temperFatigue: nextFatigue,
            isStressed: !isVictory ? true : a.isStressed || nextFatigue >= 85,
            lastBattleReport: {
              expeditionId: exp.id,
              title: exp.title,
              outcome: evalRes.outcome,
              score: evalRes.tacticalScore,
              lines: evalRes.chronicleLines,
              rewardsSummary,
              timestamp: nowIso,
            },
          };
        });

        return {
          ...prev,
          stamina: prev.sandboxUnlockAll
            ? prev.stamina
            : Math.max(0, prev.stamina - exp.staminaCost),
          timeOfDay: getNextTimeSlot(prev.timeOfDay),
          coins: prev.coins + coinsWon,
          manaStones: prev.manaStones + manaWon,
          renown: Math.max(0, prev.renown + renownDelta),
          sketchInsight: prev.sketchInsight + insightFallback,
          ...withSmithXp(prev, lvlRes, smithXpWon),
          ores: nextOres,
          components: nextComponents,
          affinityStones: nextStones,
          armory: nextArmory,
          totalBattleTestedXp: prev.totalBattleTestedXp + battleXpWon,
          recentExpeditionLogs: [logEntry, ...prev.recentExpeditionLogs].slice(0, 12),
        };
      });

      return {
        ok: true,
        outcome: evalRes.outcome,
        tacticalScore: evalRes.tacticalScore,
        logEntry,
        levelsGained: lvlRes.levelsGained,
      };
    },
    [state.armory, state.day, state.sandboxUnlockAll, state.smith, state.stamina, state.xpInLevel]
  );

  // Advance Day: Refill Stamina, Collect Display Sales (+15%), Deduct Workshop Upkeep, Restock Merchant & Barter
  const advanceDay = useCallback((): DayAdvanceReport => {
    const listedItems = state.armory.filter((a) => a.listedForSale);
    const soldCoinsEarned = listedItems.reduce(
      (sum, item) => sum + Math.round(item.sellPrice * 1.15),
      0
    );
    const upkeepDue = computeDailyWorkshopUpkeep(
      state.smith.level,
      state.day,
      state.sandboxUnlockAll
    );
    const grossCoins = state.coins + soldCoinsEarned;
    const upkeepPaid = Math.min(grossCoins, upkeepDue);
    const rationedCharcoal = upkeepDue > 0 && grossCoins < upkeepDue;
    const nextTrendIndex = (state.marketTrendIndex + 1) % MARKET_TRENDS.length;
    const nextTrend = MARKET_TRENDS[nextTrendIndex];
    const newDay = state.day + 1;

    setState((prev) => {
      const prevGross = prev.coins + soldCoinsEarned;
      const paid = Math.min(prevGross, upkeepDue);
      const isRationed = upkeepDue > 0 && prevGross < upkeepDue;
      return {
        ...prev,
        day: newDay,
        timeOfDay: 'morning',
        dailyVeinsCleared: 0,
        zoneVeins: {},
        hearthRestUsedToday: false,
        aleUsedToday: false,
        stewUsedToday: false,
        maxStamina: computeMaxStamina(prev.smith.level),
        stamina: isRationed
          ? Math.round(computeMaxStamina(prev.smith.level) * 0.75)
          : computeMaxStamina(prev.smith.level),
        steadyHandBuff: false,
        mintSuspicion: Math.max(0, prev.mintSuspicion - 20),
        coins: Math.max(0, prevGross - paid),
        armory: prev.armory.filter((a) => !a.listedForSale),
        marketTrendIndex: nextTrendIndex,
        worldEventId: newDay % 3 === 0 ? getNextWorldEvent(prev.worldEventId).id : prev.worldEventId,
        merchantDailyPurchases: {},
        barterDailyClaims: {},
        blackMarketDailyClaims: {},
        eventCaravanDailyClaims: {},
      };
    });

    const report: DayAdvanceReport = {
      newDay,
      soldItemsCount: listedItems.length,
      soldCoinsEarned,
      upkeepPaid,
      rationedCharcoal,
      newTrendName: nextTrend.name,
    };
    setLastDayReport(report);
    return report;
  }, [state.armory, state.coins, state.day, state.marketTrendIndex, state.sandboxUnlockAll, state.smith.level]);

  const hearthRest = useCallback((): { ok: boolean; msg: string } => {
    if (!state.sandboxUnlockAll && state.hearthRestUsedToday) {
      return {
        ok: false,
        msg: 'Kamu sudah beristirahat sejenak di Perapian hari ini. Lanjutkan cerita atau klik SLEEP UNTIL DAWN untuk hari baru!',
      };
    }
    const gain = 35;
    setState((prev) => ({
      ...prev,
      stamina: Math.min(prev.maxStamina, prev.stamina + gain),
      timeOfDay: getNextTimeSlot(prev.timeOfDay),
      hearthRestUsedToday: true,
    }));
    return {
      ok: true,
      msg: `🔥 Rehat hangat di sisi Perapian: +${gain} Stamina & waktu beranjak maju.`,
    };
  }, [state.hearthRestUsedToday, state.sandboxUnlockAll]);

  const recoverStamina = useCallback((amount: number) => {
    setState((prev) => {
      if (prev.stamina >= prev.maxStamina) return prev;
      return {
        ...prev,
        stamina: Math.min(prev.maxStamina, prev.stamina + amount),
      };
    });
  }, []);

  const drinkSpicedAle = useCallback((): { ok: boolean; msg: string } => {
    const cost = 15;
    if (!state.sandboxUnlockAll && state.aleUsedToday) {
      return { ok: false, msg: 'Spiced Ale sudah dinikmati hari ini (maks 1×/hari). Tunggu fajar esok!' };
    }
    if (!state.sandboxUnlockAll && state.coins < cost) {
      return { ok: false, msg: `Koin kurang! Butuh ${cost} Coin untuk Spiced Ale.` };
    }
    setState((prev) => ({
      ...prev,
      coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - cost),
      stamina: Math.min(prev.maxStamina, prev.stamina + 20),
      steadyHandBuff: true,
      aleUsedToday: true,
    }));
    return {
      ok: true,
      msg: '🍺 Buff Steady Hand AKTIF (+6% Anvil Sweet Spot & +20 Stamina)!',
    };
  }, [state.aleUsedToday, state.coins, state.sandboxUnlockAll]);

  const eatHearthStew = useCallback((): { ok: boolean; msg: string } => {
    const cost = 25;
    if (!state.sandboxUnlockAll && state.stewUsedToday) {
      return { ok: false, msg: 'Sup Perapian sudah dinikmati hari ini (maks 1×/hari). Istirahat hingga fajar untuk porsi baru!' };
    }
    if (!state.sandboxUnlockAll && state.coins < cost) {
      return { ok: false, msg: `Koin kurang! Butuh ${cost} Coin untuk sup hangat perapian.` };
    }
    setState((prev) => ({
      ...prev,
      coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - cost),
      stamina: Math.min(prev.maxStamina, prev.stamina + 40),
      sketchInsight: prev.sketchInsight + 12,
      stewUsedToday: true,
    }));
    return {
      ok: true,
      msg: '🍲 Sup Hangat Perapian dinikmati: +40 Stamina & +12 Sketch Insight!',
    };
  }, [state.coins, state.sandboxUnlockAll, state.stewUsedToday]);

  const setAutoMine = useCallback((enabled: boolean, zoneId?: string) => {
    setState((prev) => ({
      ...prev,
      autoMineEnabled: enabled,
      autoMineZoneId: zoneId ?? prev.autoMineZoneId,
    }));
  }, []);

  const enqueueSmelt = useCallback(
    (
      metalId: string,
      ingotsToMake: number,
      metal?: MetalEntry
    ): { ok: boolean; msg?: string } => {
      const qty = Math.max(1, Math.floor(ingotsToMake));
      const oreNeeded = qty * 2;
      const curOre = state.ores[metalId] ?? 0;
      if (curOre < oreNeeded) {
        return { ok: false, msg: `Ore tidak cukup (butuh ${oreNeeded} Ore).` };
      }
      let secPerIngot = 3.2;
      let manaFluxCost = 0;
      if (metal) {
        const check = canSmithSmeltMetal(metal, state.smith, state.manaStones, state.sandboxUnlockAll);
        if (!check.ok) {
          return { ok: false, msg: check.reason };
        }
        secPerIngot = check.rule.secPerIngot;
        manaFluxCost = state.sandboxUnlockAll ? 0 : check.rule.manaFluxCost;
      }

      setState((prev) => {
        const prevOre = prev.ores[metalId] ?? 0;
        if (prevOre < oreNeeded) return prev;
        if (manaFluxCost > 0 && prev.manaStones < manaFluxCost) return prev;
        const job: SmeltJob = {
          id: `smelt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          metalId,
          remainingCount: qty,
          totalCount: qty,
          progressSec: 0,
          secPerIngot,
        };
        return {
          ...prev,
          manaStones: Math.max(0, prev.manaStones - manaFluxCost),
          ores: { ...prev.ores, [metalId]: prevOre - oreNeeded },
          smeltQueue: [...prev.smeltQueue, job],
        };
      });
      return {
        ok: true,
        msg: `QUEUED +${qty} ${metal ? metal.name.toUpperCase() : metalId.toUpperCase()} (${secPerIngot.toFixed(1)}s/ingot)`,
      };
    },
    [state.manaStones, state.ores, state.sandboxUnlockAll, state.smith]
  );

  // Overhaul V2 Gelombang 4: Black Market Contraband Ingots (Bypass Smelt Gate, Adds Heat)
  const buyFromBlackMarket = useCallback(
    (offerId: string): { ok: boolean; inspected?: boolean; msg: string } => {
      const offer = BLACK_MARKET_OFFERS.find((o) => o.id === offerId);
      if (!offer) return { ok: false, msg: 'Penawaran Pasar Gelap tidak ditemukan.' };
      const claimedToday = state.blackMarketDailyClaims[offer.id] ?? 0;
      if (!state.sandboxUnlockAll && claimedToday >= offer.dailyLimit) {
        return {
          ok: false,
          msg: `Stok harian ${offer.title} habis (${offer.dailyLimit}/${offer.dailyLimit}). Tunggu NEXT DAY!`,
        };
      }
      if (!state.sandboxUnlockAll && state.coins < offer.coinCost) {
        return { ok: false, msg: `Koin kurang! Butuh ${offer.coinCost} Coin.` };
      }
      if (!state.sandboxUnlockAll && state.manaStones < offer.manaCost) {
        return { ok: false, msg: `Mana Stone kurang! Butuh ${offer.manaCost} Mana.` };
      }

      const rawSuspicion = state.mintSuspicion + offer.heatGain;
      const inspected = !state.sandboxUnlockAll && rawSuspicion >= 100;

      setState((prev) => {
        const nextCoins = Math.max(
          0,
          prev.coins -
            (prev.sandboxUnlockAll ? 0 : offer.coinCost) -
            (inspected ? MINT_INSPECTION_FINE : 0)
        );
        const nextMana = Math.max(
          0,
          prev.manaStones - (prev.sandboxUnlockAll ? 0 : offer.manaCost)
        );
        const nextIngots = { ...prev.ingots };
        const nextDiscovered = [...prev.discoveredMetals];
        for (const item of offer.ingotsGranted) {
          nextIngots[item.metalId] = (nextIngots[item.metalId] ?? 0) + item.amount;
          if (!nextDiscovered.includes(item.metalId)) {
            nextDiscovered.push(item.metalId);
          }
        }
        return {
          ...prev,
          coins: nextCoins,
          manaStones: nextMana,
          renown: inspected
            ? Math.max(0, prev.renown - MINT_INSPECTION_RENOWN_PENALTY)
            : prev.renown,
          ingots: nextIngots,
          discoveredMetals: nextDiscovered,
          mintSuspicion: inspected ? 35 : Math.min(100, rawSuspicion),
          blackMarketDailyClaims: {
            ...prev.blackMarketDailyClaims,
            [offer.id]: (prev.blackMarketDailyClaims[offer.id] ?? 0) + 1,
          },
        };
      });

      const grantLabel = offer.ingotsGranted.map((g) => g.label).join(' · ');
      if (inspected) {
        return {
          ok: true,
          inspected: true,
          msg: `⚠ PENGGEREBEKAN PASAR GELAP! Denda -${MINT_INSPECTION_FINE}c & -${MINT_INSPECTION_RENOWN_PENALTY} Renown, namun ${grantLabel} berhasil diselundupkan!`,
        };
      }
      return {
        ok: true,
        inspected: false,
        msg: `🕶 PASAR GELAP: ${grantLabel} diterima! Heat +${offer.heatGain}%.`,
      };
    },
    [
      state.blackMarketDailyClaims,
      state.coins,
      state.manaStones,
      state.mintSuspicion,
      state.sandboxUnlockAll,
    ]
  );

  // Overhaul V2 Gelombang 4: World Event Caravan (0% Heat · Ingot Auction & Master Smelter Hire)
  const claimEventCaravanDeal = useCallback(
    (dealId: string, targetMetalId?: string): { ok: boolean; msg: string; metalId?: string } => {
      const deals = WORLD_EVENT_CARAVAN_DEALS[state.worldEventId] ?? [];
      const deal = deals.find((d) => d.id === dealId);
      if (!deal) return { ok: false, msg: 'Penawaran Karavan Event tidak aktif saat ini.' };

      const claimedToday = state.eventCaravanDailyClaims[deal.id] ?? 0;
      if (!state.sandboxUnlockAll && claimedToday >= deal.dailyLimit) {
        return {
          ok: false,
          msg: `Kuota harian ${deal.title} tercapai (${deal.dailyLimit}/${deal.dailyLimit}). Tunggu NEXT DAY!`,
        };
      }
      if (!state.sandboxUnlockAll && state.coins < deal.coinCost) {
        return { ok: false, msg: `Koin kurang! Butuh ${deal.coinCost} Coin.` };
      }
      if (!state.sandboxUnlockAll && state.manaStones < deal.manaCost) {
        return { ok: false, msg: `Mana Stone kurang! Butuh ${deal.manaCost} Mana.` };
      }

      if (deal.kind === 'master_smelt_service') {
        const oreCost = deal.serviceOreCost ?? 4;
        const ingotYield = deal.serviceIngotYield ?? 2;
        if (!targetMetalId) {
          return { ok: false, msg: 'Pilih bijih T2+ di tasmu yang ingin dilebur oleh Master Keliling!' };
        }
        const curOre = state.ores[targetMetalId] ?? 0;
        if (!state.sandboxUnlockAll && curOre < oreCost) {
          return {
            ok: false,
            msg: `Stok Ore ${targetMetalId} kurang! Butuh ${oreCost} Ore (tersedia ${curOre}).`,
          };
        }

        setState((prev) => ({
          ...prev,
          coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - deal.coinCost),
          manaStones: prev.sandboxUnlockAll
            ? prev.manaStones
            : Math.max(0, prev.manaStones - deal.manaCost),
          ores: {
            ...prev.ores,
            [targetMetalId]: prev.sandboxUnlockAll
              ? prev.ores[targetMetalId] ?? 0
              : Math.max(0, (prev.ores[targetMetalId] ?? 0) - oreCost),
          },
          ingots: {
            ...prev.ingots,
            [targetMetalId]: (prev.ingots[targetMetalId] ?? 0) + ingotYield,
          },
          discoveredMetals: prev.discoveredMetals.includes(targetMetalId)
            ? prev.discoveredMetals
            : [...prev.discoveredMetals, targetMetalId],
          eventCaravanDailyClaims: {
            ...prev.eventCaravanDailyClaims,
            [deal.id]: (prev.eventCaravanDailyClaims[deal.id] ?? 0) + 1,
          },
        }));

        return {
          ok: true,
          metalId: targetMetalId,
          msg: `✦ MASTER SMELTER EVENT: ${oreCost} Ore ${targetMetalId.toUpperCase()} dimurnikan → +${ingotYield} Ingot (0% Heat)!`,
        };
      }

      // Ingot pack auction
      const grants = deal.ingotsGranted ?? [];
      setState((prev) => {
        const nextIngots = { ...prev.ingots };
        const nextDiscovered = [...prev.discoveredMetals];
        for (const item of grants) {
          nextIngots[item.metalId] = (nextIngots[item.metalId] ?? 0) + item.amount;
          if (!nextDiscovered.includes(item.metalId)) {
            nextDiscovered.push(item.metalId);
          }
        }
        return {
          ...prev,
          coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - deal.coinCost),
          manaStones: prev.sandboxUnlockAll
            ? prev.manaStones
            : Math.max(0, prev.manaStones - deal.manaCost),
          ingots: nextIngots,
          discoveredMetals: nextDiscovered,
          eventCaravanDailyClaims: {
            ...prev.eventCaravanDailyClaims,
            [deal.id]: (prev.eventCaravanDailyClaims[deal.id] ?? 0) + 1,
          },
        };
      });

      return {
        ok: true,
        metalId: deal.primaryMetalId,
        msg: `✦ KARAVAN EVENT: ${grants.map((g) => g.label).join(' · ')} diterima (0% Heat)!`,
      };
    },
    [
      state.coins,
      state.eventCaravanDailyClaims,
      state.manaStones,
      state.ores,
      state.sandboxUnlockAll,
      state.worldEventId,
    ]
  );

  const tickSmeltQueue = useCallback((dtSec: number) => {
    setState((prev) => {
      if (prev.smeltQueue.length === 0) return prev;
      const queue = prev.smeltQueue.map((j) => ({ ...j }));
      const head = queue[0];
      head.progressSec += dtSec;

      if (head.progressSec < head.secPerIngot) {
        return { ...prev, smeltQueue: queue };
      }

      // Produce 1 ingot!
      const nextIngots = {
        ...prev.ingots,
        [head.metalId]: (prev.ingots[head.metalId] ?? 0) + 1,
      };
      head.progressSec -= head.secPerIngot;
      head.remainingCount -= 1;

      if (head.remainingCount <= 0) {
        queue.shift();
      }
      return {
        ...prev,
        ingots: nextIngots,
        smeltQueue: queue,
      };
    });
  }, []);

  const processRandomShopCustomer = useCallback((): {
    itemName: string;
    coinsEarned: number;
  } | null => {
    const listed = state.armory.filter((a) => a.listedForSale);
    if (listed.length === 0) return null;
    const chosen = listed[Math.floor(Math.random() * listed.length)];
    const earned = Math.round(chosen.sellPrice * 1.15);

    setState((prev) => {
      if (!prev.armory.some((a) => a.id === chosen.id && a.listedForSale)) return prev;
      return {
        ...prev,
        coins: prev.coins + earned,
        armory: prev.armory.filter((a) => a.id !== chosen.id),
      };
    });

    return { itemName: chosen.result.name, coinsEarned: earned };
  }, [state.armory]);

  // ==========================================================================
  // PHASE 3A: COIN SMELTING (MINT DEFACEMENT RISK)
  // ==========================================================================
  const smeltCoin = useCallback(
    (recipeId: string): { ok: boolean; inspected?: boolean; msg: string } => {
      const recipe = COIN_SMELT_RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return { ok: false, msg: 'Resep Coin Smelting tidak ditemukan.' };
      if (!state.sandboxUnlockAll && state.coins < recipe.coinCost) {
        return {
          ok: false,
          msg: `Koin kurang! Butuh ${recipe.coinCost} Coin untuk melebur ${recipe.coinDenomination}.`,
        };
      }

      const rawSuspicion = state.mintSuspicion + recipe.suspicionGain;
      const inspected = !state.sandboxUnlockAll && rawSuspicion >= 100;

      setState((prev) => {
        const nextCoins = Math.max(
          0,
          prev.coins -
            (prev.sandboxUnlockAll ? 0 : recipe.coinCost) -
            (inspected ? MINT_INSPECTION_FINE : 0)
        );
        const nextIngots = { ...prev.ingots };
        const nextStones = { ...prev.affinityStones };
        let nextMana = prev.manaStones;

        if (recipe.outputKind === 'ingot' && recipe.outputMetalId) {
          nextIngots[recipe.outputMetalId] = (nextIngots[recipe.outputMetalId] ?? 0) + 1;
        } else {
          if (recipe.stoneBonusId) {
            nextStones[recipe.stoneBonusId] = (nextStones[recipe.stoneBonusId] ?? 0) + 1;
          }
          if (recipe.manaStoneBonus) {
            nextMana += recipe.manaStoneBonus;
          }
        }

        return {
          ...prev,
          coins: nextCoins,
          manaStones: nextMana,
          renown: inspected
            ? Math.max(0, prev.renown - MINT_INSPECTION_RENOWN_PENALTY)
            : prev.renown,
          ingots: nextIngots,
          affinityStones: nextStones,
          scrap: prev.scrap + recipe.scrapImpurity,
          mintSuspicion: inspected ? 35 : Math.min(100, rawSuspicion),
        };
      });

      if (inspected) {
        return {
          ok: true,
          inspected: true,
          msg: `⚠ MINT DEFACEMENT! Inspektur Perbendaharaan mendenda -${MINT_INSPECTION_FINE} Coin & -${MINT_INSPECTION_RENOWN_PENALTY} Renown, namun ${recipe.outputLabel} berhasil diselamatkan!`,
        };
      }
      return {
        ok: true,
        inspected: false,
        msg: `🪙 COIN SMELTED: +${recipe.outputLabel} (${recipe.purityPct}% purity${
          recipe.scrapImpurity > 0 ? `, +${recipe.scrapImpurity} Scrap` : ''
        }). Heat +${recipe.suspicionGain}%.`,
      };
    },
    [state.coins, state.mintSuspicion, state.sandboxUnlockAll]
  );

  const bribeTreasuryInspector = useCallback((): { ok: boolean; msg: string } => {
    if (state.mintSuspicion <= 0) {
      return { ok: false, msg: 'Kecurigaan Perbendaharaan sudah 0%.' };
    }
    if (!state.sandboxUnlockAll && state.coins < MINT_BRIBE_COST) {
      return { ok: false, msg: `Butuh ${MINT_BRIBE_COST} Coin untuk menyelesaikan administrasi Mint.` };
    }
    setState((prev) => ({
      ...prev,
      coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - MINT_BRIBE_COST),
      mintSuspicion: 0,
    }));
    return { ok: true, msg: '📜 Catatan Perbendaharaan dibersihkan! Mint Heat kembali ke 0%.' };
  }, [state.coins, state.mintSuspicion, state.sandboxUnlockAll]);

  // ==========================================================================
  // PHASE 3B: BREAKTHROUGH TRIALS (7 LEGENDARY NPCs)
  // ==========================================================================
  const completeBreakthroughTrial = useCallback(
    (trialId: string, itemId: string): { ok: boolean; msg: string; levelsGained?: number } => {
      const trial = BREAKTHROUGH_TRIALS.find((t) => t.id === trialId);
      if (!trial) return { ok: false, msg: 'Ujian tidak ditemukan.' };
      if (state.completedTrialIds.includes(trialId)) {
        return { ok: false, msg: 'Breakthrough Trial ini sudah diselesaikan!' };
      }
      if (!state.sandboxUnlockAll && state.smith.level < trial.minLevel) {
        return { ok: false, msg: `Butuh minimal Level ${trial.minLevel} untuk mengikuti ujian ini.` };
      }
      const item = state.armory.find((a) => a.id === itemId);
      if (!item || !doesArmoryItemPassTrial(item, trial)) {
        return { ok: false, msg: 'Item tidak memenuhi syarat Breakthrough Trial ini.' };
      }

      const lvlRes = applyXpGain(state.smith, state.xpInLevel, trial.rewardXp);
      setState((prev) => {
        const nextStones = { ...prev.affinityStones };
        if (trial.rewardStoneId) {
          nextStones[trial.rewardStoneId] = (nextStones[trial.rewardStoneId] ?? 0) + 1;
        }
        return {
          ...prev,
          coins: prev.coins + trial.rewardCoins,
          manaStones: prev.manaStones + trial.rewardManaStones,
          renown: prev.renown + trial.rewardRenown,
          affinityStones: nextStones,
          ...withSmithXp(prev, lvlRes, trial.rewardXp),
          armory: prev.armory.filter((a) => a.id !== itemId),
          completedTrialIds: [...prev.completedTrialIds, trialId],
        };
      });

      return {
        ok: true,
        levelsGained: lvlRes.levelsGained,
        msg: `🏆 ${trial.trialTitle.toUpperCase()} LULUS! Gelar "${trial.unlockRankTitle}" · +${trial.rewardCoins}c · +${trial.rewardXp} XP · +${trial.rewardRenown} Renown · ${trial.blessingLabel}`,
      };
    },
    [state.armory, state.completedTrialIds, state.sandboxUnlockAll, state.smith, state.xpInLevel]
  );

  // ==========================================================================
  // PHASE 3C: TEMPERING +1..+99, ANNEALING, MILESTONES & 1-OF-1 SYNC
  // ==========================================================================
  const temperArmoryItem = useCallback(
    (itemId: string, useStabilizer: boolean): TemperAttemptReport => {
      const target = state.armory.find((a) => a.id === itemId);
      if (!target) return { ok: false, message: 'Item tidak ditemukan di Armory.' };
      if (target.grade === 'SLAG') return { ok: false, message: 'Slag tidak bisa di-Temper.' };
      if (target.result.isUnique1of1) {
        return { ok: false, message: 'Artefak 1-of-1 memakai Synchronization (0–100%), bukan Tempering fisik.' };
      }
      const curLvl = target.temperLevel ?? 0;
      if (curLvl >= 99) return { ok: false, message: 'Item sudah mencapai puncak +99 Apex Masterwork!' };

      const preview = computeTemperPreview({
        item: target,
        smith: state.smith,
        completedTrialCount: state.completedTrialIds.length,
        useStabilizer,
        insightStacks: state.temperInsightStacks,
      });

      const totalManaCost =
        preview.phaseInfo.manaStoneCost + (useStabilizer ? preview.stabilizerManaCost : 0);

      if (!state.sandboxUnlockAll) {
        if (
          preview.singularityBattleXpRequired > 0 &&
          (target.battleTestedXp ?? 0) < preview.singularityBattleXpRequired
        ) {
          return {
            ok: false,
            message: `Fase Singularity (+91–+99) mewajibkan ≥${preview.singularityBattleXpRequired} Battle-Tested XP pada senjata (saat ini ${
              target.battleTestedXp ?? 0
            })! Uji di QUESTS → PROVING GROUNDS.`,
          };
        }
        if (preview.phaseInfo.renownRequired > 0 && state.renown < preview.phaseInfo.renownRequired) {
          return {
            ok: false,
            message: `Fase Singularity (+91–+99) butuh minimal ${preview.phaseInfo.renownRequired} Renown (saat ini ${state.renown}).`,
          };
        }
        if (state.coins < preview.phaseInfo.coinCost) {
          return { ok: false, message: `Koin kurang! Butuh ${preview.phaseInfo.coinCost} Coin.` };
        }
        if (state.manaStones < totalManaCost) {
          return { ok: false, message: `Mana Stone kurang! Butuh ${totalManaCost} Mana Stone.` };
        }
      }

      const hasHarmonicDampener = target.milestones?.[50] === 'm50-harmonic';
      const fatigueAdd = Math.max(
        2,
        Math.round(preview.phaseInfo.fatigueGain * (hasHarmonicDampener ? 0.65 : 1))
      );

      // Deterministic / structured resolution: >=65% guaranteed success; otherwise risk roll weighted by totalRate
      const roll = preview.totalRate >= 100 ? 0 : Math.random() * 100;
      const succeeded = roll < preview.totalRate;

      let outcome: TemperOutcomeKind = 'SUCCESS';
      let nextLvl = curLvl;
      let nextFatigue = Math.min(100, (target.temperFatigue ?? 0) + fatigueAdd);
      let nextStressed = Boolean(target.isStressed);
      let nextWarped = Boolean(target.isWarped);
      let nextKintsugi = Boolean(target.isKintsugiMended);
      let nextDurability = target.result.stats.durability;
      let nextInsight = state.temperInsightStacks;
      let message = '';

      if (succeeded) {
        outcome = 'SUCCESS';
        nextLvl = preview.nextLevel;
        nextInsight = 0;
        if (nextFatigue >= 85) nextStressed = true;
        message = `✨ TEMPERING SUKSES! ${target.result.name} naik ke +${nextLvl} (${computeEnhancementMultiplier(
          nextLvl
        )}x Power).`;
      } else {
        nextInsight = Math.min(3, state.temperInsightStacks + 1);
        if (curLvl >= 70 && target.isStressed && !useStabilizer) {
          if (state.smith.keystones.kintsugiDoctrine) {
            outcome = 'KINTSUGI_RESCUED';
            nextKintsugi = true;
            nextStressed = false;
            nextFatigue = 30;
            message = `✦ KINTSUGI SALVAGE! Retakan fatal di +${curLvl} ditambal emas cair! Item selamat dengan garis emas Kintsugi (+1 Insight).`;
          } else {
            outcome = 'SHATTER_DAMAGE';
            nextLvl = Math.max(0, curLvl - 3);
            nextDurability = Math.max(12, nextDurability - 22);
            nextStressed = true;
            message = `💥 CATASTROPHIC SHOCK! Tanpa Stabilizer saat Stressed: turun ke +${nextLvl} & Durability -22. Lakukan Annealing!`;
          }
        } else if (curLvl >= 60 && !useStabilizer && !nextWarped) {
          outcome = 'WARPED';
          nextWarped = true;
          nextStressed = true;
          nextDurability = Math.max(15, nextDurability - 14);
          message = `🌀 WARPING (+${curLvl}): Bilah melengkung permanen (+10% EPI, -14 Durability) & Stressed. Lakukan Annealing!`;
        } else if (curLvl >= 30 || nextFatigue >= 55) {
          outcome = 'METAL_FATIGUE';
          nextStressed = true;
          if (!useStabilizer && curLvl > 30) nextLvl = curLvl - 1;
          message = `⚠ METAL FATIGUE: Item berstatus STRESSED (-22% rate hingga di-Anneal).${
            useStabilizer ? ' Stabilizer mencegah penurunan level!' : ` Level menjadi +${nextLvl}.`
          } (+1 Insight)`;
        } else {
          outcome = 'THERMAL_SLIP';
          message = `🔥 THERMAL SLIP: Panas meleset, level tetap +${curLvl} (+${fatigueAdd} Fatigue, +1 Insight Stack).`;
        }
      }

      const mult = computeEnhancementMultiplier(nextLvl);
      const baseSellRatio = Math.max(1, 1 + (mult - 1) * 0.55);
      const updatedItem: ArmoryItem = {
        ...target,
        temperLevel: nextLvl,
        temperFatigue: nextFatigue,
        isStressed: nextStressed,
        isWarped: nextWarped,
        isKintsugiMended: nextKintsugi,
        sellPrice: Math.max(
          target.sellPrice,
          Math.round((target.sellPrice / Math.max(1, 1 + (computeEnhancementMultiplier(curLvl) - 1) * 0.55)) * baseSellRatio)
        ),
        result: {
          ...target.result,
          stats: {
            ...target.result.stats,
            durability: nextDurability,
          },
          traits:
            outcome === 'KINTSUGI_RESCUED' && !target.result.traits.includes('Kintsugi-Mended (+Gold Seams)')
              ? [...target.result.traits, 'Kintsugi-Mended (+Gold Seams)']
              : outcome === 'WARPED' && !target.result.traits.includes('Warped Edge (+10% EPI / -14 DUR)')
              ? [...target.result.traits, 'Warped Edge (+10% EPI / -14 DUR)']
              : target.result.traits,
        },
      };

      const unlockedMilestone: 25 | 50 | 75 | 99 | null =
        outcome === 'SUCCESS' && (nextLvl === 25 || nextLvl === 50 || nextLvl === 75 || nextLvl === 99)
          ? nextLvl
          : null;

      setState((prev) => ({
        ...prev,
        coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - preview.phaseInfo.coinCost),
        manaStones: prev.sandboxUnlockAll
          ? prev.manaStones
          : Math.max(0, prev.manaStones - totalManaCost),
        temperInsightStacks: nextInsight,
        armory: prev.armory.map((a) => (a.id === itemId ? updatedItem : a)),
      }));

      return { ok: true, outcome, newLevel: nextLvl, unlockedMilestone, message };
    },
    [
      state.armory,
      state.coins,
      state.completedTrialIds.length,
      state.manaStones,
      state.renown,
      state.sandboxUnlockAll,
      state.smith,
      state.temperInsightStacks,
    ]
  );

  const annealArmoryItem = useCallback(
    (itemId: string): { ok: boolean; msg: string } => {
      const target = state.armory.find((a) => a.id === itemId);
      if (!target) return { ok: false, msg: 'Item tidak ditemukan.' };
      const fatigue = target.temperFatigue ?? 0;
      if (!target.isStressed && fatigue <= 0) {
        return { ok: false, msg: 'Item sudah stabil (0 Fatigue & tidak Stressed).' };
      }
      const coinCost = 35 + Math.round(fatigue * 0.6);
      const stmCost = 8;
      if (!state.sandboxUnlockAll) {
        if (state.coins < coinCost) return { ok: false, msg: `Butuh ${coinCost} Coin untuk Annealing.` };
        if (state.stamina < stmCost) return { ok: false, msg: `Butuh ${stmCost} Stamina untuk Annealing.` };
      }

      setState((prev) => ({
        ...prev,
        coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - coinCost),
        stamina: prev.sandboxUnlockAll ? prev.stamina : Math.max(0, prev.stamina - stmCost),
        armory: prev.armory.map((a) =>
          a.id === itemId ? { ...a, temperFatigue: 0, isStressed: false } : a
        ),
      }));

      return {
        ok: true,
        msg: `🔥 ANNEALING SELESAI: Status Stressed & ${fatigue}% Metal Fatigue dibersihkan sepenuhnya!`,
      };
    },
    [state.armory, state.coins, state.sandboxUnlockAll, state.stamina]
  );

  const selectTemperMilestone = useCallback(
    (
      itemId: string,
      checkpoint: 25 | 50 | 75 | 99,
      optionId: string
    ): { ok: boolean; msg: string } => {
      const target = state.armory.find((a) => a.id === itemId);
      const opt = TEMPER_MILESTONES[checkpoint]?.options.find((o) => o.id === optionId);
      if (!target || !opt) return { ok: false, msg: 'Milestone tidak valid.' };

      setState((prev) => ({
        ...prev,
        armory: prev.armory.map((a) => {
          if (a.id !== itemId) return a;
          const nextSell = opt.sellBonusPct
            ? Math.round(a.sellPrice * (1 + opt.sellBonusPct / 100))
            : a.sellPrice;
          const nextDur = opt.durabilityBonus
            ? a.result.stats.durability + opt.durabilityBonus
            : a.result.stats.durability;
          return {
            ...a,
            sellPrice: nextSell,
            milestones: { ...(a.milestones ?? {}), [checkpoint]: opt.id },
            result: {
              ...a.result,
              stats: { ...a.result.stats, durability: nextDur },
              traits: [...a.result.traits, `Milestone +${checkpoint}: ${opt.label}`],
            },
          };
        }),
      }));

      return { ok: true, msg: `✦ MILESTONE +${checkpoint} AKTIF: ${opt.label}` };
    },
    [state.armory]
  );

  const synchronizeUniqueItem = useCallback(
    (itemId: string): { ok: boolean; msg: string; newSync?: number } => {
      const target = state.armory.find((a) => a.id === itemId);
      if (!target || !target.result.isUnique1of1) {
        return { ok: false, msg: 'Hanya artefak 1-of-1 (Godly/Cosmic) yang memakai Synchronization.' };
      }
      const cur = target.syncPercent ?? 0;
      if (cur >= 100) return { ok: false, msg: 'Synchronization sudah mencapai 100% Akashic Bond!' };

      const manaCost = 2;
      const coinCost = 120;
      if (!state.sandboxUnlockAll && (state.manaStones < manaCost || state.coins < coinCost)) {
        return { ok: false, msg: `Butuh ${coinCost} Coin & ${manaCost} Mana Stone untuk +10% Sync.` };
      }
      const nextSync = Math.min(100, cur + 10);
      setState((prev) => ({
        ...prev,
        coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - coinCost),
        manaStones: prev.sandboxUnlockAll ? prev.manaStones : Math.max(0, prev.manaStones - manaCost),
        armory: prev.armory.map((a) =>
          a.id === itemId
            ? {
                ...a,
                syncPercent: nextSync,
                sellPrice: Math.round(a.sellPrice * 1.12),
              }
            : a
        ),
      }));

      return {
        ok: true,
        newSync: nextSync,
        msg: `🌌 AKASHIC SYNCHRONIZATION: ${target.result.name} tersinkronisasi ${nextSync}%!`,
      };
    },
    [state.armory, state.coins, state.manaStones, state.sandboxUnlockAll]
  );

  const value: GameStoreContextValue = {
    state,
    marketTrend,
    worldEvent,
    xpForNextLevel,
    totalIngotStock,
    activeQuests,
    lastDayReport,
    dismissDayReport: () => setLastDayReport(null),
    updateSmith,
    changeRace,
    setConstellation,
    toggleSandboxMode,
    setWorldEventId,
    resetSave,
    batchSmelt,
    deductIngotsForForge,
    registerForgedItem,
    enchantArmoryItem,
    renameArmoryItem,
    quickSellItem,
    toggleListForSale,
    sellAllScrap,
    smeltScrapToIron,
    buyFromMerchant,
    executeFactionBarter,
    upgradeHammer,
    trainThermal,
    mineZone,
    deliverQuest,
    runProvingExpedition,
    advanceDay,
    hearthRest,
    recoverStamina,
    drinkSpicedAle,
    eatHearthStew,
    setAutoMine,
    enqueueSmelt,
    buyFromBlackMarket,
    claimEventCaravanDeal,
    tickSmeltQueue,
    processRandomShopCustomer,
    smeltCoin,
    bribeTreasuryInspector,
    completeBreakthroughTrial,
    temperArmoryItem,
    annealArmoryItem,
    selectTemperMilestone,
    synchronizeUniqueItem,
    payRelayFee: (coinCost: number, manaCost: number) => {
      if (!state.sandboxUnlockAll && (state.coins < coinCost || state.manaStones < manaCost)) {
        return {
          ok: false,
          reason: `Butuh ${coinCost} Coin${manaCost > 0 ? ` & ${manaCost} Mana Stone` : ''} untuk Multi-Smith Relay Forging!`,
        };
      }
      setState((prev) => ({
        ...prev,
        coins: prev.sandboxUnlockAll ? prev.coins : Math.max(0, prev.coins - coinCost),
        manaStones: prev.sandboxUnlockAll ? prev.manaStones : Math.max(0, prev.manaStones - manaCost),
      }));
      return { ok: true };
    },
    studyAtDesk: () => {
      const stmCost = 10;
      if (!state.sandboxUnlockAll && state.stamina < stmCost) {
        return {
          ok: false,
          msg: 'Stamina kurang (butuh 10 STM) — istirahat di Perapian atau klik SLEEP UNTIL DAWN.',
        };
      }
      const gain = 36;
      const lvlRes = applyXpGain(state.smith, state.xpInLevel, 22);
      setState((prev) => ({
        ...prev,
        stamina: prev.sandboxUnlockAll ? prev.stamina : Math.max(0, prev.stamina - stmCost),
        timeOfDay: getNextTimeSlot(prev.timeOfDay),
        sketchInsight: prev.sketchInsight + gain,
        ...withSmithXp(prev, lvlRes, 22),
      }));
      return {
        ok: true,
        insightGained: gain,
        msg: `📖 Belajar teori & sketsa di Meja Rumah: +${gain} Sketch Insight · +22 XP!`,
      };
    },
    draftBlueprint: (formId: string) => {
      if (state.learnedBlueprintIds.includes(formId)) {
        return { ok: false, msg: 'Blueprint ini sudah selesai disketsa & siap dipraktekkan di FORGE!' };
      }
      const study = getBlueprintStudyRule(formId);
      const hasScroll = state.ownedScrollIds.includes(formId);
      const needInsight = hasScroll ? study.scrollInsightCost : study.insightCost;
      const needMana = hasScroll ? 0 : study.manaResearchCost;

      if (!state.sandboxUnlockAll) {
        if (state.sketchInsight < needInsight) {
          return {
            ok: false,
            msg: `Sketch Insight kurang! Butuh ${needInsight} (ada ${state.sketchInsight}). Klik BELAJAR di Meja Rumah atau praktek di FORGE!`,
          };
        }
        if (state.manaStones < needMana) {
          return {
            ok: false,
            msg: `Butuh ${needMana} Mana Stone untuk riset mandiri (atau beli Gulungan Resep di SHOP)!`,
          };
        }
      }

      setState((prev) => ({
        ...prev,
        sketchInsight: prev.sandboxUnlockAll
          ? prev.sketchInsight
          : Math.max(0, prev.sketchInsight - needInsight),
        manaStones: prev.sandboxUnlockAll
          ? prev.manaStones
          : Math.max(0, prev.manaStones - needMana),
        learnedBlueprintIds: [...prev.learnedBlueprintIds, formId],
        ownedScrollIds: prev.ownedScrollIds.filter((id) => id !== formId),
        freshSketchIds: prev.freshSketchIds.includes(formId)
          ? prev.freshSketchIds
          : [...prev.freshSketchIds, formId],
      }));
      return {
        ok: true,
        msg: `📐 SKETSA SELESAI! Blueprint terbuka dengan bonus FIRST PRACTICE (+10 Quality) — siap dipraktekkan di FORGE!`,
      };
    },
    markStoryIntroSeen: (chapterId: string) => {
      setState((prev) => {
        if (prev.story.seenIntroChapterIds.includes(chapterId)) return prev;
        return {
          ...prev,
          story: {
            ...prev.story,
            seenIntroChapterIds: [...prev.story.seenIntroChapterIds, chapterId],
          },
        };
      });
    },
    applyStoryChoice: (choiceKey: string, optionId: string, effect: StoryRewardBundle) => {
      setState((prev) => {
        if (prev.story.choices[choiceKey]) return prev;
        const lvlRes = effect.xp
          ? applyXpGain(prev.smith, prev.xpInLevel, effect.xp)
          : { nextSmith: prev.smith, nextXpInLevel: prev.xpInLevel };
        const nextOres = { ...prev.ores };
        if (effect.ores) {
          for (const [k, v] of Object.entries(effect.ores)) {
            nextOres[k] = (nextOres[k] ?? 0) + v;
          }
        }
        const nextIngots = { ...prev.ingots };
        if (effect.ingots) {
          for (const [k, v] of Object.entries(effect.ingots)) {
            nextIngots[k] = (nextIngots[k] ?? 0) + v;
          }
        }
        const nextStones = { ...prev.affinityStones };
        if (effect.stoneId && effect.stoneAmount) {
          nextStones[effect.stoneId] = (nextStones[effect.stoneId] ?? 0) + effect.stoneAmount;
        }
        return {
          ...prev,
          ...withSmithXp(prev, lvlRes, effect.xp ?? 0),
          coins: prev.coins + (effect.coins ?? 0),
          renown: prev.renown + (effect.renown ?? 0),
          manaStones: prev.manaStones + (effect.manaStones ?? 0),
          sketchInsight: prev.sketchInsight + (effect.sketchInsight ?? 0),
          mintSuspicion: Math.max(0, Math.min(100, prev.mintSuspicion + (effect.suspicionDelta ?? 0))),
          ores: nextOres,
          ingots: nextIngots,
          affinityStones: nextStones,
          story: {
            ...prev.story,
            choices: { ...prev.story.choices, [choiceKey]: optionId },
            endingUnlocked: effect.endingId ?? prev.story.endingUnlocked,
          },
        };
      });
    },
    completeStoryChapter: (chapterId: string) => {
      const chapter = getStoryChapterById(chapterId);
      const nextId = getNextStoryChapterId(chapter.id);
      if (state.story.completedChapterIds.includes(chapter.id)) {
        return { ok: false, nextChapterId: nextId };
      }
      const r = chapter.reward;
      setState((prev) => {
        if (prev.story.completedChapterIds.includes(chapter.id)) return prev;
        const lvlRes = r.xp
          ? applyXpGain(prev.smith, prev.xpInLevel, r.xp)
          : { nextSmith: prev.smith, nextXpInLevel: prev.xpInLevel };
        const nextOres = { ...prev.ores };
        if (r.ores) {
          for (const [k, v] of Object.entries(r.ores)) {
            nextOres[k] = (nextOres[k] ?? 0) + v;
          }
        }
        const nextIngots = { ...prev.ingots };
        if (r.ingots) {
          for (const [k, v] of Object.entries(r.ingots)) {
            nextIngots[k] = (nextIngots[k] ?? 0) + v;
          }
        }
        const nextStones = { ...prev.affinityStones };
        if (r.stoneId && r.stoneAmount) {
          nextStones[r.stoneId] = (nextStones[r.stoneId] ?? 0) + r.stoneAmount;
        }
        return {
          ...prev,
          ...withSmithXp(prev, lvlRes, r.xp ?? 0),
          coins: prev.coins + (r.coins ?? 0),
          renown: prev.renown + (r.renown ?? 0),
          manaStones: prev.manaStones + (r.manaStones ?? 0),
          sketchInsight: prev.sketchInsight + (r.sketchInsight ?? 0),
          ores: nextOres,
          ingots: nextIngots,
          affinityStones: nextStones,
          story: {
            ...prev.story,
            completedChapterIds: [...prev.story.completedChapterIds, chapter.id],
            seenIntroChapterIds: prev.story.seenIntroChapterIds.includes(chapter.id)
              ? prev.story.seenIntroChapterIds
              : [...prev.story.seenIntroChapterIds, chapter.id],
            currentChapterId: nextId ?? chapter.id,
          },
        };
      });
      return { ok: true, nextChapterId: nextId };
    },
  };

  return <GameStoreContext.Provider value={value}>{children}</GameStoreContext.Provider>;
};

export function useGameStore(): GameStoreContextValue {
  const ctx = useContext(GameStoreContext);
  if (!ctx) throw new Error('useGameStore must be used inside GameStoreProvider');
  return ctx;
}
