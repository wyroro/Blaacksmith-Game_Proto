import type { ForgedItemResult, MetalEntry } from '../types/forge';
import {
  getAffinityStoneIconUrl,
  getCraftComponentIconUrl,
  getFormIconUrl,
} from '../utils/assetIcons';

// ============================================================================
// 1. GATED MASTERY & INGOT BUDGET RULES
// ============================================================================
export type ProgressionTierRank = 1 | 2 | 3;

export type CraftComponentId =
  | 'ironwood'
  | 'boar_leather'
  | 'pine_oil'
  | 'ember_bark'
  | 'wyvern_sinew'
  | 'dragonbone';

export interface CraftComponentDef {
  id: CraftComponentId;
  name: string;
  shortName: string;
  category: 'Flora' | 'Fauna' | 'Catalyst';
  tier: 1 | 2 | 3;
  coinValue: number;
  iconUrl: string;
  sourceHint: string;
}

export const CRAFT_COMPONENTS: CraftComponentDef[] = [
  {
    id: 'ironwood',
    name: 'Ironwood Timber',
    shortName: 'Ironwood',
    category: 'Flora',
    tier: 1,
    coinValue: 10,
    iconUrl: getCraftComponentIconUrl('ironwood'),
    sourceHint: 'T1 Mining or Shop Merchant',
  },
  {
    id: 'boar_leather',
    name: 'Dire-Boar Leather',
    shortName: 'Boar Leather',
    category: 'Fauna',
    tier: 1,
    coinValue: 12,
    iconUrl: getCraftComponentIconUrl('boar_leather'),
    sourceHint: 'T1 Mining, Proving Grounds, or Merchant',
  },
  {
    id: 'pine_oil',
    name: 'Pine-Resin Oil',
    shortName: 'Pine Oil',
    category: 'Catalyst',
    tier: 1,
    coinValue: 14,
    iconUrl: getCraftComponentIconUrl('pine_oil'),
    sourceHint: 'T1–T2 Mining or Shop Merchant',
  },
  {
    id: 'ember_bark',
    name: 'Ember-Bark',
    shortName: 'Ember-Bark',
    category: 'Flora',
    tier: 2,
    coinValue: 26,
    iconUrl: getCraftComponentIconUrl('ember_bark'),
    sourceHint: 'T2–T3 Mining (Basalt / Caldera) or Merchant',
  },
  {
    id: 'wyvern_sinew',
    name: 'Wyvern Sinew',
    shortName: 'Wyvern Sinew',
    category: 'Fauna',
    tier: 2,
    coinValue: 32,
    iconUrl: getCraftComponentIconUrl('wyvern_sinew'),
    sourceHint: 'T2–T3 Mining, Proving Grounds T2+, or Merchant',
  },
  {
    id: 'dragonbone',
    name: 'Ancient Dragonbone',
    shortName: 'Dragonbone',
    category: 'Fauna',
    tier: 3,
    coinValue: 68,
    iconUrl: getCraftComponentIconUrl('dragonbone'),
    sourceHint: 'T3–T5 Mining, Proving Grounds T3+, or Merchant',
  },
];

export function getCraftComponentById(id: CraftComponentId): CraftComponentDef {
  return CRAFT_COMPONENTS.find((c) => c.id === id) ?? CRAFT_COMPONENTS[0];
}

export interface BlueprintComponentReq {
  componentId: CraftComponentId;
  amount: number;
}

export interface BlueprintEconomyRule {
  formId: string;
  ingotCost: number;
  requiredLevel: number;
  formMultiplier: number;
  extraMaterials: BlueprintComponentReq[];
  unlockPickaxeTier?: number; // Forging this upgrades player's equippedPickaxeTier!
}

export const BLUEPRINT_ECONOMY: Record<string, BlueprintEconomyRule> = {
  // Rank 1 — Apprentice (Lvl 1–15)
  dagger: {
    formId: 'dagger',
    ingotCost: 2,
    requiredLevel: 1,
    formMultiplier: 1.0,
    extraMaterials: [
      { componentId: 'ironwood', amount: 1 },
      { componentId: 'boar_leather', amount: 1 },
    ],
  },
  hatchet: {
    formId: 'hatchet',
    ingotCost: 3,
    requiredLevel: 1,
    formMultiplier: 1.1,
    extraMaterials: [
      { componentId: 'ironwood', amount: 2 },
      { componentId: 'boar_leather', amount: 1 },
    ],
  },
  'iron-pickaxe': {
    formId: 'iron-pickaxe',
    ingotCost: 4,
    requiredLevel: 1,
    formMultiplier: 1.15,
    extraMaterials: [
      { componentId: 'ironwood', amount: 2 },
      { componentId: 'boar_leather', amount: 1 },
    ],
    unlockPickaxeTier: 2, // Crafting a fresh Iron Pickaxe upgrades starter pickaxe -> T2 access!
  },
  shortsword: {
    formId: 'shortsword',
    ingotCost: 5,
    requiredLevel: 1,
    formMultiplier: 1.25,
    extraMaterials: [
      { componentId: 'ironwood', amount: 1 },
      { componentId: 'boar_leather', amount: 1 },
      { componentId: 'pine_oil', amount: 1 },
    ],
  },
  'parry-buckler': {
    formId: 'parry-buckler',
    ingotCost: 4,
    requiredLevel: 4,
    formMultiplier: 1.2,
    extraMaterials: [
      { componentId: 'boar_leather', amount: 2 },
      { componentId: 'pine_oil', amount: 1 },
    ],
  },
  longsword: {
    formId: 'longsword',
    ingotCost: 6,
    requiredLevel: 8,
    formMultiplier: 1.35,
    extraMaterials: [
      { componentId: 'ironwood', amount: 1 },
      { componentId: 'boar_leather', amount: 2 },
      { componentId: 'pine_oil', amount: 1 },
    ],
  },
  'signet-ring': {
    formId: 'signet-ring',
    ingotCost: 2,
    requiredLevel: 6,
    formMultiplier: 1.25,
    extraMaterials: [{ componentId: 'pine_oil', amount: 1 }],
  },

  // Rank 2 — Journeyman (Lvl 16–35)
  'steel-pickaxe': {
    formId: 'steel-pickaxe',
    ingotCost: 6,
    requiredLevel: 16,
    formMultiplier: 1.45,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'wyvern_sinew', amount: 1 },
    ],
    unlockPickaxeTier: 3,
  },
  katana: {
    formId: 'katana',
    ingotCost: 7,
    requiredLevel: 16,
    formMultiplier: 1.55,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 1 },
      { componentId: 'wyvern_sinew', amount: 1 },
      { componentId: 'pine_oil', amount: 2 },
    ],
  },
  spear: {
    formId: 'spear',
    ingotCost: 7,
    requiredLevel: 16,
    formMultiplier: 1.45,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'boar_leather', amount: 1 },
    ],
  },
  greatsword: {
    formId: 'greatsword',
    ingotCost: 10,
    requiredLevel: 16,
    formMultiplier: 1.75,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'wyvern_sinew', amount: 2 },
      { componentId: 'pine_oil', amount: 1 },
    ],
  },
  'kite-shield': {
    formId: 'kite-shield',
    ingotCost: 10,
    requiredLevel: 16,
    formMultiplier: 1.7,
    extraMaterials: [
      { componentId: 'boar_leather', amount: 2 },
      { componentId: 'wyvern_sinew', amount: 2 },
    ],
  },
  warhammer: {
    formId: 'warhammer',
    ingotCost: 10,
    requiredLevel: 20,
    formMultiplier: 1.75,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'wyvern_sinew', amount: 2 },
    ],
  },
  'light-hauberk': {
    formId: 'light-hauberk',
    ingotCost: 12,
    requiredLevel: 22,
    formMultiplier: 1.8,
    extraMaterials: [
      { componentId: 'boar_leather', amount: 3 },
      { componentId: 'wyvern_sinew', amount: 2 },
    ],
  },
  'forging-hammer': {
    formId: 'forging-hammer',
    ingotCost: 8,
    requiredLevel: 20,
    formMultiplier: 1.55,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'pine_oil', amount: 1 },
    ],
  },

  // Rank 3 — Artisan & Master (Lvl 36+)
  'tower-shield': {
    formId: 'tower-shield',
    ingotCost: 14,
    requiredLevel: 36,
    formMultiplier: 2.0,
    extraMaterials: [
      { componentId: 'wyvern_sinew', amount: 2 },
      { componentId: 'dragonbone', amount: 1 },
    ],
  },
  'heavy-plate': {
    formId: 'heavy-plate',
    ingotCost: 20,
    requiredLevel: 36,
    formMultiplier: 2.45,
    extraMaterials: [
      { componentId: 'wyvern_sinew', amount: 3 },
      { componentId: 'dragonbone', amount: 2 },
      { componentId: 'pine_oil', amount: 2 },
    ],
  },
  'mining-drill': {
    formId: 'mining-drill',
    ingotCost: 12,
    requiredLevel: 36,
    formMultiplier: 2.1,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'dragonbone', amount: 2 },
    ],
    unlockPickaxeTier: 4,
  },
  'gravity-belt': {
    formId: 'gravity-belt',
    ingotCost: 8,
    requiredLevel: 36,
    formMultiplier: 2.0,
    extraMaterials: [
      { componentId: 'wyvern_sinew', amount: 2 },
      { componentId: 'dragonbone', amount: 1 },
    ],
    unlockPickaxeTier: 5, // Canonical Gravity-Rig required for T5 Deep-Space & Uncharted Shroud extraction!
  },
  'piston-piledriver': {
    formId: 'piston-piledriver',
    ingotCost: 14,
    requiredLevel: 36,
    formMultiplier: 2.25,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'wyvern_sinew', amount: 2 },
      { componentId: 'dragonbone', amount: 1 },
    ],
  },
  'switch-glaive': {
    formId: 'switch-glaive',
    ingotCost: 12,
    requiredLevel: 36,
    formMultiplier: 2.15,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'wyvern_sinew', amount: 2 },
      { componentId: 'dragonbone', amount: 1 },
    ],
  },
  'resonance-violin': {
    formId: 'resonance-violin',
    ingotCost: 10,
    requiredLevel: 36,
    formMultiplier: 2.2,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 2 },
      { componentId: 'wyvern_sinew', amount: 3 },
    ],
  },
  'armored-umbrella': {
    formId: 'armored-umbrella',
    ingotCost: 11,
    requiredLevel: 36,
    formMultiplier: 2.1,
    extraMaterials: [
      { componentId: 'ember_bark', amount: 1 },
      { componentId: 'wyvern_sinew', amount: 2 },
      { componentId: 'dragonbone', amount: 1 },
    ],
  },
  'prosthetic-arm': {
    formId: 'prosthetic-arm',
    ingotCost: 13,
    requiredLevel: 36,
    formMultiplier: 2.3,
    extraMaterials: [
      { componentId: 'wyvern_sinew', amount: 2 },
      { componentId: 'dragonbone', amount: 2 },
      { componentId: 'pine_oil', amount: 2 },
    ],
  },
};

export const STARTER_BLUEPRINT_IDS: string[] = ['dagger', 'iron-pickaxe'];

export interface BlueprintStudyRule {
  formId: string;
  insightCost: number;
  scrollInsightCost: number;
  manaResearchCost: number;
  studyNote: string;
}

export function getBlueprintStudyRule(formId: string): BlueprintStudyRule {
  const rule = getBlueprintRule(formId);
  if (rule.requiredLevel >= 36) {
    return {
      formId,
      insightCost: 65,
      scrollInsightCost: 30,
      manaResearchCost: 3,
      studyNote: 'Rancangan Master/Exotic — butuh riset mendalam di Meja Sketsa (+3 Mana) atau Gulungan Resep!',
    };
  }
  if (rule.requiredLevel >= 16) {
    return {
      formId,
      insightCost: 40,
      scrollInsightCost: 20,
      manaResearchCost: 1,
      studyNote: 'Rancangan Journeyman — sketsa dengan Insight + 1 Mana, atau hemat 50% dengan Gulungan Resep.',
    };
  }
  return {
    formId,
    insightCost: 20,
    scrollInsightCost: 10,
    manaResearchCost: 0,
    studyNote: 'Sketsa dasar Apprentice — cukup pelajari & gambar polanya di Meja Belajar Rumah.',
  };
}

export function getBlueprintRule(formId: string): BlueprintEconomyRule {
  return (
    BLUEPRINT_ECONOMY[formId] ?? {
      formId,
      ingotCost: 6,
      requiredLevel: 1,
      formMultiplier: 1.3,
      extraMaterials: [{ componentId: 'ironwood', amount: 1 }],
    }
  );
}

/** Required player level to unlock a metal under Gated Mastery */
export function getMetalRequiredLevel(metal: MetalEntry): number {
  if (metal.id === 'copper' || metal.id === 'iron') return 1;
  if (metal.thermalTier <= 1) return 1;
  if (metal.thermalTier === 2) return 16;
  if (metal.thermalTier === 3) return 36;
  if (metal.thermalTier === 4) return 52;
  return 70;
}

export function getProgressionRankLabel(level: number): {
  tier: ProgressionTierRank;
  title: string;
  unlockSummary: string;
} {
  if (level <= 15) {
    return {
      tier: 1,
      title: 'Apprentice',
      unlockSummary: 'T1 Metals (Copper/Iron) · Dagger, Hatchet, Iron Pickaxe, Shortsword',
    };
  }
  if (level <= 35) {
    return {
      tier: 2,
      title: 'Journeyman',
      unlockSummary: 'T2 Metals · Greatsword, Kite Shield, Steel Pickaxe, Katana',
    };
  }
  return {
    tier: 3,
    title: level >= 70 ? 'Mythic Artisan' : 'Master Artisan',
    unlockSummary: 'T3–T5 Metals · Full Plate Armor, Alloy Forging, Cores & Kitbashing',
  };
}

/** Base coin value of 1 ingot by Thermal Tier */
export function getIngotUnitCost(metal: MetalEntry): number {
  const byTier: Record<number, number> = {
    1: 12,
    2: 28,
    3: 65,
    4: 150,
    5: 340,
  };
  return byTier[metal.thermalTier] ?? 15;
}

// ============================================================================
// 2. RESOURCE-BASED ENCHANTMENT (AFFINITY STONES)
// ============================================================================
export type AffinityStoneId =
  | 'fire_stone'
  | 'frost_crystal'
  | 'volt_quartz'
  | 'whetstone'
  | 'void_essence';

export type ItemAffinityType = 'None' | 'Fire' | 'Cryo' | 'Lightning' | 'Physical' | 'Void';

export interface AffinityStoneDef {
  id: AffinityStoneId;
  name: string;
  affinity: ItemAffinityType;
  basePower: number;
  coinValue: number;
  merchantPrice: number;
  color: string;
  badgeStyle: string;
  iconUrl: string;
  effectDesc: string;
  synergyAffinities: string[];
  clashAffinities: string[];
}

export const AFFINITY_STONES: AffinityStoneDef[] = [
  {
    id: 'whetstone',
    name: 'Fine Whetstone',
    affinity: 'Physical',
    basePower: 18,
    coinValue: 30,
    merchantPrice: 45,
    color: '#e2e8f0',
    badgeStyle: 'bg-slate-800/80 border-slate-400/60 text-slate-200',
    iconUrl: getAffinityStoneIconUrl('whetstone'),
    effectDesc: '+18 Sharpness & Physical Penetration (Safe for all metals).',
    synergyAffinities: ['metal', 'earth', 'gravity'],
    clashAffinities: [],
  },
  {
    id: 'fire_stone',
    name: 'Ember Fire Stone',
    affinity: 'Fire',
    basePower: 28,
    coinValue: 65,
    merchantPrice: 95,
    color: '#f97316',
    badgeStyle: 'bg-orange-950/80 border-orange-400/70 text-orange-200',
    iconUrl: getAffinityStoneIconUrl('fire_stone'),
    effectDesc: '+28 Fire Power & Burn. +25% synergy on hot/iron metals; Thermal Shock risk on frost metals!',
    synergyAffinities: ['fire', 'magma', 'solar', 'metal', 'blood'],
    clashAffinities: ['frost', 'water', 'lunar'],
  },
  {
    id: 'volt_quartz',
    name: 'Volt Quartz',
    affinity: 'Lightning',
    basePower: 30,
    coinValue: 75,
    merchantPrice: 110,
    color: '#eab308',
    badgeStyle: 'bg-yellow-950/80 border-yellow-400/70 text-yellow-200',
    iconUrl: getAffinityStoneIconUrl('volt_quartz'),
    effectDesc: '+30 Lightning Power & Shock. +25% synergy on conductors (Copper, Gold, Mythril, Storm).',
    synergyAffinities: ['lightning', 'storm', 'aether', 'metal'],
    clashAffinities: ['earth', 'void'],
  },
  {
    id: 'frost_crystal',
    name: 'Glacial Frost Crystal',
    affinity: 'Cryo',
    basePower: 32,
    coinValue: 85,
    merchantPrice: 125,
    color: '#38bdf8',
    badgeStyle: 'bg-cyan-950/80 border-cyan-400/70 text-cyan-200',
    iconUrl: getAffinityStoneIconUrl('frost_crystal'),
    effectDesc: '+32 Cryo Power & Chill. +25% synergy on cold/water metals; Thermal Shock risk on magma metals!',
    synergyAffinities: ['frost', 'water', 'lunar', 'silver', 'starlight'],
    clashAffinities: ['fire', 'magma', 'solar'],
  },
  {
    id: 'void_essence',
    name: 'Condensed Void Essence',
    affinity: 'Void',
    basePower: 52,
    coinValue: 190,
    merchantPrice: 280,
    color: '#a855f7',
    badgeStyle: 'bg-purple-950/85 border-purple-400/75 text-purple-200',
    iconUrl: getAffinityStoneIconUrl('void_essence'),
    effectDesc: '+52 Void Penetration & Null-Edge. +25% on Void/Shadow/Dark; unstable on sacred solar metals!',
    synergyAffinities: ['void', 'shadow', 'calamity', 'time', 'blood'],
    clashAffinities: ['solar', 'light', 'creation'],
  },
];

export function getAffinityStoneById(id: AffinityStoneId): AffinityStoneDef {
  return AFFINITY_STONES.find((s) => s.id === id) ?? AFFINITY_STONES[0];
}

export interface AffinitySynergyEval {
  status: 'SYNERGY' | 'NEUTRAL' | 'THERMAL_SHOCK';
  effectivePower: number;
  label: string;
  detail: string;
}

export function evaluateAffinitySynergy(
  stone: AffinityStoneDef,
  metal: MetalEntry
): AffinitySynergyEval {
  const affs = [
    metal.primaryAffinity.toLowerCase(),
    metal.secondaryAffinity.toLowerCase(),
    metal.id.toLowerCase(),
  ];

  const isClash = stone.clashAffinities.some((c) => affs.some((a) => a.includes(c)));
  if (isClash) {
    return {
      status: 'THERMAL_SHOCK',
      effectivePower: Math.round(stone.basePower * 0.75),
      label: '⚠ THERMAL SHOCK RISK',
      detail: `${stone.name} bertabrakan dengan sifat ${metal.name} (${metal.primaryAffinity}) → Daya turun -25% & Durabilitas berkurang -12.`,
    };
  }

  const isSynergy =
    stone.synergyAffinities.some((s) => affs.some((a) => a.includes(s))) ||
    (stone.id === 'volt_quartz' && ['copper', 'gold', 'mythril', 'fulgurite-gold'].includes(metal.id)) ||
    (stone.id === 'fire_stone' && ['iron', 'magmaite', 'solarite', 'orichalcum'].includes(metal.id));

  if (isSynergy) {
    return {
      status: 'SYNERGY',
      effectivePower: Math.round(stone.basePower * 1.25),
      label: '✦ RESONANT SYNERGY (+25%)',
      detail: `${metal.name} menyelaraskan energi ${stone.name} secara harmonis (+25% Affinity Power!).`,
    };
  }

  return {
    status: 'NEUTRAL',
    effectivePower: stone.basePower,
    label: 'STABLE INFUSION',
    detail: `Infusi ${stone.name} berjalan stabil tanpa gesekan polaritas pada ${metal.name}.`,
  };
}

// ============================================================================
// 3. GRADE, MARKET TRENDS, & DETERMINISTIC SELL PRICE FORMULA
// ============================================================================
export type ItemGrade = 'S' | 'A' | 'B' | 'C' | 'SLAG';

export const GRADE_MULTIPLIER: Record<ItemGrade, number> = {
  S: 1.65,
  A: 1.32,
  B: 1.05,
  C: 0.82,
  SLAG: 0.25,
};

export function computeForgedGrade(result: ForgedItemResult): ItemGrade {
  if (result.outcome === 'SHATTERED_SLAG') return 'SLAG';
  const q = result.studioTelemetry?.qualityScore ?? 60;
  const soak = result.studioTelemetry?.coreSoak ?? 0;
  const streak = result.studioTelemetry?.maxComboStreak ?? 0;
  if (
    result.outcome === 'ANOMALY_ALLOY' ||
    result.outcome === 'KINTSUGI_FORGED' ||
    q >= 105 ||
    (q >= 88 && (soak >= 100 || streak >= 3))
  ) {
    return 'S';
  }
  if (q >= 80 || soak >= 100) return 'A';
  if (q >= 62) return 'B';
  return 'C';
}

export interface MarketTrendDef {
  id: string;
  name: string;
  multiplier: number;
  bonusAffinity?: ItemAffinityType;
  desc: string;
}

export const MARKET_TRENDS: MarketTrendDef[] = [
  {
    id: 'steady-guild',
    name: 'Stable Market',
    multiplier: 1.0,
    desc: 'Equipment demand across the Ferrum Republic is steady (×1.00).',
  },
  {
    id: 'frontier-siege',
    name: 'Frontier Mobilization',
    multiplier: 1.22,
    desc: 'Border garrisons surge weapon & shield demand (+22% Sell Value).',
  },
  {
    id: 'elemental-craze',
    name: 'Elemental Craze',
    multiplier: 1.15,
    bonusAffinity: 'Fire',
    desc: 'Collectors bid aggressively for infused blades (+15% all, +30% Fire).',
  },
  {
    id: 'expedition-boom',
    name: 'Crater Expedition Boom',
    multiplier: 1.25,
    desc: 'Deep-crater delves raise the value of all forged gear (+25% Sell Value).',
  },
];

/**
 * Exact Sell Price Formula:
 * (BiayaBahan + NilaiBatuAffinity) * FormMultiplier * GradeMultiplier * MarketTrendMultiplier
 */
export function calculateLoRSellPrice(params: {
  ingotCost: number;
  ingotUnitCost: number;
  affinityStoneValue: number;
  formId: string;
  grade: ItemGrade;
  marketTrend: MarketTrendDef;
  hasAffinity?: boolean;
}): number {
  const rule = getBlueprintRule(params.formId);
  const materialCost = params.ingotCost * params.ingotUnitCost;
  const gradeMult = GRADE_MULTIPLIER[params.grade] ?? 1.0;
  const trendMult =
    params.marketTrend.id === 'elemental-craze' && params.hasAffinity
      ? 1.3
      : params.marketTrend.multiplier;

  const raw =
    (materialCost + params.affinityStoneValue) *
    rule.formMultiplier *
    gradeMult *
    trendMult;
  return Math.max(12, Math.round(raw));
}

// ============================================================================
// 4. MINING GROUNDS (GATED BY EQUIPPED PICKAXE TIER)
// ============================================================================
export interface MiningZoneDef {
  id: string;
  name: string;
  shortName: string;
  regionTitle: string;
  tier: number;
  requiredPickaxeTier: number;
  staminaCost: number;
  themeColor: string;
  mapX: number; // % coordinate (0–100) on Khor-Vael Expedition Map
  mapY: number; // % coordinate (0–100) on Khor-Vael Expedition Map
  connectedTo?: string[]; // Expedition trail edges
  lore: string;
  oreDrops: Array<{ metalId: string; min: number; max: number }>;
  componentDrops?: Array<{ componentId: CraftComponentId; min: number; max: number }>;
  rareStoneDrop: { stoneId: AffinityStoneId; chance: number; label: string };
  xpReward: number;
}

export const PICKAXE_UNLOCK_HINTS: Record<number, string> = {
  1: 'Starter Pickaxe (Workshop Issue)',
  2: 'Forge "Iron Pickaxe" (T1 · 4 Ingots)',
  3: 'Forge "Steel Pickaxe" (Lvl 16+ · 6 Ingots)',
  4: 'Forge "Mining Drill" (Lvl 36+ · 12 Ingots)',
  5: 'Forge "Gravity Belt" (Gravity-Rig) or a T4+ Metal Mining Drill',
};

export const MINING_ZONES: MiningZoneDef[] = [
  {
    id: 'copper-vein',
    name: 'Thunder Ridge',
    shortName: 'Thunder Ridge',
    regionTitle: 'Anvil Heartlands',
    tier: 1,
    requiredPickaxeTier: 1,
    staminaCost: 12,
    themeColor: '#f97316',
    mapX: 17,
    mapY: 75,
    connectedTo: ['iron-cavern'],
    lore: 'Shallow copper seams and alluvial gold ridges along the stormy rim of Anvil Heartlands — safe for Apprentices.',
    oreDrops: [
      { metalId: 'copper', min: 5, max: 9 },
      { metalId: 'iron', min: 2, max: 4 },
      { metalId: 'gold', min: 1, max: 2 },
    ],
    componentDrops: [
      { componentId: 'ironwood', min: 1, max: 2 },
      { componentId: 'pine_oil', min: 1, max: 2 },
    ],
    rareStoneDrop: { stoneId: 'volt_quartz', chance: 0.35, label: 'Volt Quartz (35%)' },
    xpReward: 22,
  },
  {
    id: 'iron-cavern',
    name: 'Ferrum Iron Caverns',
    shortName: 'Ferrum Caverns',
    regionTitle: 'Ferrum Foothills',
    tier: 1,
    requiredPickaxeTier: 1,
    staminaCost: 13,
    themeColor: '#94a3b8',
    mapX: 31,
    mapY: 50,
    connectedTo: ['deep-basalt', 'glacier-meteor-ridge'],
    lore: 'Ancient timber-braced iron tunnels and silver-laced limestone shafts beneath the Republic of Ferrum.',
    oreDrops: [
      { metalId: 'iron', min: 5, max: 9 },
      { metalId: 'silver', min: 2, max: 4 },
      { metalId: 'copper', min: 2, max: 3 },
    ],
    componentDrops: [
      { componentId: 'boar_leather', min: 1, max: 2 },
      { componentId: 'ironwood', min: 1, max: 2 },
    ],
    rareStoneDrop: { stoneId: 'whetstone', chance: 0.45, label: 'Fine Whetstone (45%)' },
    xpReward: 26,
  },
  {
    id: 'deep-basalt',
    name: 'Basalt Gorge & Leyline',
    shortName: 'Basalt Gorge',
    regionTitle: 'Shattered Ravine',
    tier: 2,
    requiredPickaxeTier: 2,
    staminaCost: 15,
    themeColor: '#38bdf8',
    mapX: 49,
    mapY: 73,
    connectedTo: ['volcanic-rift'],
    lore: 'Hexagonal basalt cleft carved by a luminous mana river rich in Titanium, Dark Iron, Mythril, and Bloodstone Iron.',
    oreDrops: [
      { metalId: 'titanium', min: 3, max: 6 },
      { metalId: 'dark-iron', min: 3, max: 5 },
      { metalId: 'mythril', min: 2, max: 4 },
      { metalId: 'bloodstone-iron', min: 1, max: 3 },
    ],
    componentDrops: [
      { componentId: 'ember_bark', min: 1, max: 2 },
      { componentId: 'wyvern_sinew', min: 1, max: 2 },
    ],
    rareStoneDrop: { stoneId: 'frost_crystal', chance: 0.35, label: 'Frost Crystal (35%)' },
    xpReward: 52,
  },
  {
    id: 'glacier-meteor-ridge',
    name: 'Frostfall Meteor Crater',
    shortName: 'Frostfall Crater',
    regionTitle: 'Northern Tundra',
    tier: 2,
    requiredPickaxeTier: 2,
    staminaCost: 16,
    themeColor: '#60a5fa',
    mapX: 42,
    mapY: 29,
    connectedTo: ['volcanic-rift'],
    lore: 'Frozen northern tundra scarred by an ancient fallen star-iron impact: Froststeel, Meteoric Iron, and early Tungsten.',
    oreDrops: [
      { metalId: 'froststeel', min: 3, max: 5 },
      { metalId: 'meteoric-iron', min: 2, max: 5 },
      { metalId: 'tungsten', min: 2, max: 4 },
    ],
    componentDrops: [
      { componentId: 'wyvern_sinew', min: 1, max: 2 },
      { componentId: 'pine_oil', min: 1, max: 2 },
    ],
    rareStoneDrop: { stoneId: 'frost_crystal', chance: 0.42, label: 'Frost Crystal (42%)' },
    xpReward: 68,
  },
  {
    id: 'volcanic-rift',
    name: 'Caldera & Sunken Temple',
    shortName: 'Volcanic Caldera',
    regionTitle: 'Obsidian Mantle',
    tier: 3,
    requiredPickaxeTier: 3,
    staminaCost: 18,
    themeColor: '#ef4444',
    mapX: 64,
    mapY: 52,
    connectedTo: ['abyssal-spire-trench', 'fractured-starfall-abyss'],
    lore: 'Volcanic mantle fissure and sunken forge ruins yielding Magmaite, Orichalcum, Iridium, and Adamantite — requires T3 Steel Pickaxe.',
    oreDrops: [
      { metalId: 'magmaite', min: 3, max: 6 },
      { metalId: 'orichalcum', min: 3, max: 5 },
      { metalId: 'iridium', min: 2, max: 4 },
      { metalId: 'adamantite', min: 1, max: 3 },
    ],
    componentDrops: [
      { componentId: 'ember_bark', min: 2, max: 3 },
      { componentId: 'dragonbone', min: 1, max: 2 },
    ],
    rareStoneDrop: { stoneId: 'fire_stone', chance: 0.48, label: 'Ember Fire Stone (48%)' },
    xpReward: 105,
  },
  {
    id: 'abyssal-spire-trench',
    name: 'Abyssal Trench & Glass Spire',
    shortName: 'Glass Spire',
    regionTitle: 'Eastern Deep Sea',
    tier: 4,
    requiredPickaxeTier: 4,
    staminaCost: 20,
    themeColor: '#06b6d4',
    mapX: 78,
    mapY: 28,
    connectedTo: ['fractured-starfall-abyss'],
    lore: 'Wonder of Khor-Vael where deep ocean trenches meet fractured crystal spires: Thalassite, Fulgurite-Gold, Starlight Steel, and Aetherium.',
    oreDrops: [
      { metalId: 'thalassite', min: 2, max: 5 },
      { metalId: 'fulgurite-gold', min: 2, max: 4 },
      { metalId: 'starlight-steel', min: 2, max: 4 },
      { metalId: 'aetherium-shard', min: 1, max: 3 },
    ],
    componentDrops: [
      { componentId: 'wyvern_sinew', min: 2, max: 3 },
      { componentId: 'dragonbone', min: 1, max: 2 },
    ],
    rareStoneDrop: { stoneId: 'volt_quartz', chance: 0.52, label: 'Volt Quartz (52%)' },
    xpReward: 165,
  },
  {
    id: 'fractured-starfall-abyss',
    name: 'Eye of the Cosmic Rift',
    shortName: 'Cosmic Rift',
    regionTitle: 'Starfall Corona',
    tier: 5,
    requiredPickaxeTier: 5,
    staminaCost: 22,
    themeColor: '#a855f7',
    mapX: 82,
    mapY: 72,
    lore: 'Gravity-warped extraction zone requiring T5 Gravity-Rig: Lunar Silver, Solarite, Calamity Ore, Pelagium, and Nebulite.',
    oreDrops: [
      { metalId: 'lunar-silver', min: 2, max: 4 },
      { metalId: 'solarite', min: 2, max: 4 },
      { metalId: 'calamity-ore', min: 1, max: 3 },
      { metalId: 'pelagium', min: 1, max: 2 },
      { metalId: 'nebulite', min: 1, max: 3 },
    ],
    componentDrops: [
      { componentId: 'dragonbone', min: 2, max: 3 },
      { componentId: 'ember_bark', min: 2, max: 3 },
    ],
    rareStoneDrop: { stoneId: 'void_essence', chance: 0.45, label: 'Void Essence (45%)' },
    xpReward: 230,
  },
];

/**
 * Daily Workshop Upkeep (Charcoal, Forge Oil & Guild Hearth Tax).
 * Day 1–2 and Level 1–3 enjoy a 0-Coin Apprentice Guild Subsidy so beginners never stall.
 */
export function computeDailyWorkshopUpkeep(
  level: number,
  day: number,
  sandboxUnlockAll = false
): number {
  if (sandboxUnlockAll || day <= 2 || level <= 3) return 0;
  return 12 + Math.floor(level * 1.4);
}

// ============================================================================
// 5. MERCHANT CATALOG (BUY ORE / INGOT / STONES)
// ============================================================================
export interface MerchantListing {
  id: string;
  kind: 'ore' | 'ingot' | 'stone' | 'scroll' | 'component';
  targetId: string;
  name: string;
  amount: number;
  priceCoins: number;
  requiredLevel: number;
  dailyStock?: number; // Resets each NEXT DAY (scrolls are 1-time unlocks)
  iconUrl: string;
  desc: string;
}

export const MERCHANT_CATALOG: MerchantListing[] = [
  {
    id: 'buy-copper-ore',
    kind: 'ore',
    targetId: 'copper',
    name: 'Copper Ore Bundle',
    amount: 10,
    priceCoins: 45,
    requiredLevel: 1,
    dailyStock: 3,
    iconUrl: '/assets/metals/copper.png',
    desc: '10 Bijih Copper (bisa di-Batch Smelt menjadi 5 Ingot · Stok 3/hari).',
  },
  {
    id: 'buy-iron-ore',
    kind: 'ore',
    targetId: 'iron',
    name: 'Iron Ore Bundle',
    amount: 10,
    priceCoins: 55,
    requiredLevel: 1,
    dailyStock: 3,
    iconUrl: '/assets/metals/iron.png',
    desc: '10 Bijih Iron siap lebur untuk menempa Dagger/Shortsword (Stok 3/hari).',
  },
  {
    id: 'buy-copper-ingot',
    kind: 'ingot',
    targetId: 'copper',
    name: 'Refined Copper Ingots',
    amount: 6,
    priceCoins: 72,
    requiredLevel: 1,
    dailyStock: 2,
    iconUrl: '/assets/metals/copper.png',
    desc: '6 Batang Copper murni siap langsung masuk tungku (Stok 2/hari).',
  },
  {
    id: 'buy-iron-ingot',
    kind: 'ingot',
    targetId: 'iron',
    name: 'Forged Iron Ingots',
    amount: 6,
    priceCoins: 84,
    requiredLevel: 1,
    dailyStock: 2,
    iconUrl: '/assets/metals/iron.png',
    desc: '6 Batang Iron kualitas serikat siap ditempa (Stok 2/hari).',
  },
  {
    id: 'buy-whetstone',
    kind: 'stone',
    targetId: 'whetstone',
    name: 'Fine Whetstone',
    amount: 2,
    priceCoins: 75,
    requiredLevel: 1,
    dailyStock: 2,
    iconUrl: getAffinityStoneIconUrl('whetstone'),
    desc: '2 Fine Whetstones for Physical Enchantment & higher resale value (Stock 2/day).',
  },
  {
    id: 'buy-fire-stone',
    kind: 'stone',
    targetId: 'fire_stone',
    name: 'Ember Fire Stone',
    amount: 1,
    priceCoins: 95,
    requiredLevel: 1,
    dailyStock: 2,
    iconUrl: getAffinityStoneIconUrl('fire_stone'),
    desc: 'Fire Affinity Stone (+28 Fire Power · +25% synergy on Iron/Magmaite · Stock 2/day).',
  },
  {
    id: 'buy-volt-quartz',
    kind: 'stone',
    targetId: 'volt_quartz',
    name: 'Volt Quartz',
    amount: 1,
    priceCoins: 110,
    requiredLevel: 1,
    dailyStock: 2,
    iconUrl: getAffinityStoneIconUrl('volt_quartz'),
    desc: 'Lightning Crystal (+30 Volt Power · +25% synergy on Copper/Gold/Mythril · Stock 2/day).',
  },
  {
    id: 'buy-frost-crystal',
    kind: 'stone',
    targetId: 'frost_crystal',
    name: 'Glacial Frost Crystal',
    amount: 1,
    priceCoins: 125,
    requiredLevel: 10,
    dailyStock: 2,
    iconUrl: getAffinityStoneIconUrl('frost_crystal'),
    desc: 'Cryo Crystal (+32 Cryo Power · ideal for Silver & Froststeel · Stock 2/day).',
  },
  {
    id: 'buy-dark-iron-ingot',
    kind: 'ingot',
    targetId: 'dark-iron',
    name: 'Dark Iron Ingots (T2)',
    amount: 6,
    priceCoins: 195,
    requiredLevel: 16,
    dailyStock: 2,
    iconUrl: '/assets/metals/dark-iron.png',
    desc: '6 Dark Iron Ingots (T2) for Journeyman contracts (Stock 2/day).',
  },
  {
    id: 'buy-titanium-ingot',
    kind: 'ingot',
    targetId: 'titanium',
    name: 'Titanium Ingots (T2)',
    amount: 6,
    priceCoins: 210,
    requiredLevel: 16,
    dailyStock: 2,
    iconUrl: '/assets/metals/titanium.png',
    desc: '6 lightweight high-strength Titanium Ingots (Stock 2/day).',
  },
  {
    id: 'buy-void-essence',
    kind: 'stone',
    targetId: 'void_essence',
    name: 'Condensed Void Essence',
    amount: 1,
    priceCoins: 280,
    requiredLevel: 30,
    dailyStock: 1,
    iconUrl: getAffinityStoneIconUrl('void_essence'),
    desc: 'Void Essence (+52 Void Penetration) for Master-tier works (Stock 1/day).',
  },
  // MULTI-MATERIAL SUPPORT COMPONENTS (Flora, Fauna, Quench Catalyst)
  {
    id: 'buy-ironwood',
    kind: 'component',
    targetId: 'ironwood',
    name: 'Ironwood Timber',
    amount: 4,
    priceCoins: 36,
    requiredLevel: 1,
    dailyStock: 3,
    iconUrl: getCraftComponentIconUrl('ironwood'),
    desc: '4 Ironwood logs for Dagger, Hatchet, Pickaxe & Shortsword hilts.',
  },
  {
    id: 'buy-boar-leather',
    kind: 'component',
    targetId: 'boar_leather',
    name: 'Dire-Boar Leather',
    amount: 4,
    priceCoins: 42,
    requiredLevel: 1,
    dailyStock: 3,
    iconUrl: getCraftComponentIconUrl('boar_leather'),
    desc: '4 Dire-Boar hides for grip wraps, shields & armor under-weave.',
  },
  {
    id: 'buy-pine-oil',
    kind: 'component',
    targetId: 'pine_oil',
    name: 'Pine-Resin Oil',
    amount: 4,
    priceCoins: 48,
    requiredLevel: 1,
    dailyStock: 3,
    iconUrl: getCraftComponentIconUrl('pine_oil'),
    desc: '4 flasks of Pine-Resin Oil for quenching swords, rings & precision edges.',
  },
  {
    id: 'buy-ember-bark',
    kind: 'component',
    targetId: 'ember_bark',
    name: 'Ember-Bark',
    amount: 3,
    priceCoins: 75,
    requiredLevel: 12,
    dailyStock: 2,
    iconUrl: getCraftComponentIconUrl('ember_bark'),
    desc: '3 slabs of heat-resistant Ember-Bark for T2–T3 weapon hilts (Katana/Greatsword).',
  },
  {
    id: 'buy-wyvern-sinew',
    kind: 'component',
    targetId: 'wyvern_sinew',
    name: 'Wyvern Sinew',
    amount: 3,
    priceCoins: 92,
    requiredLevel: 14,
    dailyStock: 2,
    iconUrl: getCraftComponentIconUrl('wyvern_sinew'),
    desc: '3 coils of recoil-damping Wyvern Sinew for heavy arms, armor & exotic rigs.',
  },
  {
    id: 'buy-dragonbone',
    kind: 'component',
    targetId: 'dragonbone',
    name: 'Ancient Dragonbone',
    amount: 2,
    priceCoins: 145,
    requiredLevel: 30,
    dailyStock: 2,
    iconUrl: getCraftComponentIconUrl('dragonbone'),
    desc: '2 Ancient Dragonbone spines for Heavy Plate, Tower Shield, Mining Drill & T3+ Exotics.',
  },
  // RECIPE SCROLLS (Learn & Sketch at Home Drafting Desk!)
  {
    id: 'scroll-hatchet',
    kind: 'scroll',
    targetId: 'hatchet',
    name: 'Scroll: Hatchet Blueprint',
    amount: 1,
    priceCoins: 35,
    requiredLevel: 1,
    iconUrl: getFormIconUrl('hatchet'),
    desc: 'Hatchet recipe scroll — study at Home Drafting Desk (-50% Insight cost).',
  },
  {
    id: 'scroll-shortsword',
    kind: 'scroll',
    targetId: 'shortsword',
    name: 'Scroll: Shortsword Blueprint',
    amount: 1,
    priceCoins: 45,
    requiredLevel: 1,
    iconUrl: getFormIconUrl('shortsword'),
    desc: 'Shortsword recipe scroll — sketch at Home Drafting Desk to unlock for forging.',
  },
  {
    id: 'scroll-longsword',
    kind: 'scroll',
    targetId: 'longsword',
    name: 'Scroll: Longsword Blueprint',
    amount: 1,
    priceCoins: 80,
    requiredLevel: 4,
    iconUrl: getFormIconUrl('longsword'),
    desc: 'Longsword recipe scroll — halves Insight cost at Home Drafting Desk.',
  },
  {
    id: 'scroll-katana',
    kind: 'scroll',
    targetId: 'katana',
    name: 'Scroll: Katana Blueprint',
    amount: 1,
    priceCoins: 140,
    requiredLevel: 12,
    iconUrl: getFormIconUrl('katana'),
    desc: 'Curved Katana forging scroll — study at Home with zero Mana cost.',
  },
  {
    id: 'scroll-warhammer',
    kind: 'scroll',
    targetId: 'warhammer',
    name: 'Scroll: Warhammer Blueprint',
    amount: 1,
    priceCoins: 155,
    requiredLevel: 14,
    iconUrl: getFormIconUrl('warhammer'),
    desc: 'Heavy Warhammer recipe scroll — sketch at Home Drafting Desk.',
  },
  {
    id: 'scroll-heavy-plate',
    kind: 'scroll',
    targetId: 'heavy-plate',
    name: 'Scroll: Full Plate Armor',
    amount: 1,
    priceCoins: 260,
    requiredLevel: 24,
    iconUrl: getFormIconUrl('heavy-plate'),
    desc: 'Ironbound Guild Full Plate schematic — study at Home Drafting Desk.',
  },
  {
    id: 'scroll-piston-piledriver',
    kind: 'scroll',
    targetId: 'piston-piledriver',
    name: 'Scroll: Piston Piledriver',
    amount: 1,
    priceCoins: 290,
    requiredLevel: 28,
    iconUrl: getFormIconUrl('piston-piledriver'),
    desc: 'Kinetic Artificer exotic schematic — study at Home Drafting Desk.',
  },
  {
    id: 'scroll-steel-pickaxe',
    kind: 'scroll',
    targetId: 'steel-pickaxe',
    name: 'Scroll: Steel Pickaxe (T3)',
    amount: 1,
    priceCoins: 125,
    requiredLevel: 14,
    iconUrl: getFormIconUrl('steel-pickaxe'),
    desc: 'T3 Steel Pickaxe scroll unlocking Caldera & Sunken Temple mines — sketch at Home!',
  },
  {
    id: 'scroll-mining-drill',
    kind: 'scroll',
    targetId: 'mining-drill',
    name: 'Scroll: Mining Drill (T4)',
    amount: 1,
    priceCoins: 250,
    requiredLevel: 32,
    iconUrl: getFormIconUrl('mining-drill'),
    desc: 'T4 Mantle Mining Drill schematic unlocking Abyssal Trench & Glass Spire — sketch at Home!',
  },
  {
    id: 'scroll-gravity-belt',
    kind: 'scroll',
    targetId: 'gravity-belt',
    name: 'Scroll: Gravity-Rig Belt (T5)',
    amount: 1,
    priceCoins: 310,
    requiredLevel: 36,
    iconUrl: '/assets/forms/gravity-belt.png',
    desc: 'Gulungan sabuk Gravity-Rig T5 pembuka zona Mata Badai & Korona Kosmik — sketsa di HOME!',
  },
];

// ============================================================================
// 5B. TIER-3 FACTION BARTER & RENOWN EXCHANGE (CANONICAL 3-LAYER ECONOMY)
// ============================================================================
export interface FactionBarterDeal {
  id: string;
  title: string;
  faction: string;
  minRenown: number;
  manaCost: number;
  dailyLimit: number;
  requiresMasterworkGrade?: 'A' | 'S';
  requiresMasterworkMinTier?: number;
  iconUrl: string;
  lore: string;
  rewards: Array<{
    kind: 'ingot' | 'ore' | 'stone';
    targetId: string;
    amount: number;
    label: string;
  }>;
}

export const FACTION_BARTER_CATALOG: FactionBarterDeal[] = [
  {
    id: 'barter-aetherium-nebulite',
    title: 'Aetherium & Nebulite Vessel',
    faction: 'The Leyline Conclave',
    minRenown: 20,
    manaCost: 4,
    dailyLimit: 2,
    iconUrl: '/assets/metals/aetherium-shard.png',
    lore: 'Tabung magnetik Konklaf berisi kristal Aetherium Shard (T4) & kondensasi Nebulite (T4).',
    rewards: [
      { kind: 'ingot', targetId: 'aetherium-shard', amount: 4, label: '+4 Aetherium Ingot' },
      { kind: 'ingot', targetId: 'nebulite', amount: 3, label: '+3 Nebulite Ingot' },
    ],
  },
  {
    id: 'barter-abyssal-wonders',
    title: 'Uncharted Shroud Tribute',
    faction: 'Atol Maritim Pelagian',
    minRenown: 32,
    manaCost: 5,
    dailyLimit: 2,
    iconUrl: '/assets/metals/pelagium.png',
    lore: 'Upeti penyelam palung: Thalassite (T4), Pelagium (T5), & emas petir Fulgurite-Gold (T4).',
    rewards: [
      { kind: 'ingot', targetId: 'thalassite', amount: 4, label: '+4 Thalassite Ingot' },
      { kind: 'ingot', targetId: 'pelagium', amount: 3, label: '+3 Pelagium Ingot' },
      { kind: 'ingot', targetId: 'fulgurite-gold', amount: 2, label: '+2 Fulgurite-Gold Ingot' },
    ],
  },
  {
    id: 'barter-solar-lunar',
    title: 'Eclipse & Corona Ingots',
    faction: 'The Sovereign Solar Order',
    minRenown: 45,
    manaCost: 6,
    dailyLimit: 2,
    iconUrl: '/assets/metals/solarite.png',
    lore: 'Sepasang logam benda langit yang mustahil dibeli dengan koin: Solarite & Lunar Silver (T4).',
    rewards: [
      { kind: 'ingot', targetId: 'solarite', amount: 4, label: '+4 Solarite Ingot' },
      { kind: 'ingot', targetId: 'lunar-silver', amount: 4, label: '+4 Lunar Silver Ingot' },
    ],
  },
  {
    id: 'barter-calamity-cache',
    title: 'Forbidden Cataclysm Cache',
    faction: 'The Crater Scavengers',
    minRenown: 55,
    manaCost: 7,
    dailyLimit: 1,
    iconUrl: '/assets/metals/calamity-ore.png',
    lore: 'Peti timbal Kawah Hitam berisi Calamity Ore (T4 Mythos) & inti Void Essence.',
    rewards: [
      { kind: 'ingot', targetId: 'calamity-ore', amount: 5, label: '+5 Calamity Ore Ingot' },
      { kind: 'stone', targetId: 'void_essence', amount: 1, label: '+1 Void Essence' },
    ],
  },
  {
    id: 'barter-voidsteel',
    title: 'Abyssal Voidsteel Pact',
    faction: 'Dewan Sunyi (Astral Wardens)',
    minRenown: 75,
    manaCost: 10,
    dailyLimit: 1,
    iconUrl: '/assets/metals/voidsteel.png',
    lore: 'Logam hampa antar-galaksi T5 pemutus sihir — hanya diserahkan kepada penempa bereputasi tinggi.',
    rewards: [
      { kind: 'ingot', targetId: 'voidsteel', amount: 6, label: '+6 Voidsteel Ingot' },
    ],
  },
  {
    id: 'barter-neutronium',
    title: 'Collapsed Neutronium Bars',
    faction: 'The Astral Observatory',
    minRenown: 90,
    manaCost: 12,
    dailyLimit: 1,
    iconUrl: '/assets/metals/neutronium.png',
    lore: 'Inti bintang neutron runtuh (T5 Mythos · Point of No Return) dengan bobot penghancur mutlak.',
    rewards: [
      { kind: 'ingot', targetId: 'neutronium', amount: 6, label: '+6 Neutronium Ingot' },
    ],
  },
  {
    id: 'barter-chronosteel-1of1',
    title: 'Chronosteel Singularity (1-of-1)',
    faction: 'Horison Chrono-Observatory',
    minRenown: 120,
    manaCost: 16,
    dailyLimit: 1,
    requiresMasterworkGrade: 'A',
    requiresMasterworkMinTier: 3,
    iconUrl: '/assets/metals/chronosteel.png',
    lore: 'Hukum Barter Relik Setara: Tukarkan 1 Karya Masterwork T3+ (Grade A/S) + 16 Mana untuk Chronosteel (Godly T5)!',
    rewards: [
      { kind: 'ingot', targetId: 'chronosteel', amount: 10, label: '+10 Chronosteel Ingot' },
    ],
  },
  {
    id: 'barter-primordial-1of1',
    title: 'Primordial Genesis Ore (1-of-1)',
    faction: 'The Akashic Anvil Covenant',
    minRenown: 160,
    manaCost: 22,
    dailyLimit: 1,
    requiresMasterworkGrade: 'S',
    requiresMasterworkMinTier: 3,
    iconUrl: '/assets/metals/primordial-ore.png',
    lore: 'Puncak Barter Kosmik Khor-Vael: Persembahkan 1 Mahakarya Grade S (T3+) + 22 Mana demi Primordial Ore (Cosmic T5)!',
    rewards: [
      { kind: 'ingot', targetId: 'primordial-ore', amount: 12, label: '+12 Primordial Ore Ingot' },
    ],
  },
];

// ============================================================================
// 6. DELIVERABLE NPC QUEST CONTRACTS (FOR QUEST BOARD)
// ============================================================================
export interface DeliverableQuest {
  id: string;
  title: string;
  clientName: string;
  faction: string;
  minLevel: number;
  brief: string;
  reqFormIds?: string[]; // Any matching formId
  reqMetalIds?: string[];
  reqMinTier?: number;
  reqMinGrade?: ItemGrade;
  reqAffinity?: ItemAffinityType;
  rewardCoins: number;
  rewardXp: number;
  rewardBonus?: {
    kind: 'ore' | 'stone' | 'manaStones';
    targetId?: string;
    amount: number;
    label: string;
  };
}

const GRADE_RANK: Record<ItemGrade, number> = {
  SLAG: 0,
  C: 1,
  B: 2,
  A: 3,
  S: 4,
};

export interface ArmoryItem {
  id: string;
  createdAt: string;
  result: ForgedItemResult;
  formId: string;
  formName: string;
  primaryMetalId: string;
  primaryMetalName: string;
  secondaryMetalId: string | null;
  thermalTier: number;
  ingotCost: number;
  grade: ItemGrade;
  affinity: ItemAffinityType;
  affinityPower: number;
  affinityStoneUsed: AffinityStoneId | null;
  sellPrice: number;
  listedForSale: boolean;
  // Phase 3: Tempering +1..+99, Annealing, Milestones & 1-of-1 Synchronization
  temperLevel?: number;
  temperFatigue?: number;
  isStressed?: boolean;
  isWarped?: boolean;
  isKintsugiMended?: boolean;
  milestones?: Partial<Record<25 | 50 | 75 | 99, string>>;
  syncPercent?: number;
  // Sprint 2: Weapon Proving Grounds, Battle-Tested XP & Living Combat Chronicle
  battleTestedXp?: number;
  expeditionWins?: number;
  lastBattleReport?: {
    expeditionId: string;
    title: string;
    outcome: 'HEROIC_TRIUMPH' | 'TACTICAL_VICTORY' | 'HARD_RETREAT';
    score: number;
    lines: string[];
    rewardsSummary: string;
    timestamp: string;
  };
}

export function doesArmoryItemMatchQuest(
  item: ArmoryItem,
  quest: DeliverableQuest
): boolean {
  if (item.grade === 'SLAG') return false;
  if (quest.reqFormIds && quest.reqFormIds.length > 0 && !quest.reqFormIds.includes(item.formId)) {
    return false;
  }
  if (
    quest.reqMetalIds &&
    quest.reqMetalIds.length > 0 &&
    !quest.reqMetalIds.includes(item.primaryMetalId)
  ) {
    return false;
  }
  if (quest.reqMinTier && item.thermalTier < quest.reqMinTier) {
    return false;
  }
  if (quest.reqMinGrade && GRADE_RANK[item.grade] < GRADE_RANK[quest.reqMinGrade]) {
    return false;
  }
  if (quest.reqAffinity && item.affinity !== quest.reqAffinity) {
    return false;
  }
  return true;
}

export const QUEST_POOL: DeliverableQuest[] = [
  {
    id: 'q-apprentice-dagger',
    title: 'Belati Cepat Penjaga Gerbang',
    clientName: 'Sersan Vorn',
    faction: 'The Ironbound Guild',
    minLevel: 1,
    brief: '"Butuh Dagger tajam untuk patroli malam. Grade minimal B sudah cukup kuat!"',
    reqFormIds: ['dagger'],
    reqMinGrade: 'B',
    rewardCoins: 120,
    rewardXp: 70,
    rewardBonus: { kind: 'ore', targetId: 'iron', amount: 8, label: '+8 Iron Ore' },
  },
  {
    id: 'q-fire-shortsword',
    title: 'Pedang Pendek Bara Api',
    clientName: 'Kapten Elara',
    faction: 'The Sovereign Courts',
    minLevel: 1,
    brief: '"Tempa Shortsword atau Hatchet lalu infus dengan Ember Fire Stone (Affinity: Fire) untuk menembus sarang monster."',
    reqFormIds: ['shortsword', 'hatchet'],
    reqAffinity: 'Fire',
    rewardCoins: 240,
    rewardXp: 110,
    rewardBonus: { kind: 'stone', targetId: 'fire_stone', amount: 1, label: '+1 Fire Stone' },
  },
  {
    id: 'q-volt-blade',
    title: 'Bilah Konduktor Petir',
    clientName: 'Artificer Talia',
    faction: 'The Leyline Conclave',
    minLevel: 1,
    brief: '"Buat senjata Copper apapun dengan infusi Volt Quartz (Affinity: Lightning) — aku butuh resonansi arus!"',
    reqMetalIds: ['copper'],
    reqAffinity: 'Lightning',
    rewardCoins: 260,
    rewardXp: 120,
    rewardBonus: { kind: 'stone', targetId: 'volt_quartz', amount: 1, label: '+1 Volt Quartz' },
  },
  {
    id: 'q-delver-pickaxe',
    title: 'Pesanan Beliung Penambang',
    clientName: 'Mandor Drok',
    faction: 'The Crater Scavengers',
    minLevel: 1,
    brief: '"Beliung kami patah semua! Buatkan Iron Pickaxe atau Steel Pickaxe minimal Grade B."',
    reqFormIds: ['iron-pickaxe', 'steel-pickaxe'],
    reqMinGrade: 'B',
    rewardCoins: 175,
    rewardXp: 95,
    rewardBonus: { kind: 'ore', targetId: 'copper', amount: 10, label: '+10 Copper Ore' },
  },
  {
    id: 'q-journeyman-greatsword',
    title: 'Pedang Besar Ksatria Ferrum',
    clientName: 'Ksatria Orin',
    faction: 'The Ironbound Guild',
    minLevel: 16,
    brief: '"Tempa Greatsword atau Kite Shield dari logam Tier 2+ minimal Grade A untuk barisan depan!"',
    reqFormIds: ['greatsword', 'kite-shield'],
    reqMinTier: 2,
    reqMinGrade: 'A',
    rewardCoins: 520,
    rewardXp: 240,
    rewardBonus: { kind: 'stone', targetId: 'frost_crystal', amount: 1, label: '+1 Frost Crystal' },
  },
  {
    id: 'q-cryo-katana',
    title: 'Katana Embun Beku',
    clientName: 'Ronin Kaelen',
    faction: 'The Leyline Conclave',
    minLevel: 16,
    brief: '"Saya mencari Katana ber-Affinity Cryo minimal Grade A yang sanggup membelah api kawah."',
    reqFormIds: ['katana'],
    reqAffinity: 'Cryo',
    reqMinGrade: 'A',
    rewardCoins: 580,
    rewardXp: 280,
    rewardBonus: { kind: 'manaStones', amount: 8, label: '+8 Mana Stones' },
  },
  {
    id: 'q-master-plate',
    title: 'Zirah Pelat Penuh Benteng',
    clientName: 'Komandan Vael',
    faction: 'The Astral Wardens',
    minLevel: 36,
    brief: '"Tempa Heavy Plate atau Tower Shield dari logam T3+ dengan Grade S untuk ekspedisi retakan dimensi."',
    reqFormIds: ['heavy-plate', 'tower-shield'],
    reqMinTier: 3,
    reqMinGrade: 'S',
    rewardCoins: 1450,
    rewardXp: 520,
    rewardBonus: { kind: 'stone', targetId: 'void_essence', amount: 1, label: '+1 Void Essence' },
  },
];
