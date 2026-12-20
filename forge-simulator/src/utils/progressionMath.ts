import type {
  BlacksmithConfig,
  ForgedItemResult,
  MetalEntry,
  RarityTier,
} from '../types/forge';
import type { WorldEventDef } from '../data/worldEvents';

/**
 * Deterministic XP required to go from `level` to `level + 1`.
 * Smooth RPG curve from Level 1 (81 XP) through Mid-Game Lvl 16–50 (~245–540 XP) up to Level 99.
 */
export function getXpForNextLevel(level: number): number {
  const clamped = Math.max(1, Math.min(99, Math.floor(level)));
  return Math.round(70 + clamped * 9 + Math.pow(clamped, 1.28) * 1.02);
}

export interface ForgeXpBreakdown {
  totalXp: number;
  precisionXp: number;
  insightXp: number;
  diminishingFactor: number;
  summary: string;
}

/**
 * Computes Precision XP + Discipline Engineering XP + Insight-from-Failure XP with Diminishing Returns
 * when forging metals far below the Blacksmith's current level.
 */
export function calculateForgeXp(
  result: ForgedItemResult,
  primaryMetal: MetalEntry,
  secondaryMetal: MetalEntry | null,
  smithLevel: number,
  worldEvent: WorldEventDef,
  ingotCost = 4
): ForgeXpBreakdown {
  const maxMetalLevel = Math.max(primaryMetal.forgingLevel, secondaryMetal?.forgingLevel ?? 0);
  const maxTier = Math.max(primaryMetal.thermalTier, secondaryMetal?.thermalTier ?? 1);

  // Diminishing Returns rule: if smith is > 15 levels above metal forgingLevel, XP scales down cleanly
  const overLevel = Math.max(0, smithLevel - maxMetalLevel);
  const diminishingFactor =
    overLevel <= 15
      ? 1.0
      : overLevel <= 30
      ? 0.68
      : overLevel <= 50
      ? 0.38
      : 0.22;

  const ingotScaleBonus = Math.min(48, Math.max(0, (ingotCost - 2) * 3));
  const baseTierXp = maxTier * 34 + Math.round(maxMetalLevel * 0.95) + ingotScaleBonus;
  const telemetry = result.studioTelemetry;

  let precisionXp = 0;
  let insightXp = 0;

  if (result.outcome === 'SHATTERED_SLAG') {
    // Insight from Failure XP (guarantees players always learn from failures!)
    insightXp = Math.round(baseTierXp * 0.48);
  } else {
    const qualityBonus = Math.round(((telemetry?.qualityScore ?? 60) / 100) * 26);
    const perfectBonus = (telemetry?.perfectStrikes ?? 0) * 5;
    const soakBonus = (telemetry?.coreSoak ?? 0) >= 100 ? 20 : 0;
    const streakBonus =
      (telemetry?.maxComboStreak ?? 0) >= 3 ? (telemetry?.maxComboStreak ?? 0) * 6 : 0;
    const disciplineBenchBonus = Math.min(36, (result.disciplineBadges?.length ?? 0) * 12);
    const outcomeBonus =
      result.outcome === 'ANOMALY_ALLOY'
        ? 55
        : result.outcome === 'KINTSUGI_FORGED'
        ? 42
        : 0;

    precisionXp =
      baseTierXp +
      qualityBonus +
      perfectBonus +
      soakBonus +
      streakBonus +
      disciplineBenchBonus +
      outcomeBonus;
    if (result.diagnostics.length > 0) {
      insightXp = 14;
    }
  }

  const rawTotal = (precisionXp + insightXp) * diminishingFactor * worldEvent.xpMultiplier;
  const totalXp = Math.max(10, Math.round(rawTotal));

  const summary =
    result.outcome === 'SHATTERED_SLAG'
      ? `Insight from Failure (+${totalXp} XP)`
      : diminishingFactor < 1
      ? `Precision XP ×${Math.round(diminishingFactor * 100)}% Diminishing (+${totalXp} XP)`
      : `Precision & Mastery (+${totalXp} XP)`;

  return {
    totalXp,
    precisionXp: Math.round(precisionXp * diminishingFactor),
    insightXp: Math.round(insightXp * diminishingFactor),
    diminishingFactor,
    summary,
  };
}

export interface LevelUpResult {
  nextSmith: BlacksmithConfig;
  nextXpInLevel: number;
  levelsGained: number;
  tcGained: number;
}

/**
 * Applies earned XP to current XP pool & automatically levels up the Blacksmith (up to Level 100).
 * Each Level-Up grants +1 Thermal Control (up to 100).
 */
export function applyXpGain(
  smith: BlacksmithConfig,
  currentXpInLevel: number,
  xpDelta: number
): LevelUpResult {
  let level = smith.level;
  let xpPool = Math.max(0, currentXpInLevel + Math.max(0, Math.round(xpDelta)));
  let levelsGained = 0;

  while (level < 100) {
    const needed = getXpForNextLevel(level);
    if (xpPool >= needed) {
      xpPool -= needed;
      level += 1;
      levelsGained += 1;
    } else {
      break;
    }
  }

  if (level >= 100) {
    xpPool = 0;
  }

  const tcGained = Math.min(100 - smith.thermalControl, levelsGained);
  const nextSmith: BlacksmithConfig =
    levelsGained > 0
      ? {
          ...smith,
          level,
          thermalControl: Math.min(100, smith.thermalControl + levelsGained),
        }
      : smith;

  return {
    nextSmith,
    nextXpInLevel: xpPool,
    levelsGained,
    tcGained,
  };
}

const RARITY_COIN_MULT: Record<RarityTier, number> = {
  Normal: 1.0,
  Uncommon: 1.2,
  Rare: 1.5,
  Epic: 2.3,
  Legendary: 3.6,
  Mythos: 5.2,
  Godly: 8.0,
  Cosmic: 12.0,
};

/**
 * Deterministic Guild Appraisal Value (Coins) for selling forged items or salvaging Slag.
 */
export function calculateItemSellValue(
  item: ForgedItemResult,
  worldEvent?: WorldEventDef
): number {
  const eventMult = worldEvent?.coinMultiplier ?? 1.0;

  if (item.outcome === 'SHATTERED_SLAG') {
    const tierEst = Math.max(1, item.metrics.organicHeatTier || 1);
    return Math.max(15, Math.round((20 + tierEst * 15) * eventMult));
  }

  const rarityMult = RARITY_COIN_MULT[item.rarity] ?? 1.0;
  const outcomeMult =
    item.outcome === 'ANOMALY_ALLOY'
      ? 1.45
      : item.outcome === 'KINTSUGI_FORGED'
      ? 1.3
      : item.outcome === 'UNSTABLE_BLEND'
      ? 0.8
      : 1.0;

  const qualityMult = 1 + Math.max(0, (item.studioTelemetry?.qualityScore ?? 60) - 50) * 0.005;
  const baseValue = item.baseEPI * 0.65 * rarityMult * outcomeMult * qualityMult * eventMult;
  return Math.max(35, Math.round(baseValue));
}

export const HAMMER_UPGRADE_COSTS: Record<number, { cost: number; name: string; desc: string }> = {
  2: {
    cost: 280,
    name: 'Tempered Steel Cross-Peen (T2)',
    desc: 'Menghilangkan Tool Degradation pada seluruh logam T1–T2.',
  },
  3: {
    cost: 680,
    name: 'Mythril Harmonic Hammer (T3)',
    desc: 'Menangani logam T3 (Magmaite, Froststeel, Bloodstone) tanpa penyok.',
  },
  4: {
    cost: 1600,
    name: 'Adamantite-Core Power Hammer (T4)',
    desc: 'Wajib untuk menempa logam T4 (Solarite, Adamantite, Thalassite) tanpa Tool Wear.',
  },
  5: {
    cost: 3800,
    name: 'Valkor’s Star-Anvil Maul (T5)',
    desc: 'Palu puncak Forge-Ascendant; 0% Tool Degradation bahkan untuk Voidsteel & Primordial Ore.',
  },
};

export function getThermalTrainingCost(currentTc: number): number {
  return Math.round(140 + Math.max(0, currentTc - 40) * 14);
}
