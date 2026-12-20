import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnvilStrikeEvent, NavTabId } from './types/forge';
import { ProfileDrawerModal, type StudioPreset } from './components/ProfileDrawerModal';
import { ConstellationModal } from './components/constellation/ConstellationModal';
import { BottomArpgBar, type AnvilTechnique } from './components/hud/BottomArpgBar';
import { CenterStageOverlay } from './components/hud/CenterStageOverlay';
import { GuidedObjectiveBar } from './components/hud/GuidedObjectiveBar';
import { SettingsDrawerModal } from './components/hud/SettingsDrawerModal';
import { WeaponRevealShowcase } from './components/steps/WeaponRevealShowcase';
import { GameSceneShell } from './components/layout/GameSceneShell';
import { ForgeBlueprintPanel } from './components/lor/ForgeBlueprintPanel';
import { ForgeDialControl, ForgeInspectorCard } from './components/lor/ForgeInspectorPanel';
import { HomeView } from './components/lor/HomeView';
import { FORGE_STAMINA_COST } from './utils/gameRules';
import { MarketInventoryView } from './components/lor/MarketInventoryView';
import { MiningView } from './components/lor/MiningView';
import { QuestsView } from './components/lor/QuestsView';
import { ResourceEnchantPanel } from './components/lor/ResourceEnchantPanel';
import { SmeltingView } from './components/lor/SmeltingView';
import { CompactLeftRail } from './components/poe/CompactLeftRail';
import { CompactTopRibbon } from './components/poe/CompactTopRibbon';
import { SceneDirector, type SceneId } from './components/scene/SceneDirector';
import { StoryDialogueModal, type StoryModalMode } from './components/story/StoryDialogueModal';
import {
  evaluateStoryObjective,
  getStoryChapterById,
} from './data/storyCampaign';
import { useScreenStack } from './hooks/useScreenStack';
import {
  RuneterraButton,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraTooltip,
} from './components/ui/RuneterraPrimitives';
import {
  doesArmoryItemMatchQuest,
  getBlueprintRule,
  getCraftComponentById,
  getMetalRequiredLevel,
  MINING_ZONES,
  type ArmoryItem,
} from './data/economyData';
import {
  computeDisciplineFinishingBonus,
  createInitialDisciplineState,
  evaluateCoreCalibration,
  evaluateOrganicErgonomics,
  type DisciplineFinishingState,
  type FinishingBenchId,
} from './data/finishingBenches';
import { getItemFormById } from './data/itemForms';
import { useWorldDatabase } from './hooks/useWorldDatabase';
import {
  useGameStore,
  type ForgeCompletionSummary,
  type MineLootReport,
} from './store/useGameStore';
import type {
  BlacksmithConfig,
  QuenchMediumId,
  StudioForgeSession,
  StudioStep,
  WorkbenchSelection,
} from './types/forge';
import { calculateForgingDifficulty } from './utils/difficultyMath';
import { forgeAudio, getMetalTimbre } from './utils/forgeAudio';
import { computeConstellationSummary } from './utils/graphEngine';
import {
  createInitialStudioSession,
  evaluateLiveMetallurgy,
  evaluateQuenchSubmersion,
  finalizeStudioForge,
  getFurnaceHeatProfile,
  getQuenchMediumById,
  QUENCH_MEDIA,
} from './utils/metallurgyMath';
import { generateItemName } from './utils/nameGenerator';

const DEFAULT_SELECTION: WorkbenchSelection = {
  targetFormId: 'dagger',
  primaryMetalId: 'iron',
  secondaryMetalId: null,
  coreId: null,
  organicId: null,
  catalystId: null,
  runeIds: [],
  attemptAnomaly: false,
};

const STUDIO_PRESETS: StudioPreset[] = [
  {
    label: 'Apprentice Starter (Lvl 1 · Iron Dagger)',
    desc: 'Mulai progresi bersih di Level 1 dengan stok Iron & Copper siap tempa',
    smith: {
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
    },
    selection: { ...DEFAULT_SELECTION },
  },
  {
    label: 'Eclipse Katana (Sandbox Anomaly T4)',
    desc: 'Solarite × Lunar Silver · Aethel-Born Lvl 72 · Uji Anomaly Forging',
    smith: {
      race: 'aethel_born',
      level: 72,
      thermalControl: 85,
      hammerTier: 4,
      keystones: {
        kintsugiDoctrine: false,
        clockworkHeresy: false,
        absolutePurity: false,
        calamityVessel: false,
      },
    },
    selection: {
      targetFormId: 'katana',
      primaryMetalId: 'solarite',
      secondaryMetalId: 'lunar-silver',
      coreId: 'dual-polarity-core',
      organicId: 'saints-mage-hair',
      catalystId: 'philosophers-dust',
      runeIds: ['ignis', 'glacies'],
      attemptAnomaly: true,
    },
  },
  {
    label: 'Kintsugi Maul (Point of No Return + Kintsugi)',
    desc: 'Adamantite × Froststeel · Reheat Locked! Uji Quench + Kintsugi Doctrine',
    smith: {
      race: 'ferrok_kin',
      level: 68,
      thermalControl: 72,
      hammerTier: 4,
      keystones: {
        kintsugiDoctrine: true,
        clockworkHeresy: false,
        absolutePurity: false,
        calamityVessel: false,
      },
    },
    selection: {
      targetFormId: 'warhammer',
      primaryMetalId: 'adamantite',
      secondaryMetalId: 'froststeel',
      coreId: 'dragon-stone',
      organicId: 'ancient-dragonbone',
      catalystId: null,
      runeIds: ['oros'],
      attemptAnomaly: false,
    },
  },
  {
    label: 'T4 Clockwork Piledriver (Kitbashing)',
    desc: 'Calamity Ore × Iridium · Kineti-Construct + Clockwork Heresy + Calamity Vessel',
    smith: {
      race: 'kineti_construct',
      level: 70,
      thermalControl: 78,
      hammerTier: 4,
      keystones: {
        kintsugiDoctrine: false,
        clockworkHeresy: true,
        absolutePurity: false,
        calamityVessel: true,
      },
    },
    selection: {
      targetFormId: 'piston-piledriver',
      primaryMetalId: 'calamity-ore',
      secondaryMetalId: 'iridium',
      coreId: 'aether-turbine',
      organicId: null,
      catalystId: 'void-flux',
      runeIds: ['grav'],
      attemptAnomaly: false,
    },
  },
];

export const App: React.FC = () => {
  const db = useWorldDatabase();
  const store = useGameStore();
  const { state, worldEvent, marketTrend, xpForNextLevel, activeQuests, lastDayReport } = store;

  // Navigation, Cinema Mode & game-ui-ux Screen Stack (Replaces tangled modal booleans!)
  const [activeTab, setActiveTab] = useState<NavTabId>('forging');
  const [cinemaMode, setCinemaMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => Boolean(document.fullscreenElement));

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        // Ignore browser gesture restriction if triggered non-interactively
      });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);
  const screenStack = useScreenStack();
  const profileOpen = screenStack.isOpen('profile');
  const settingsOpen = screenStack.isOpen('settings');
  const [showAvatar, setShowAvatar] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('khorvael_pref_avatar') !== '0';
    } catch {
      return true;
    }
  });
  const [showCompass, setShowCompass] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [actorActionPulseId, setActorActionPulseId] = useState(0);
  const [autoMineLogs, setAutoMineLogs] = useState<MineLootReport[]>([]);
  const [recentCustomerSale, setRecentCustomerSale] = useState<{
    itemName: string;
    coinsEarned: number;
  } | null>(null);

  const bumpActorPulse = useCallback(() => {
    setActorActionPulseId((id) => id + 1);
  }, []);

  // Forge Studio State (Steps 1..6)
  const [selectedMiningZoneId, setSelectedMiningZoneId] = useState<string>(
    () => state.autoMineZoneId || MINING_ZONES[0].id
  );
  const [selection, setSelection] = useState<WorkbenchSelection>(DEFAULT_SELECTION);
  const [currentStep, setCurrentStep] = useState<StudioStep>(1);
  const [session, setSession] = useState<StudioForgeSession>(createInitialStudioSession);
  const [discipline, setDiscipline] = useState<DisciplineFinishingState>(createInitialDisciplineState);
  const [activeArmoryItem, setActiveArmoryItem] = useState<ArmoryItem | null>(null);
  const [revealShowcaseItemId, setRevealShowcaseItemId] = useState<string | null>(null);
  const [storyModal, setStoryModal] = useState<{
    open: boolean;
    chapterId: string;
    mode: StoryModalMode;
  }>({
    open: false,
    chapterId: state.story.currentChapterId,
    mode: 'intro',
  });
  const [latestCompletion, setLatestCompletion] = useState<ForgeCompletionSummary | null>(null);
  const [activeForgeIngotCost, setActiveForgeIngotCost] = useState<number>(2);

  // Interactive Furnace / Anvil / Quench State
  const [isHoldingBellows, setIsHoldingBellows] = useState(false);
  const [bellowsPulseId, setBellowsPulseId] = useState(0);
  const [needlePos, setNeedlePos] = useState(50);
  const [isHitStopped, setIsHitStopped] = useState(false);
  const [selectedTech, setSelectedTech] = useState<AnvilTechnique>('heavy');
  const [strikeEvent, setStrikeEvent] = useState<AnvilStrikeEvent | null>(null);
  const [submerging, setSubmerging] = useState(false);

  const holdingRef = useRef(false);
  const needleRef = useRef(50);
  const heatRef = useRef(session.heat);
  const hitStopUntilRef = useRef(0);
  const timingPhaseRef = useRef(0);
  const coreSoakChimedRef = useRef(false);
  const quenchDepthRef = useRef(0);
  holdingRef.current = isHoldingBellows;
  heatRef.current = session.heat;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  // Selected metals
  const primaryMetal = useMemo(
    () => db.metals.find((m) => m.id === selection.primaryMetalId) ?? db.metals[0],
    [db.metals, selection.primaryMetalId]
  );

  const secondaryMetal = useMemo(
    () =>
      selection.secondaryMetalId
        ? db.metals.find((m) => m.id === selection.secondaryMetalId) ?? null
        : null,
    [db.metals, selection.secondaryMetalId]
  );

  // Live Constellation Passive Aggregation & Effective Blacksmith
  const constellationSummary = useMemo(
    () =>
      computeConstellationSummary(
        state.constellation.allocatedNodeIds,
        state.constellation.socketedRelics,
        state.smith.race
      ),
    [state.constellation, state.smith.race]
  );

  const unspentForgePoints = Math.max(0, state.smith.level - constellationSummary.spentPoints);

  const effectiveSmith = useMemo<BlacksmithConfig>(() => {
    const ks = constellationSummary.activeKeystoneIds;
    return {
      ...state.smith,
      keystones: {
        kintsugiDoctrine: state.smith.keystones.kintsugiDoctrine || ks.includes('kintsugi_doctrine'),
        clockworkHeresy: state.smith.keystones.clockworkHeresy || ks.includes('clockwork_heresy'),
        absolutePurity: state.smith.keystones.absolutePurity || ks.includes('absolute_purity'),
        calamityVessel: state.smith.keystones.calamityVessel || ks.includes('calamity_vessel'),
      },
    };
  }, [state.smith, constellationSummary.activeKeystoneIds]);

  const preview = useMemo(
    () =>
      evaluateLiveMetallurgy(
        effectiveSmith,
        selection,
        db.metals,
        db.cores,
        db.organics,
        db.catalysts,
        db.runes,
        worldEvent,
        constellationSummary.stats
      ),
    [effectiveSmith, selection, db, worldEvent, constellationSummary.stats]
  );

  const difficulty = useMemo(
    () =>
      calculateForgingDifficulty({
        metalLevel: Math.max(primaryMetal.forgingLevel, secondaryMetal?.forgingLevel ?? 0),
        blacksmithLevel: effectiveSmith.level,
        thermalTier: preview.requiredThermalTier,
        hammerPrecisionBonus:
          constellationSummary.stats.hammerPrecision + (state.steadyHandBuff ? 24 : 0),
      }),
    [
      primaryMetal.forgingLevel,
      secondaryMetal?.forgingLevel,
      effectiveSmith.level,
      preview.requiredThermalTier,
      constellationSummary.stats.hammerPrecision,
      state.steadyHandBuff,
    ]
  );

  const heatProfile = useMemo(
    () =>
      getFurnaceHeatProfile(preview, primaryMetal, secondaryMetal, difficulty.optimalHeatWindow),
    [preview, primaryMetal, secondaryMetal, difficulty.optimalHeatWindow]
  );

  // Gated Mastery + Ingot Stock Validation for IGNITE
  const formRule = getBlueprintRule(selection.targetFormId);
  const primaryReqLvl = getMetalRequiredLevel(primaryMetal);
  const primaryStock = state.ingots[primaryMetal.id] ?? 0;

  let startBlockedReason: string | undefined;
  if (!state.sandboxUnlockAll) {
    if (!state.learnedBlueprintIds.includes(selection.targetFormId)) {
      startBlockedReason = `Blueprint ${preview.targetForm.name} belum dipelajari! Belajar & sketsa idenya dulu di Meja Sketsa HOME.`;
    } else if (state.stamina < FORGE_STAMINA_COST) {
      startBlockedReason = `Stamina kurang (butuh ${FORGE_STAMINA_COST} STM, tersisa ${state.stamina}) — istirahat di Hearth atau klik NEXT DAY.`;
    } else if (state.smith.level < primaryReqLvl) {
      startBlockedReason = `Logam ${primaryMetal.name} butuh Level ${primaryReqLvl}+`;
    } else if (primaryStock < formRule.ingotCost) {
      startBlockedReason = `Stok ${primaryMetal.name} kurang (${primaryStock}/${formRule.ingotCost} Ingot) — Batch Smelt atau Mining!`;
    } else {
      const missingComp = formRule.extraMaterials.find(
        (req) => (state.components[req.componentId] ?? 0) < req.amount
      );
      if (missingComp) {
        const def = getCraftComponentById(missingComp.componentId);
        const have = state.components[missingComp.componentId] ?? 0;
        startBlockedReason = `Bahan resep ${def.name} kurang (${have}/${missingComp.amount}) — cari di ${def.sourceHint}!`;
      } else if (secondaryMetal) {
        const secStock = state.ingots[secondaryMetal.id] ?? 0;
        const neededSec = secondaryMetal.id === primaryMetal.id ? formRule.ingotCost + 1 : 1;
        if (state.smith.level < 36) {
          startBlockedReason = 'Alloy sekunder terbuka di Level 36+ (atau aktifkan SANDBOX)';
        } else if (secStock < neededSec) {
          startBlockedReason = `Stok Alloy ${secondaryMetal.name} kurang!`;
        }
      }
    }
  }
  const canStartForge = !startBlockedReason;

  // Deliverable quest badge count for LeftNavRail + live Story Mode progress evaluation
  const deliverableQuestCount = useMemo(
    () =>
      activeQuests.filter((q) => state.armory.some((item) => doesArmoryItemMatchQuest(item, q)))
        .length,
    [activeQuests, state.armory]
  );

  const activeStoryChapter = useMemo(
    () => getStoryChapterById(state.story.currentChapterId),
    [state.story.currentChapterId]
  );

  const storyObjectiveSnap = useMemo(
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

  const activeStoryEval = useMemo(
    () => evaluateStoryObjective(activeStoryChapter, storyObjectiveSnap),
    [activeStoryChapter, storyObjectiveSnap]
  );

  const isActiveStoryUnseen = !state.story.seenIntroChapterIds.includes(activeStoryChapter.id);
  const isActiveStoryClaimable =
    !state.story.completedChapterIds.includes(activeStoryChapter.id) && activeStoryEval.done;

  const openStoryScene = useCallback((chapterId: string, mode: StoryModalMode) => {
    setStoryModal({ open: true, chapterId, mode });
  }, []);

  const handleOpenCurrentStory = useCallback(() => {
    const isCompleted = state.story.completedChapterIds.includes(activeStoryChapter.id);
    if (!isCompleted && activeStoryEval.done && !isActiveStoryUnseen) {
      openStoryScene(activeStoryChapter.id, 'complete');
    } else {
      openStoryScene(activeStoryChapter.id, 'intro');
    }
  }, [
    state.story.completedChapterIds,
    activeStoryChapter.id,
    activeStoryEval.done,
    isActiveStoryUnseen,
    openStoryScene,
  ]);

  // Sync procedural hearth ambient intensity + adaptive scene BGM track
  useEffect(() => {
    const trackId =
      activeTab === 'mining'
        ? 'twilight_mine'
        : activeTab === 'forging' || activeTab === 'smelting'
        ? 'artisan_forge'
        : 'hearth_morning';
    forgeAudio.setSceneMusic(trackId);

    const intensity =
      activeTab === 'forging' && currentStep === 2
        ? Math.max(0.35, session.heat / 100)
        : activeTab === 'forging' && currentStep === 3
        ? 0.55
        : activeTab === 'smelting'
        ? 0.48
        : activeTab === 'home'
        ? 0.32
        : 0.18;
    forgeAudio.setAmbientIntensity(intensity);
  }, [activeTab, currentStep, session.heat]);

  useEffect(() => {
    forgeAudio.setDucking(
      profileOpen || activeTab === 'constellation' || (activeTab === 'forging' && currentStep === 6)
    );
  }, [profileOpen, activeTab, currentStep]);

  // =========================================================================
  // LIVING IDLE HUB TIMERS (Home Regen, Real-Time Smelt, Auto-Mine, Auto-Shop)
  // =========================================================================
  const totalSmeltRemaining = useMemo(
    () => state.smeltQueue.reduce((sum, j) => sum + j.remainingCount, 0),
    [state.smeltQueue]
  );
  const prevSmeltRemainingRef = useRef(totalSmeltRemaining);

  // 1. Cozy Home Hearth Ambient Warmth (+1 Stamina / 12 sec — main refill via Time-of-Day rhythm)
  useEffect(() => {
    if (activeTab !== 'home' || state.stamina >= state.maxStamina) return;
    const timer = window.setInterval(() => {
      store.recoverStamina(1);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [activeTab, state.stamina, state.maxStamina, store.recoverStamina]);

  // 2. Global Real-Time Smelting Queue Tick (runs across all scenes!)
  useEffect(() => {
    if (state.smeltQueue.length === 0) return;
    const timer = window.setInterval(() => {
      store.tickSmeltQueue(0.25);
    }, 250);
    return () => window.clearInterval(timer);
  }, [state.smeltQueue.length, store.tickSmeltQueue]);

  useEffect(() => {
    if (totalSmeltRemaining < prevSmeltRemainingRef.current) {
      if (activeTab === 'smelting') {
        bumpActorPulse();
        forgeAudio.playUiFoley('metal');
      }
    }
    prevSmeltRemainingRef.current = totalSmeltRemaining;
  }, [totalSmeltRemaining, activeTab, bumpActorPulse]);

  // 3. Mining Cave Auto-Mine (Idle) Loop
  useEffect(() => {
    if (activeTab !== 'mining' || !state.autoMineEnabled) return;
    const zone = MINING_ZONES.find((z) => z.id === state.autoMineZoneId) ?? MINING_ZONES[0];
    const timer = window.setInterval(() => {
      const loot = store.mineZone(zone);
      if (!loot) {
        store.setAutoMine(false);
        showToast('Auto-Mine berhenti — Stamina habis atau 4 urat bijih hari ini sudah penuh! Klik Next Day untuk fajar baru.');
        return;
      }
      bumpActorPulse();
      forgeAudio.playAnvilStrike(
        loot.veinBroken || loot.stoneGained ? 'perfect' : 'solid',
        loot.veinBroken ? 'heavy' : 'precision',
        'heavy',
        1
      );
      if (loot.veinBroken || loot.oresGained.length > 0) {
        setAutoMineLogs((prev) => [loot, ...prev].slice(0, 6));
      }
    }, 2600);
    return () => window.clearInterval(timer);
  }, [
    activeTab,
    state.autoMineEnabled,
    state.autoMineZoneId,
    store.mineZone,
    store.setAutoMine,
    bumpActorPulse,
    showToast,
  ]);

  // 4. Weapon Shop Auto-Customer Loop (visits every ~14s when items are listed on the display shelf)
  const listedArmoryCount = useMemo(
    () => state.armory.filter((a) => a.listedForSale).length,
    [state.armory]
  );

  useEffect(() => {
    if (listedArmoryCount === 0) return;
    const timer = window.setInterval(() => {
      const sale = store.processRandomShopCustomer();
      if (sale) {
        setRecentCustomerSale(sale);
        if (activeTab === 'shop') bumpActorPulse();
        forgeAudio.playUiFoley('metal');
        showToast(`🪙 Pelanggan membeli ${sale.itemName} (+${sale.coinsEarned} Coin)!`);
      }
    }, 14000);
    return () => window.clearInterval(timer);
  }, [listedArmoryCount, activeTab, store.processRandomShopCustomer, bumpActorPulse, showToast]);

  const goToStep = useCallback((next: StudioStep) => {
    setIsHoldingBellows(false);
    setCurrentStep(next);
  }, []);

  const handleToggleMute = () => {
    setIsMuted(forgeAudio.toggleMute());
  };

  // =========================================================================
  // STEP 2: FURNACE CONTINUOUS HEATING + CORE SOAK LOOP
  // =========================================================================
  useEffect(() => {
    if (activeTab !== 'forging' || currentStep !== 2 || session.furnaceBurned) return;

    const interval = window.setInterval(() => {
      if (holdingRef.current) {
        forgeAudio.playBellowsWhoosh(heatRef.current / 100);
      }
      setSession((prev) => {
        if (prev.furnaceBurned) return prev;
        const dt = 0.05;
        const delta = holdingRef.current ? 24 * dt : -heatProfile.coolRatePerSec * dt;
        const nextHeat = Math.max(8, Math.min(100, prev.heat + delta));
        const nextPeak = Math.max(prev.peakHeat, nextHeat);

        if (nextHeat > heatProfile.burnLimit) {
          forgeAudio.playFurnaceBurn();
          return {
            ...prev,
            heat: nextHeat,
            peakHeat: nextPeak,
            furnaceBurned: true,
            furnaceBurnDetail: `OVERHEATING / SLAG: Suhu tungku (${Math.round(nextHeat)}%) melampaui Burn Limit (${heatProfile.burnLimit}%) — ${primaryMetal.name} hangus teroksidasi!`,
          };
        }

        const inOptimal = nextHeat >= heatProfile.optimalMin && nextHeat <= heatProfile.optimalMax;
        let nextCoreSoak = prev.coreSoak;
        if (inOptimal) {
          nextCoreSoak = Math.min(100, prev.coreSoak + 50 * dt);
          if (prev.coreSoak < 100 && nextCoreSoak >= 100 && !coreSoakChimedRef.current) {
            coreSoakChimedRef.current = true;
            forgeAudio.playCoreSoakReady();
          }
        } else if (nextHeat < heatProfile.workMin && prev.coreSoak < 100) {
          nextCoreSoak = Math.max(0, prev.coreSoak - 14 * dt);
        }

        return { ...prev, heat: nextHeat, peakHeat: nextPeak, coreSoak: nextCoreSoak };
      });
    }, 50);

    return () => window.clearInterval(interval);
  }, [
    activeTab,
    currentStep,
    session.furnaceBurned,
    heatProfile.burnLimit,
    heatProfile.coolRatePerSec,
    heatProfile.optimalMin,
    heatProfile.optimalMax,
    heatProfile.workMin,
    primaryMetal.name,
  ]);

  const handlePumpTap = useCallback(() => {
    if (session.furnaceBurned) return;
    setBellowsPulseId((id) => id + 1);
    bumpActorPulse();
    forgeAudio.playBellowsWhoosh(heatRef.current / 100);

    setSession((prev) => {
      if (prev.furnaceBurned) return prev;
      const nextHeat = Math.min(100, prev.heat + 6.5);
      const nextPeak = Math.max(prev.peakHeat, nextHeat);
      if (nextHeat > heatProfile.burnLimit) {
        forgeAudio.playFurnaceBurn();
        return {
          ...prev,
          heat: nextHeat,
          peakHeat: nextPeak,
          furnaceBurned: true,
          furnaceBurnDetail: `OVERHEATING / SLAG: Pompa berlebih mendorong suhu (${Math.round(nextHeat)}%) melewati Burn Limit (${heatProfile.burnLimit}%)!`,
        };
      }
      return { ...prev, heat: nextHeat, peakHeat: nextPeak };
    });
  }, [session.furnaceBurned, heatProfile.burnLimit, bumpActorPulse]);

  // =========================================================================
  // STEP 3: ANVIL 60 FPS TIMING BAR (55MS HIT-STOP) & COOLING
  // =========================================================================
  useEffect(() => {
    if (
      activeTab !== 'forging' ||
      currentStep !== 3 ||
      session.shapeProgress >= 100 ||
      session.anvilFractured
    ) {
      return;
    }

    let rafId = 0;
    let lastFrame = performance.now();
    const speed = difficulty.timingBarSpeed;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      if (now >= hitStopUntilRef.current) {
        timingPhaseRef.current += dt * speed;
      }
      const pos = 50 + Math.sin(timingPhaseRef.current) * 48;
      needleRef.current = pos;
      setNeedlePos(pos);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, currentStep, session.shapeProgress, session.anvilFractured, difficulty.timingBarSpeed]);

  useEffect(() => {
    if (
      activeTab !== 'forging' ||
      currentStep !== 3 ||
      session.shapeProgress >= 100 ||
      session.anvilFractured
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setSession((prev) => {
        if (prev.shapeProgress >= 100 || prev.anvilFractured) return prev;
        const coolFactor = prev.coreSoak >= 100 ? 0.8 : 1.0;
        return {
          ...prev,
          heat: Math.max(10, prev.heat - difficulty.heatDecayRate * 0.25 * coolFactor),
        };
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [activeTab, currentStep, session.shapeProgress, session.anvilFractured, difficulty.heatDecayRate]);

  const executeAnvilStrike = useCallback(
    (tech: AnvilTechnique) => {
      if (session.shapeProgress >= 100 || session.anvilFractured) return;
      if (tech === 'heavy' && session.heat < heatProfile.workMin) return;
      if (tech === 'fold' && !secondaryMetal) return;

      setSelectedTech(tech);

      const sweetHalf = difficulty.sweetSpotWidth / 2;
      const sweetStart = 50 - sweetHalf;
      const sweetEnd = 50 + sweetHalf;
      const pos = needleRef.current;
      const timing: 'perfect' | 'solid' | 'sloppy' =
        pos >= sweetStart && pos <= sweetEnd
          ? 'perfect'
          : pos >= sweetStart - 14 && pos <= sweetEnd + 14
          ? 'solid'
          : 'sloppy';

      const isPerfect = timing === 'perfect';
      const isSloppy = timing === 'sloppy';
      const nextStreakPreview = isPerfect ? session.comboStreak + 1 : isSloppy ? 0 : session.comboStreak;

      if (isPerfect) {
        hitStopUntilRef.current = performance.now() + 55;
        setIsHitStopped(true);
        window.setTimeout(() => setIsHitStopped(false), 75);
      }

      const timbre = getMetalTimbre(primaryMetal.id, primaryMetal.primaryAffinity);
      forgeAudio.playAnvilStrike(timing, tech, timbre, nextStreakPreview);

      const streakSuffix = isPerfect && nextStreakPreview >= 2 ? ` ×${nextStreakPreview}!` : '!';
      const callout =
        tech === 'fold'
          ? isPerfect
            ? `PERFECT FOLD${streakSuffix}`
            : isSloppy
            ? 'SLOPPY FOLD!'
            : 'FOLDED & FLUXED'
          : isPerfect
          ? `PERFECT STRIKE${streakSuffix}`
          : isSloppy
          ? `SLOPPY HIT! (STRESS ×${difficulty.sloppyStressMultiplier})`
          : tech === 'heavy'
          ? 'HEAVY STRIKE (+22%)'
          : 'PRECISION TAP (-STRESS)';

      setStrikeEvent({ id: Date.now(), quality: timing, technique: tech, callout });

      setSession((prev) => {
        if (prev.shapeProgress >= 100 || prev.anvilFractured) return prev;
        let shapeGain = 0;
        let stressDelta = 0;
        let qualityDelta = 0;
        let heatDrop = 4.5;
        let foldAdd = 0;

        const nextStreak = isPerfect ? prev.comboStreak + 1 : isSloppy ? 0 : prev.comboStreak;
        const nextMaxStreak = Math.max(prev.maxComboStreak, nextStreak);

        if (tech === 'heavy') {
          shapeGain = isPerfect ? 26 : isSloppy ? 16 : 22;
          stressDelta = isPerfect
            ? 12
            : isSloppy
            ? Math.round(26 * difficulty.sloppyStressMultiplier)
            : 18;
          if (prev.coreSoak >= 100 && stressDelta > 0) {
            stressDelta = Math.round(stressDelta * 0.8);
          }
          qualityDelta = isPerfect ? 8 : isSloppy ? -8 : 2;
          heatDrop = 6.5;
        } else if (tech === 'precision') {
          shapeGain = isPerfect ? 11 : isSloppy ? 5 : 8;
          stressDelta = isPerfect
            ? -14
            : isSloppy
            ? Math.round(8 * difficulty.sloppyStressMultiplier)
            : -10;
          qualityDelta = isPerfect ? 16 : isSloppy ? -2 : 12;
          heatDrop = 3.5;
        } else {
          shapeGain = isPerfect ? 8 : 6;
          stressDelta = isPerfect
            ? -8
            : isSloppy
            ? Math.round(10 * difficulty.sloppyStressMultiplier)
            : -4;
          qualityDelta = isPerfect ? 10 : 5;
          heatDrop = 5.5;
          foldAdd = 1;
        }

        if (isPerfect && nextStreak >= 2) {
          qualityDelta += nextStreak * 4;
          stressDelta -= 2;
        }

        if (prev.heat < heatProfile.workMin) {
          stressDelta += 14;
          qualityDelta -= 5;
        }

        const nextShape = Math.min(100, prev.shapeProgress + shapeGain);
        const nextStress = Math.max(0, Math.min(100, prev.structuralStress + stressDelta));
        const nextQuality = Math.max(0, Math.min(150, prev.qualityScore + qualityDelta));
        const nextHeat = Math.max(10, prev.heat - heatDrop);

        return {
          ...prev,
          shapeProgress: nextShape,
          structuralStress: nextStress,
          qualityScore: nextQuality,
          heat: nextHeat,
          foldFluxCount: prev.foldFluxCount + foldAdd,
          perfectStrikes: prev.perfectStrikes + (isPerfect ? 1 : 0),
          sloppyHits: prev.sloppyHits + (isSloppy ? 1 : 0),
          totalStrikes: prev.totalStrikes + 1,
          comboStreak: nextStreak,
          maxComboStreak: nextMaxStreak,
          anvilFractured: nextStress >= 100,
        };
      });
    },
    [
      session.shapeProgress,
      session.anvilFractured,
      session.heat,
      session.comboStreak,
      heatProfile.workMin,
      primaryMetal.id,
      primaryMetal.primaryAffinity,
      secondaryMetal,
      difficulty.sweetSpotWidth,
      difficulty.sloppyStressMultiplier,
    ]
  );

  // =========================================================================
  // STEP 4: HOLD-TO-QUENCH IMMERSION (70% - 92% PERFECT ZONE)
  // =========================================================================
  const finalizeQuenchAtDepth = useCallback(
    (depth: number) => {
      const clampedDepth = Math.max(0, Math.min(100, depth));
      const isPerfect = clampedDepth >= 70 && clampedDepth <= 92;
      const medium = getQuenchMediumById(session.quenchMediumId);
      const evaluated = evaluateQuenchSubmersion(
        primaryMetal,
        secondaryMetal,
        medium,
        effectiveSmith.keystones.kintsugiDoctrine,
        isPerfect
      );

      if (isPerfect && !evaluated.hairlineFracture) {
        forgeAudio.playCoreSoakReady();
      } else {
        const soundMode = evaluated.kintsugiRescued
          ? 'kintsugi'
          : evaluated.hairlineFracture
          ? 'fracture'
          : evaluated.quenchStress
          ? 'stress'
          : 'clean';
        forgeAudio.playQuenchHiss(soundMode);
      }

      setSubmerging(false);
      setSession((prev) => ({
        ...prev,
        quenchDepth: clampedDepth,
        perfectQuench: isPerfect,
        quenched: true,
        quenchResult: evaluated,
        heat: 15,
      }));
    },
    [
      session.quenchMediumId,
      primaryMetal,
      secondaryMetal,
      effectiveSmith.keystones.kintsugiDoctrine,
    ]
  );

  const handleQuenchHoldStart = useCallback(() => {
    if (session.quenched || submerging) return;
    quenchDepthRef.current = 0;
    setSession((prev) => ({ ...prev, quenchDepth: 0, perfectQuench: false }));
    setSubmerging(true);
    forgeAudio.playQuenchHiss('clean');
  }, [session.quenched, submerging]);

  const handleQuenchHoldEnd = useCallback(() => {
    if (!submerging || session.quenched) return;
    finalizeQuenchAtDepth(Math.max(25, quenchDepthRef.current));
  }, [submerging, session.quenched, finalizeQuenchAtDepth]);

  useEffect(() => {
    if (activeTab !== 'forging' || currentStep !== 4 || !submerging || session.quenched) return;
    const interval = window.setInterval(() => {
      const next = Math.min(100, quenchDepthRef.current + 2.4);
      quenchDepthRef.current = next;
      if (next >= 100) {
        window.clearInterval(interval);
        finalizeQuenchAtDepth(100);
      } else {
        setSession((prev) => ({ ...prev, quenchDepth: next }));
      }
    }, 30);
    return () => window.clearInterval(interval);
  }, [activeTab, currentStep, submerging, session.quenched, finalizeQuenchAtDepth]);

  // =========================================================================
  // FLOW TRANSITIONS (IGNITE DEDUCTS INGOT BUDGET!)
  // =========================================================================
  const handleStartHeating = useCallback(() => {
    if (!canStartForge) {
      forgeAudio.playUiFoley('tick');
      showToast(startBlockedReason ?? 'Tidak bisa memulai tempa.');
      return;
    }

    const deduct = store.deductIngotsForForge(
      primaryMetal.id,
      secondaryMetal?.id ?? null,
      formRule.ingotCost,
      formRule.extraMaterials
    );
    if (!deduct.ok) {
      forgeAudio.playUiFoley('tick');
      showToast(deduct.reason ?? 'Stok Ingot tidak cukup!');
      return;
    }

    forgeAudio.playUiFoley('metal');
    coreSoakChimedRef.current = false;
    setActiveForgeIngotCost(formRule.ingotCost);
    setLatestCompletion(null);
    const initialSession = createInitialStudioSession();
    if (state.freshSketchIds.includes(selection.targetFormId)) {
      initialSession.qualityScore += 10;
      showToast(`✦ FRESH SKETCH BONUS: +10 Quality awal untuk praktek pertama ${preview.targetForm.name}!`);
    }
    setSession(initialSession);
    setDiscipline(createInitialDisciplineState());
    setSelection((prev) => ({
      ...prev,
      coreId: null,
      organicId: null,
      runeIds: [],
    }));
    setStrikeEvent(null);
    setSelectedTech('heavy');
    setCurrentStep(2);
  }, [canStartForge, startBlockedReason, store, primaryMetal.id, secondaryMetal?.id, formRule.ingotCost, formRule.extraMaterials, showToast]);

  const handleReheat = useCallback(() => {
    if (heatProfile.isPointOfNoReturn) return;
    forgeAudio.playUiFoley('tick');
    setSession((prev) => ({ ...prev, reheatCount: prev.reheatCount + 1 }));
    setCurrentStep(2);
  }, [heatProfile.isPointOfNoReturn]);

  const handleHireRelayBench = useCallback(
    (benchId: FinishingBenchId, coinCost: number, manaCost: number, guildName: string) => {
      const paid = store.payRelayFee(coinCost, manaCost);
      if (!paid.ok) {
        forgeAudio.playUiFoley('tick');
        showToast(paid.reason ?? 'Resource tidak cukup untuk Relay Forging.');
        return;
      }
      forgeAudio.playForgeComplete(false, true);
      setDiscipline((prev) => ({
        ...prev,
        relayUnlockedBenches: prev.relayUnlockedBenches.includes(benchId)
          ? prev.relayUnlockedBenches
          : [...prev.relayUnlockedBenches, benchId],
      }));
      showToast(`✦ MULTI-SMITH RELAY: Spesialis ${guildName} siap membantu meja ini!`);
    },
    [store, showToast]
  );

  const handleFinalize = useCallback(() => {
    const forged = finalizeStudioForge(
      effectiveSmith,
      selection,
      session,
      db.metals,
      db.cores,
      db.organics,
      db.catalysts,
      db.runes,
      worldEvent,
      constellationSummary.stats
    );

    if (forged.outcome !== 'SHATTERED_SLAG') {
      const quenchM = getQuenchMediumById(session.quenchMediumId);
      const selectedCoreObj = selection.coreId
        ? db.cores.find((c) => c.id === selection.coreId) ?? null
        : null;
      const selectedOrgObj = selection.organicId
        ? db.organics.find((o) => o.id === selection.organicId) ?? null
        : null;
      const metalManaCap = preview.metrics.metalManaCapacity + quenchM.manaCapBonus;
      const discBonus = computeDisciplineFinishingBonus({
        discipline,
        smith: effectiveSmith,
        primaryMetal,
        core: selectedCoreObj,
        organic: selectedOrgObj,
        runeIds: selection.runeIds,
        metalManaCap,
      });
      const orgEval = evaluateOrganicErgonomics(
        primaryMetal,
        selectedOrgObj,
        discipline.balancePointPct,
        effectiveSmith.race
      );
      const coreEval = evaluateCoreCalibration(
        selectedCoreObj,
        metalManaCap,
        discipline.coreValvePct,
        effectiveSmith.race
      );

      forged.baseEPI = Math.max(10, Math.round(forged.baseEPI * discBonus.epiMultiplier));
      forged.stats.rawDamageOrDefense = Math.max(
        5,
        Math.round(forged.stats.rawDamageOrDefense * discBonus.epiMultiplier)
      );
      forged.stats.durability = Math.max(10, forged.stats.durability + discBonus.durabilityDelta);
      forged.disciplineBadges = discBonus.badges;
      forged.disciplineSellMultiplier = discBonus.sellMultiplier;
      forged.runewordName = discBonus.runeword?.name ?? null;
      forged.intrinsicAffinity = discBonus.derivedAffinity;
      forged.intrinsicAffinityPower = discBonus.derivedAffinityPower;
      forged.disciplineTelemetry = {
        hamonProfile: discipline.hamonProfile,
        edgeBiasPct: discipline.edgeBiasPct,
        isPureSteelZeroMana: discBonus.isPureSteelZeroMana,
        runewordId: discBonus.runeword?.id ?? null,
        runeEtchPrecision: discipline.runeEtchPrecision,
        balancePointPct: discipline.balancePointPct,
        hazardNeeded: orgEval.hazardNeeded,
        hazardSolved: orgEval.hazardSolved,
        coreCalibrationStatus: coreEval.status,
      };
      if (discBonus.runeword) {
        forged.traits = [
          `⚡ Runeword [${discBonus.runeword.name}]: ${discBonus.runeword.effectTitle}`,
          ...forged.traits,
        ];
      }
      if (discBonus.notes.length > 0) {
        forged.notes = [...discBonus.notes, ...forged.notes];
      }
    }

    const summary = store.registerForgedItem(
      forged,
      primaryMetal,
      secondaryMetal,
      activeForgeIngotCost
    );

    forgeAudio.playForgeComplete(
      forged.outcome === 'SHATTERED_SLAG',
      summary.levelsGained > 0 || summary.armoryItem.grade === 'S'
    );
    setActiveArmoryItem(summary.armoryItem);
    setLatestCompletion(summary);
    setCurrentStep(6);
    if (forged.outcome !== 'SHATTERED_SLAG') {
      setRevealShowcaseItemId(summary.armoryItem.id);
    }
  }, [
    effectiveSmith,
    selection,
    session,
    discipline,
    preview.metrics.metalManaCapacity,
    db,
    worldEvent,
    constellationSummary.stats,
    store,
    primaryMetal,
    secondaryMetal,
    activeForgeIngotCost,
  ]);

  const handleForgeNew = useCallback(() => {
    forgeAudio.playUiFoley('tick');
    coreSoakChimedRef.current = false;
    setLatestCompletion(null);
    setSession(createInitialStudioSession());
    setDiscipline(createInitialDisciplineState());
    setStrikeEvent(null);
    setCurrentStep(1);
    setActiveTab('forging');
  }, []);

  const handleOpenEnchantForItem = useCallback((item: ArmoryItem) => {
    setActiveArmoryItem(item);
    setLatestCompletion(null);
    setCurrentStep(6);
    setActiveTab('forging');
  }, []);

  const handleRerollArmoryName = (itemId: string) => {
    const target = state.armory.find((a) => a.id === itemId);
    if (!target) return;
    const r = target.result;
    const form = getItemFormById(r.snapshot.formId);
    const m1 = db.metals.find((m) => m.id === r.snapshot.primaryMetalId) ?? db.metals[0];
    const m2 = r.snapshot.secondaryMetalId
      ? db.metals.find((m) => m.id === r.snapshot.secondaryMetalId) ?? null
      : null;
    const core = r.snapshot.coreId
      ? db.cores.find((c) => c.id === r.snapshot.coreId) ?? null
      : null;

    const nextName = generateItemName({
      form,
      primaryMetal: m1,
      secondaryMetal: m2,
      core,
      isAnomaly: r.outcome === 'ANOMALY_ALLOY',
      isKintsugi: r.outcome === 'KINTSUGI_FORGED',
      isSlag: r.outcome === 'SHATTERED_SLAG',
      rarityTier: r.rarity,
      isUnique1of1: r.isUnique1of1,
      previousName: r.name,
    });
    store.renameArmoryItem(itemId, nextName);
  };

  // =========================================================================
  // GLOBAL HOTKEYS ([ESC] Settings, [H] Hide UI, [1-7] Locations, Forge ARPG)
  // =========================================================================
  useEffect(() => {
    const NAV_ORDER: NavTabId[] = [
      'home',
      'mining',
      'smelting',
      'forging',
      'shop',
      'constellation',
      'quests',
    ];

    const onKeyDown = (e: KeyboardEvent) => {
      if (revealShowcaseItemId || storyModal.open) return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      // Global [ESC]: Pop top screen on Stack / Exit Cinema Mode / Push Settings Drawer
      if (e.code === 'Escape' && !e.repeat) {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        if (screenStack.hasOverlay) {
          screenStack.popScreen();
        } else if (cinemaMode) {
          setCinemaMode(false);
        } else {
          screenStack.pushScreen('settings');
        }
        return;
      }

      if (screenStack.hasOverlay) return;

      // Global Cinema Mode / Hide All UI toggle [H]
      if (e.code === 'KeyH' && !e.repeat) {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        setCinemaMode((v) => !v);
        return;
      }

      // Global Story Journal / Dialogue toggle [J]
      if (e.code === 'KeyJ' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        handleOpenCurrentStory();
        return;
      }

      // Global Fullscreen toggle [F]
      if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        handleToggleFullscreen();
        return;
      }

      if (cinemaMode) return;

      // Instant Room Switching [1-7] (disabled only during active Anvil/Quench digit keys)
      const isForgeDigitBusy =
        activeTab === 'forging' && (currentStep === 3 || currentStep === 4);
      if (
        !isForgeDigitBusy &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        /^Digit[1-7]$/.test(e.code)
      ) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        const targetTab = NAV_ORDER[idx];
        if (targetTab) {
          e.preventDefault();
          forgeAudio.playUiFoley('tick');
          setActiveTab(targetTab);
          return;
        }
      }

      if (activeTab !== 'forging') return;

      if (currentStep === 1 && e.code === 'Enter') {
        e.preventDefault();
        handleStartHeating();
        return;
      }

      if (currentStep === 2) {
        if (e.code === 'Space' && !e.repeat) {
          e.preventDefault();
          setIsHoldingBellows(true);
          handlePumpTap();
        } else if (e.code === 'Enter' && !session.furnaceBurned && session.heat >= heatProfile.workMin) {
          e.preventDefault();
          goToStep(3);
        }
        return;
      }

      if (currentStep === 3) {
        const done = session.shapeProgress >= 100 || session.anvilFractured;
        if (e.code === 'Digit1' && !e.repeat) {
          e.preventDefault();
          executeAnvilStrike('heavy');
        } else if (e.code === 'Digit2' && !e.repeat) {
          e.preventDefault();
          executeAnvilStrike('precision');
        } else if (e.code === 'Digit3' && !e.repeat && secondaryMetal) {
          e.preventDefault();
          executeAnvilStrike('fold');
        } else if (e.code === 'KeyR' && !e.repeat && !heatProfile.isPointOfNoReturn && !done) {
          e.preventDefault();
          handleReheat();
        } else if (e.code === 'Space' && !e.repeat && !done) {
          e.preventDefault();
          const fallbackTech: AnvilTechnique =
            selectedTech === 'heavy' && session.heat < heatProfile.workMin
              ? 'precision'
              : selectedTech;
          executeAnvilStrike(fallbackTech);
        } else if (e.code === 'Enter' && done) {
          e.preventDefault();
          goToStep(4);
        }
        return;
      }

      if (currentStep === 4) {
        if (!session.quenched && ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(e.code)) {
          const idx = Number(e.code.replace('Digit', '')) - 1;
          const m = QUENCH_MEDIA[idx];
          if (m) setSession((prev) => ({ ...prev, quenchMediumId: m.id }));
        } else if (e.code === 'Space' && !e.repeat && !session.quenched) {
          e.preventDefault();
          handleQuenchHoldStart();
        } else if (e.code === 'Enter' && session.quenched) {
          e.preventDefault();
          goToStep(5);
        }
        return;
      }

      if (currentStep === 5 && e.code === 'Enter') {
        e.preventDefault();
        handleFinalize();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsHoldingBellows(false);
        if (activeTab === 'forging' && currentStep === 4 && submerging && !session.quenched) {
          handleQuenchHoldEnd();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    revealShowcaseItemId,
    storyModal.open,
    handleOpenCurrentStory,
    screenStack,
    cinemaMode,
    activeTab,
    currentStep,
    session,
    heatProfile.workMin,
    heatProfile.isPointOfNoReturn,
    secondaryMetal,
    selectedTech,
    submerging,
    handleStartHeating,
    handlePumpTap,
    executeAnvilStrike,
    handleReheat,
    handleQuenchHoldStart,
    handleQuenchHoldEnd,
    handleFinalize,
    goToStep,
  ]);

  const handleApplyPreset = (preset: StudioPreset) => {
    coreSoakChimedRef.current = false;
    store.updateSmith(preset.smith);
    if (preset.smith.level > 15 && !state.sandboxUnlockAll) {
      store.toggleSandboxMode();
    }
    setSelection(preset.selection);
    setSession(createInitialStudioSession());
    setStrikeEvent(null);
    setLatestCompletion(null);
    setCurrentStep(1);
    setActiveTab('forging');
  };

  const handleSelectQuench = (id: QuenchMediumId) => {
    if (session.quenched) return;
    setSession((prev) => ({ ...prev, quenchMediumId: id }));
  };

  // Circular Dial Button Dispatch per Forge Step
  const handleDialClick = () => {
    if (currentStep === 1) handleStartHeating();
    else if (currentStep === 3) {
      const done = session.shapeProgress >= 100 || session.anvilFractured;
      if (done) goToStep(4);
      else
        executeAnvilStrike(
          selectedTech === 'heavy' && session.heat < heatProfile.workMin ? 'precision' : selectedTech
        );
    } else if (currentStep === 4 && session.quenched) {
      goToStep(5);
    } else if (currentStep === 5) {
      handleFinalize();
    }
  };

  // Map Navigation Tab -> Dynamic SceneDirector Backdrop & Actor Status
  const activeScene: SceneId =
    activeTab === 'home' || activeTab === 'constellation'
      ? 'home'
      : activeTab === 'mining'
      ? 'mining'
      : activeTab === 'smelting'
      ? 'smelting'
      : activeTab === 'forging'
      ? 'forging'
      : 'shop';

  const showActor =
    showAvatar &&
    (cinemaMode ||
      activeTab === 'home' ||
      activeTab === 'mining' ||
      activeTab === 'smelting' ||
      activeTab === 'shop' ||
      (activeTab === 'forging' && (currentStep === 1 || currentStep === 2)));

  const actorStatus = useMemo<{
    text: string;
    kind: 'home' | 'mining' | 'smelting' | 'forging' | 'shop' | 'buff';
  }>(() => {
    if (activeScene === 'home') {
      if (state.stamina < state.maxStamina) {
        return { text: `${state.timeOfDay.toUpperCase()} · Hearth Warmth`, kind: 'home' };
      }
      if (state.steadyHandBuff) {
        return { text: 'Steady Hand Active', kind: 'buff' };
      }
      return { text: 'Hearth Sanctuary · Spiced Ale', kind: 'home' };
    }
    if (activeScene === 'mining') {
      return {
        text: state.autoMineEnabled ? 'Auto-Mining Active...' : `Pickaxe Tier ${state.equippedPickaxeTier}`,
        kind: 'mining',
      };
    }
    if (activeScene === 'smelting') {
      return {
        text: totalSmeltRemaining > 0 ? `Smelting ${totalSmeltRemaining} Ingots...` : 'Crucible Ready',
        kind: 'smelting',
      };
    }
    if (activeScene === 'forging') {
      return {
        text:
          currentStep === 2
            ? `Furnace ${Math.round(session.heat)}%`
            : currentStep === 4
            ? 'Quenching Blade...'
            : 'Ready at the Anvil',
        kind: 'forging',
      };
    }
    return {
      text: listedArmoryCount > 0 ? `Shelf: ${listedArmoryCount} Listed` : 'Awaiting Customers',
      kind: 'shop',
    };
  }, [
    activeScene,
    state.stamina,
    state.maxStamina,
    state.steadyHandBuff,
    state.autoMineEnabled,
    state.equippedPickaxeTier,
    totalSmeltRemaining,
    currentStep,
    session.heat,
    listedArmoryCount,
  ]);

  return (
    <div className="forge-cursor-zone h-screen w-screen overflow-hidden relative flex bg-[#120d0a] text-[#f3e5cc]">
      {/* DYNAMIC SCENE DIRECTOR (1 ACTIVE VIDEO + DYNAMIC PER-ZONE MINING BGs + CENTERED HERO BLACKSMITH) */}
      <SceneDirector
        activeScene={activeScene}
        activeRace={effectiveSmith.race}
        activeMiningZoneId={selectedMiningZoneId}
        showActor={showActor}
        actorActionPulseId={actorActionPulseId}
        actorStatusText={actorStatus.text}
        actorStatusKind={actorStatus.kind}
        cinemaMode={cinemaMode}
        actorStageOffset="center"
        forgeStep={activeTab === 'forging' ? currentStep : 1}
        heat={session.heat}
        burnLimit={heatProfile.burnLimit}
        burned={session.furnaceBurned}
        coreSoak={session.coreSoak}
        bellowsPulseId={bellowsPulseId}
        isHoldingBellows={isHoldingBellows}
        strikeEvent={strikeEvent}
        structuralStress={session.structuralStress}
        comboStreak={session.comboStreak}
        anvilFractured={session.anvilFractured}
        kintsugiActive={effectiveSmith.keystones.kintsugiDoctrine}
        quenchMediumId={session.quenchMediumId}
        submerging={submerging}
        quenched={session.quenched}
        kintsugiRescued={Boolean(session.quenchResult?.kintsugiRescued)}
      />

      {/* CINEMA MODE RESTORE HUD & FULLSCREEN CONTROLS */}
      {cinemaMode && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
          <RuneterraButton
            variant="obsidian"
            size="sm"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              handleToggleFullscreen();
            }}
          >
            <span>{isFullscreen ? 'EXIT FULLSCREEN [F]' : 'FULLSCREEN [F]'}</span>
          </RuneterraButton>
          <RuneterraButton
            variant="obsidian"
            size="sm"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              setCinemaMode(false);
            }}
          >
            <span>SHOW HUD [H]</span>
          </RuneterraButton>
        </div>
      )}

      {/* 1. COMPACT 62PX LEFT VERTICAL NAVIGATION RAIL (Matches Global Reference!) */}
      {!cinemaMode && (
        <CompactLeftRail
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          unspentSkillPoints={unspentForgePoints}
          readyQuestCount={deliverableQuestCount}
          shopListedCount={listedArmoryCount}
          smeltQueueCount={totalSmeltRemaining}
          homeDraftBadgeCount={state.ownedScrollIds.length + (state.sketchInsight >= 20 ? 1 : 0)}
        />
      )}

      {/* 2. RIGHT WORKSPACE COLUMN (SINGLE 46PX TOP RIBBON + COMPACT 3-ZONE STAGE) */}
      {!cinemaMode && (
        <div className="relative z-10 flex-1 min-w-0 h-full flex flex-col overflow-hidden">
          <CompactTopRibbon
            activeTab={activeTab}
            forgeStep={currentStep}
            level={effectiveSmith.level}
            rankTitle={preview.rank.name}
            xpInLevel={state.xpInLevel}
            xpForNextLevel={xpForNextLevel}
            stamina={state.stamina}
            maxStamina={state.maxStamina}
            coins={state.coins}
            manaStones={state.manaStones}
            day={state.day}
            timeOfDay={state.timeOfDay}
            sandboxUnlockAll={state.sandboxUnlockAll}
            steadyHandBuff={state.steadyHandBuff}
            marketTrend={marketTrend}
            worldEvent={worldEvent}
            muted={isMuted}
            onToggleMute={handleToggleMute}
            onAdvanceDay={() => store.advanceDay()}
            onOpenProfile={() => screenStack.pushScreen('profile')}
            onOpenSettings={() => screenStack.pushScreen('settings')}
            onToggleHideHud={() => setCinemaMode(true)}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            storyBadgeCode={activeStoryChapter.chapterCode}
            storyHighlight={isActiveStoryUnseen || isActiveStoryClaimable}
            onOpenStory={handleOpenCurrentStory}
          />

          {/* OPTIONAL GUIDED OBJECTIVE BAR (Off by default for clean ceiling; toggleable in Settings) */}
          {showCompass && (
            <div className="w-full flex justify-center px-3 pb-1 shrink-0">
              <GuidedObjectiveBar
                visible={showCompass}
                state={state}
                activeTab={activeTab}
                deliverableQuestCount={deliverableQuestCount}
                onNavigate={setActiveTab}
                onOpenProfile={() => screenStack.pushScreen('profile')}
                onDismiss={() => setShowCompass(false)}
              />
            </div>
          )}

          {/* FLOATING DAY ADVANCE REPORT BANNER */}
          {lastDayReport && (
            <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[min(860px,calc(100vw-80px))] animate-step-enter">
              <RuneterraPanel accent="gold">
                <div className="px-3 py-1.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-display text-[#f6dfaa] uppercase tracking-wider">
                      ✦ DAY {lastDayReport.newDay} STARTED
                    </strong>
                    <RuneterraKeywordPill tone={lastDayReport.rationedCharcoal ? 'amber' : 'teal'}>
                      {lastDayReport.rationedCharcoal
                        ? `DAWN · STM ${Math.round(state.maxStamina * 0.75)}/${state.maxStamina} (BARA HEMAT)`
                        : `DAWN · STAMINA ${state.maxStamina}/${state.maxStamina}`}
                    </RuneterraKeywordPill>
                    {lastDayReport.soldItemsCount > 0 ? (
                      <RuneterraKeywordPill tone="gold">
                        SOLD {lastDayReport.soldItemsCount} (+{lastDayReport.soldCoinsEarned}C)
                      </RuneterraKeywordPill>
                    ) : (
                      <RuneterraKeywordPill tone="neutral">NO SHELF SALES</RuneterraKeywordPill>
                    )}
                    <RuneterraKeywordPill tone={lastDayReport.upkeepPaid > 0 ? 'danger' : 'teal'}>
                      {lastDayReport.upkeepPaid > 0
                        ? `UPKEEP -${lastDayReport.upkeepPaid}C`
                        : 'UPKEEP 0C (SUBSIDI)'}
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="teal">MERCHANT RESTOCKED</RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="amber">
                      TREND: {lastDayReport.newTrendName}
                    </RuneterraKeywordPill>
                  </div>
                  <button
                    type="button"
                    onClick={store.dismissDayReport}
                    aria-label="Tutup laporan harian"
                    className="w-6 h-6 flex items-center justify-center text-[#aba08c] hover:text-[#f6dfaa] font-bold text-base leading-none"
                  >
                    ×
                  </button>
                </div>
              </RuneterraPanel>
            </div>
          )}

          {/* FLOATING TOAST NOTIFICATION */}
          {toastMsg && (
            <div className="pointer-events-none fixed left-1/2 top-16 -translate-x-1/2 z-50 animate-step-enter">
              <RuneterraTooltip>{toastMsg}</RuneterraTooltip>
            </div>
          )}

          {/* MAIN STAGE BODY (ALL 5 SCENES SHARE UNIFIED GameSceneShell!) */}
          <div className="relative flex-1 min-h-0 overflow-hidden">
            {activeTab === 'home' && (
              <HomeView
                unspentForgePoints={unspentForgePoints}
                onOpenProfile={() => screenStack.pushScreen('profile')}
                onActorPulse={bumpActorPulse}
              />
            )}

            {activeTab === 'mining' && (
              <MiningView
                selectedZoneId={selectedMiningZoneId}
                onSelectZone={setSelectedMiningZoneId}
                onGoToForge={() => setActiveTab('forging')}
                onGoToSmelting={() => setActiveTab('smelting')}
                onMinePulse={bumpActorPulse}
                autoMineLogs={autoMineLogs}
              />
            )}

            {activeTab === 'smelting' && (
              <SmeltingView
                metals={db.metals}
                onGoToForge={() => setActiveTab('forging')}
                onGoToMining={() => setActiveTab('mining')}
                onSmeltPulse={bumpActorPulse}
              />
            )}

            {activeTab === 'forging' && (
              <GameSceneShell
                leftPanel={
                  <ForgeBlueprintPanel
                    metals={db.metals}
                    catalysts={db.catalysts}
                    selection={selection}
                    preview={preview}
                    onChange={setSelection}
                    onGoToHomeDrafting={() => setActiveTab('home')}
                  />
                }
                hideLeftPanel={currentStep > 1}
                hideRightColumn={currentStep === 6}
                rightInspector={
                  <ForgeInspectorCard
                    currentStep={currentStep}
                    primaryMetal={primaryMetal}
                    secondaryMetal={secondaryMetal}
                    preview={preview}
                    heatProfile={heatProfile}
                    difficulty={difficulty}
                    session={session}
                    onMoveToAnvil={() => goToStep(3)}
                  />
                }
                rightDial={
                  <ForgeDialControl
                    currentStep={currentStep}
                    primaryMetal={primaryMetal}
                    preview={preview}
                    session={session}
                    canStartForge={canStartForge}
                    isHoldingBellows={isHoldingBellows}
                    submerging={submerging}
                    onDialPrimaryClick={handleDialClick}
                    onDialPointerDown={
                      currentStep === 2
                        ? () => {
                            setIsHoldingBellows(true);
                            handlePumpTap();
                          }
                        : currentStep === 4 && !session.quenched
                        ? handleQuenchHoldStart
                        : undefined
                    }
                    onDialPointerUp={
                      currentStep === 2
                        ? () => setIsHoldingBellows(false)
                        : currentStep === 4 && !session.quenched
                        ? handleQuenchHoldEnd
                        : undefined
                    }
                    onDialPointerLeave={
                      currentStep === 2
                        ? () => setIsHoldingBellows(false)
                        : currentStep === 4 && submerging && !session.quenched
                        ? handleQuenchHoldEnd
                        : undefined
                    }
                  />
                }
                centerContent={
                  currentStep === 6 ? (
                    <ResourceEnchantPanel
                      armoryItem={activeArmoryItem}
                      completion={latestCompletion}
                      metals={db.metals}
                      onRerollName={handleRerollArmoryName}
                      onOpenShowcase={(itemId) => setRevealShowcaseItemId(itemId)}
                      onForgeNew={handleForgeNew}
                      onGoToMarket={() => setActiveTab('shop')}
                      onGoToQuests={() => setActiveTab('quests')}
                    />
                  ) : (
                    <CenterStageOverlay
                      currentStep={currentStep}
                      smith={effectiveSmith}
                      allocatedNodeIds={state.constellation.allocatedNodeIds}
                      sandboxUnlockAll={state.sandboxUnlockAll}
                      coins={state.coins}
                      manaStones={state.manaStones}
                      primaryMetal={primaryMetal}
                      secondaryMetal={secondaryMetal}
                      cores={db.cores}
                      organics={db.organics}
                      runes={db.runes}
                      selection={selection}
                      preview={preview}
                      session={session}
                      strikeEvent={strikeEvent}
                      discipline={discipline}
                      onChangeSelection={setSelection}
                      onChangeDiscipline={setDiscipline}
                      onHireRelayBench={handleHireRelayBench}
                    />
                  )
                }
                bottomCenterContent={
                  <BottomArpgBar
                    currentStep={currentStep}
                    smith={effectiveSmith}
                    primaryMetal={primaryMetal}
                    secondaryMetal={secondaryMetal}
                    preview={preview}
                    heatProfile={heatProfile}
                    difficulty={difficulty}
                    session={session}
                    onResetBurnedIngot={() => {
                      coreSoakChimedRef.current = false;
                      setSession((prev) => ({
                        ...prev,
                        heat: 14,
                        peakHeat: 14,
                        coreSoak: 0,
                        furnaceBurned: false,
                        furnaceBurnDetail: null,
                      }));
                    }}
                    needlePos={needlePos}
                    isHitStopped={isHitStopped}
                    selectedTech={selectedTech}
                    onSelectAndStrike={executeAnvilStrike}
                    onReheat={handleReheat}
                    onSelectQuench={handleSelectQuench}
                    onBackToBlueprint={() => goToStep(1)}
                    onFinalize={handleFinalize}
                  />
                }
              />
            )}

            {activeTab === 'shop' && (
              <MarketInventoryView
                metals={db.metals}
                onOpenEnchantForItem={handleOpenEnchantForItem}
                onOpenShowcase={(itemId) => setRevealShowcaseItemId(itemId)}
                onGoToForge={() => setActiveTab('forging')}
                onGoToHome={() => setActiveTab('home')}
                recentCustomerSale={recentCustomerSale}
              />
            )}

            {activeTab === 'constellation' && (
              <ConstellationModal
                isOpen
                embedded
                race={state.smith.race}
                maxForgePoints={state.smith.level}
                build={state.constellation}
                onChangeBuild={store.setConstellation}
                onChangeRace={store.changeRace}
                onClose={() => setActiveTab('forging')}
              />
            )}

            {activeTab === 'quests' && (
              <QuestsView
                legendaryNpcs={db.legendaryNpcs}
                onGoToForge={() => setActiveTab('forging')}
                onOpenStoryScene={openStoryScene}
                onNavigateRoom={(room) => setActiveTab(room)}
              />
            )}
          </div>
        </div>
      )}

      {/* INTERACTIVE 5-ACT STORY MODE DIALOGUE & NARRATION MODAL [J] */}
      {(() => {
        const modalChapter = getStoryChapterById(storyModal.chapterId);
        const modalEval = evaluateStoryObjective(modalChapter, storyObjectiveSnap);
        const existingChoiceId = modalChapter.choice
          ? state.story.choices[modalChapter.choice.choiceKey]
          : undefined;
        return (
          <StoryDialogueModal
            open={storyModal.open}
            mode={storyModal.mode}
            chapter={modalChapter}
            playerRace={effectiveSmith.race}
            objectiveEval={modalEval}
            existingChoiceId={existingChoiceId}
            endingUnlocked={state.story.endingUnlocked}
            onClose={() => setStoryModal((prev) => ({ ...prev, open: false }))}
            onIntroFinished={(cid) => store.markStoryIntroSeen(cid)}
            onSelectChoice={(choiceKey, opt) => {
              store.applyStoryChoice(choiceKey, opt.id, opt.effect);
              showToast(`✦ Decision recorded: ${opt.label}`);
            }}
            onClaimCompletion={(cid) => {
              const res = store.completeStoryChapter(cid);
              if (res.ok) {
                const ch = getStoryChapterById(cid);
                showToast(`✦ Chapter ${ch.chapterCode} Complete! ${ch.reward.summary}`);
              }
              if (res.nextChapterId) {
                setStoryModal({ open: true, chapterId: res.nextChapterId, mode: 'intro' });
              } else {
                setStoryModal((prev) => ({ ...prev, open: false }));
              }
            }}
            onNavigateHint={(room) => setActiveTab(room)}
          />
        );
      })()}

      {/* CINEMATIC CLOSE-UP WEAPON REVEAL CEREMONY (Overhaul V2 Gelombang 2) */}
      <WeaponRevealShowcase
        item={
          revealShowcaseItemId
            ? state.armory.find((a) => a.id === revealShowcaseItemId) ?? activeArmoryItem
            : null
        }
        completion={
          latestCompletion?.armoryItem.id === revealShowcaseItemId ? latestCompletion : null
        }
        onRerollName={handleRerollArmoryName}
        onContinueToAltar={() => setRevealShowcaseItemId(null)}
        onForgeNew={() => {
          setRevealShowcaseItemId(null);
          handleForgeNew();
        }}
      />

      {/* UNIFIED SETTINGS, AUDIO MIXER, AVATAR TOGGLE & SHORTCUTS DRAWER [ESC] */}
      <SettingsDrawerModal
        open={settingsOpen}
        activeTab={activeTab}
        isMuted={isMuted}
        showAvatar={showAvatar}
        showCompass={showCompass}
        sandboxUnlockAll={state.sandboxUnlockAll}
        onClose={() => screenStack.closeScreen('settings')}
        onToggleMute={handleToggleMute}
        onToggleAvatar={() => {
          setShowAvatar((prev) => {
            const next = !prev;
            try {
              window.localStorage.setItem('khorvael_pref_avatar', next ? '1' : '0');
            } catch {
              // ignore
            }
            return next;
          });
        }}
        onToggleCompass={() => setShowCompass((v) => !v)}
        onToggleCinemaMode={() => setCinemaMode((v) => !v)}
        onToggleSandbox={store.toggleSandboxMode}
        onOpenProfile={() => screenStack.pushScreen('profile')}
      />

      {/* BLACKSMITH PROFILE, SCENARIO PRESETS & SAVE RESET DRAWER */}
      <ProfileDrawerModal
        isOpen={profileOpen}
        config={state.smith}
        rank={preview.rank}
        presets={STUDIO_PRESETS}
        onClose={() => screenStack.closeScreen('profile')}
        onChange={store.updateSmith}
        onApplyPreset={handleApplyPreset}
        onResetSave={() => {
          store.resetSave();
          setSelection(DEFAULT_SELECTION);
          setActiveArmoryItem(null);
          setLatestCompletion(null);
          setAutoMineLogs([]);
          setRecentCustomerSale(null);
          setCurrentStep(1);
          setActiveTab('home');
          showToast('Save data reset to Level 1 Apprentice!');
        }}
      />
    </div>
  );
};

export default App;
