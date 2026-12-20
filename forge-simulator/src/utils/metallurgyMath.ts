import { getItemFormById } from '../data/itemForms';
import { matchesEventOrigin, type WorldEventDef } from '../data/worldEvents';
import type { StatModifierMap } from '../types/constellation';
import { generateItemName } from './nameGenerator';
import type {
  BlacksmithConfig,
  CatalystEntry,
  ConstraintViolation,
  CoreEntry,
  DeterministicMetrics,
  DiagnosticEntry,
  ForgeOutcomeType,
  ForgedItemResult,
  FurnaceHeatProfile,
  LiveMetallurgyPreview,
  ManaGrade,
  MetalEntry,
  OrganicEntry,
  PolarityRelation,
  QuenchEvaluationResult,
  QuenchMediumId,
  QuenchMediumPreset,
  RaceDefinition,
  RaceId,
  RankInfo,
  RarityTier,
  RuneEntry,
  StudioForgeSession,
  WorkbenchSelection,
} from '../types/forge';

export const RACES: RaceDefinition[] = [
  {
    id: 'human',
    name: 'Manusia',
    epithet: 'The Tempered',
    startSector: 'Pusat — Apprentice Hearth',
    color: '#e2e8f0',
    passiveTitle: 'Adaptive Mastery',
    passiveDesc: '+10% fleksibilitas stat & kompatibel penuh dengan semua material organik/darah.',
    tradeOffTitle: '0% Ketahanan Alami',
    tradeOffDesc: 'Tidak memiliki mitigasi panas/radiasi/tekanan bawaan di T3–T5.',
  },
  {
    id: 'ferrok_kin',
    name: 'Ferrok-Kin',
    epithet: 'The Iron-Lunged',
    startSector: 'Tenggara — Pyro-Metallurgist',
    color: '#f97316',
    passiveTitle: 'Lithic Resonance',
    passiveDesc: '+12 Burn Margin panas, -15 Clash Score logam berat/api, & toleransi tinggi.',
    tradeOffTitle: 'Mana Biologis D & Berat di Laut',
    tradeOffDesc: '-10 Kapasitas Mana Logam (C_metal) & penalti Clash pada material samudra.',
  },
  {
    id: 'aethel_born',
    name: 'Aethel-Born',
    epithet: 'The Ley-Veined',
    startSector: 'Utara — Runesmith & Soul-Binder',
    color: '#38bdf8',
    passiveTitle: 'Harmonic Etching',
    passiveDesc: '+15 Kapasitas Mana Logam (C_metal), +1 Slot Rune, & +15% efisiensi Mana.',
    tradeOffTitle: 'Alergi Voidsteel & Calamity Ore',
    tradeOffDesc: '+35 Volatility & +25 Clash Score bila menyentuh Voidsteel/Calamity Ore.',
  },
  {
    id: 'kineti_construct',
    name: 'Kineti-Construct',
    epithet: 'The Self-Forged',
    startSector: 'Barat Laut — Kinetic Artificer',
    color: '#eab308',
    passiveTitle: 'Body-as-Anvil',
    passiveDesc: '+8 Burn Margin presisi, kebal radiasi, & melonggarkan Anti-Complexity di T4.',
    tradeOffTitle: 'Tanpa Sinergi Organik/Darah',
    tradeOffDesc: "Menolak Craftsman's Blood, Soul-Link darah, & Lifesteal Bloodstone Iron.",
  },
  {
    id: 'pelagian',
    name: 'Pelagian',
    epithet: 'The Tide-Forged',
    startSector: 'Barat Daya — Armorsmith & Hazard-Tailor',
    color: '#10b981',
    passiveTitle: 'Hydrostatic Tempering',
    passiveDesc: '-20 Clash Score & +25% stat pada Thalassite, Pelagium, & Froststeel.',
    tradeOffTitle: '2x Rentan Panas Kering T3–T5',
    tradeOffDesc: '-12 Burn Margin & +20 Clash Score saat menempa Magmaite atau Solarite.',
  },
  {
    id: 'star_scarred',
    name: 'Star-Scarred',
    epithet: 'The Fractured',
    startSector: 'Timur Laut — Void-Handler & Relic-Restorer',
    color: '#a855f7',
    passiveTitle: 'Entropy Dampener',
    passiveDesc: '-25% Volatility & -20 Clash Score pada logam T4–T5 (Voidsteel, Chronosteel, dll).',
    tradeOffTitle: 'Logam T1 Tidak Stabil & Pariah',
    tradeOffDesc: '+15 Clash Score ketidakstabilan pada logam T1 (Iron/Copper/Silver).',
  },
];

export function getRaceDefinition(id: RaceId): RaceDefinition {
  return RACES.find((r) => r.id === id) ?? RACES[0];
}

export function getRankFromLevel(level: number): RankInfo {
  if (level <= 10) {
    return {
      name: 'Apprentice',
      maxFurnaceTier: 1,
      maxUpgrade: 15,
      canAnomalyForge: false,
      canPointOfNoReturn: false,
      canSingularity: false,
    };
  }
  if (level <= 25) {
    return {
      name: 'Journeyman',
      maxFurnaceTier: 2,
      maxUpgrade: 35,
      canAnomalyForge: false,
      canPointOfNoReturn: false,
      canSingularity: false,
    };
  }
  if (level <= 45) {
    return {
      name: 'Master Artisan',
      maxFurnaceTier: 3,
      maxUpgrade: 60,
      canAnomalyForge: false,
      canPointOfNoReturn: false,
      canSingularity: false,
    };
  }
  if (level <= 70) {
    return {
      name: 'Grandmaster',
      maxFurnaceTier: 4,
      maxUpgrade: 85,
      canAnomalyForge: true,
      canPointOfNoReturn: false,
      canSingularity: false,
    };
  }
  if (level <= 90) {
    return {
      name: 'Mythic-Smith',
      maxFurnaceTier: 4,
      maxUpgrade: 99,
      canAnomalyForge: true,
      canPointOfNoReturn: true,
      canSingularity: false,
    };
  }
  return {
    name: 'Forge-Ascendant',
    maxFurnaceTier: 5,
    maxUpgrade: 99,
    canAnomalyForge: true,
    canPointOfNoReturn: true,
    canSingularity: true,
  };
}

export const RARITY_BASE_EPI: Record<RarityTier, number> = {
  Normal: 100,
  Uncommon: 140,
  Rare: 200,
  Epic: 280,
  Legendary: 370,
  Mythos: 585,
  Godly: 820,
  Cosmic: 1100,
};

const RARITY_LIST: RarityTier[] = [
  'Normal',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
  'Mythos',
  'Godly',
  'Cosmic',
];

export function bumpRarity(rarity: RarityTier, steps: number): RarityTier {
  const idx = RARITY_LIST.indexOf(rarity);
  const next = Math.min(RARITY_LIST.length - 1, Math.max(0, idx + steps));
  return RARITY_LIST[next];
}

/** Exact 3-phase enhancement curve from Blueprint - Metallurgy Math & Vault Parser.md */
export function computeEnhancementMultiplier(level: number): number {
  const L = Math.max(0, Math.min(99, Math.round(level)));
  const f1 = 0.025 * Math.min(L, 30);
  let f2 = 0;
  if (L > 30) {
    const upper = Math.min(L, 70);
    for (let i = 31; i <= upper; i++) {
      f2 += 0.035 + 0.0005 * (i - 30);
    }
  }
  const f3 = 0.02 * Math.max(0, L - 70);

  let milestone = 0;
  if (L >= 75) milestone += 0.15;
  if (L >= 85) milestone += 0.25;
  if (L >= 90) milestone += 0.35;
  if (L >= 95) milestone += 0.45;
  if (L >= 99) milestone += 0.66;

  return Number((1 + f1 + f2 + f3 + milestone).toFixed(3));
}

/** Deterministic Mana Capacity table C_metal mapped from Mana Conductivity Grade (Iron Grade E = 25) */
export const MANA_CAPACITY_BY_GRADE: Record<ManaGrade, number> = {
  E: 25,
  D: 40,
  C: 55,
  B: 70,
  A: 85,
  S: 100,
  EX: 120,
  'EX+': 140,
};

/** Thermal Polarity scale P_metal (-3 Extreme Cryo .. 0 Neutral .. +3 Extreme Solar) for Quench Shock Index */
export function getMetalThermalPolarity(metal: MetalEntry): number {
  const id = metal.id.toLowerCase();
  if (id === 'froststeel') return -3;
  if (id === 'lunar-silver' || id === 'thalassite' || id === 'pelagium') return -2;
  if (
    id === 'voidsteel' ||
    id === 'chronosteel' ||
    id === 'aetherium-shard' ||
    id === 'nebulite' ||
    id === 'starlight-steel'
  ) {
    return -1;
  }
  if (id === 'solarite') return 3;
  if (id === 'magmaite') return 2;
  if (
    id === 'bloodstone-iron' ||
    id === 'dark-iron' ||
    id === 'fulgurite-gold' ||
    id === 'calamity-ore'
  ) {
    return 1;
  }
  // Fallback by primary affinity
  const aff = metal.primaryAffinity.toLowerCase();
  if (aff === 'frost') return -3;
  if (aff === 'water' || aff === 'lunar') return -2;
  if (aff === 'solar') return 3;
  if (aff === 'magma' || aff === 'fire') return 2;
  return 0;
}

export function computeMetalBrittleness(metal: MetalEntry): number {
  const base = (metal.stats.hardness - metal.stats.durability + 50) / 100;
  const extra = (metal.isInlayOnly ? 0.25 : 0) + (metal.stats.volatility >= 70 ? 0.25 : 0);
  return Number(clamp(base + extra, 0.15, 1.0).toFixed(2));
}

const PARADOX_PAIRS: Array<[string, string]> = [
  ['Creation', 'Void'],
  ['Creation', 'Entropy'],
  ['Creation', 'Calamity'],
  ['Time', 'Void'],
  ['Time', 'Calamity'],
  ['Time', 'Entropy'],
  ['Aether', 'Void'],
];

const OPPOSING_PAIRS: Array<[string, string]> = [
  ['Magma', 'Frost'],
  ['Fire', 'Frost'],
  ['Fire', 'Water'],
  ['Magma', 'Water'],
  ['Magma', 'Storm'],
  ['Solar', 'Lunar'],
  ['Solar', 'Frost'],
  ['Solar', 'Void'],
  ['Solar', 'Shadow'],
  ['Solar', 'Blood'],
  ['Solar', 'Water'],
  ['Light', 'Shadow'],
  ['Light', 'Void'],
  ['Light', 'Blood'],
  ['Light', 'Calamity'],
  ['Gravity', 'Air'],
  ['Gravity', 'Nebula'],
  ['Earth', 'Nebula'],
];

const HARMONIC_PAIRS: Array<[string, string]> = [
  ['Fire', 'Solar'],
  ['Fire', 'Magma'],
  ['Fire', 'Light'],
  ['Light', 'Solar'],
  ['Light', 'Aether'],
  ['Light', 'Starlight'],
  ['Lunar', 'Frost'],
  ['Lunar', 'Water'],
  ['Lunar', 'Starlight'],
  ['Frost', 'Water'],
  ['Water', 'Pressure'],
  ['Water', 'Storm'],
  ['Storm', 'Lightning'],
  ['Storm', 'Fluid'],
  ['Lightning', 'Aether'],
  ['Aether', 'Starlight'],
  ['Aether', 'Space'],
  ['Aether', 'Air'],
  ['Aether', 'Nebula'],
  ['Metal', 'Earth'],
  ['Metal', 'Gravity'],
  ['Metal', 'Starlight'],
  ['Earth', 'Gravity'],
  ['Shadow', 'Blood'],
  ['Shadow', 'Void'],
  ['Shadow', 'Calamity'],
  ['Blood', 'Calamity'],
  ['Void', 'Calamity'],
  ['Void', 'Entropy'],
  ['Time', 'Space'],
  ['Time', 'Nebula'],
  ['Time', 'Creation'],
  ['Creation', 'Solar'],
  ['Creation', 'Lunar'],
  ['Creation', 'Aether'],
];

function matchPair(a1: string, a2: string, pairs: Array<[string, string]>): boolean {
  const x = a1.toLowerCase();
  const y = a2.toLowerCase();
  return pairs.some(
    ([p, q]) =>
      (p.toLowerCase() === x && q.toLowerCase() === y) ||
      (p.toLowerCase() === y && q.toLowerCase() === x)
  );
}

export function getPolarityRelation(m1: MetalEntry, m2: MetalEntry | null): PolarityRelation {
  if (!m2) return 'Single';
  if (m1.id === m2.id) return 'Harmonic';

  const aff1 = [m1.primaryAffinity, m1.secondaryAffinity];
  const aff2 = [m2.primaryAffinity, m2.secondaryAffinity];

  for (const a of aff1) {
    for (const b of aff2) {
      if (matchPair(a, b, PARADOX_PAIRS)) return 'Paradoxical';
    }
  }
  for (const a of aff1) {
    for (const b of aff2) {
      if (matchPair(a, b, OPPOSING_PAIRS)) return 'Opposing';
    }
  }
  if (m1.primaryAffinity.toLowerCase() === m2.primaryAffinity.toLowerCase()) return 'Harmonic';
  for (const a of aff1) {
    for (const b of aff2) {
      if (matchPair(a, b, HARMONIC_PAIRS)) return 'Harmonic';
    }
  }
  return 'Neutral';
}

const KINTSUGI_PASSIVES = [
  'Golden Seam Resonance (+1 Conduit Slot & +20% Critical Damage)',
  'Shatter-Burst Scar (Pecahan emas meledakkan Fragile-Nova saat Crit)',
  'Scars of Defiance (+25% Damage saat Durability di bawah 50%)',
  'Alchemical Gilding (Anti-Korosi Mutlak & +15% Mana Flow sepanjang retakan)',
  'Echo of the Broken Hammer (Memicu 1 Echo Strike tertunda tiap kombo ke-4)',
];

/** Deterministic hash pick so Kintsugi passive never relies on RNG */
function pickDeterministicKintsugiPassive(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return KINTSUGI_PASSIVES[hash % KINTSUGI_PASSIVES.length];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function evaluateLiveMetallurgy(
  smith: BlacksmithConfig,
  selection: WorkbenchSelection,
  metals: MetalEntry[],
  cores: CoreEntry[],
  organics: OrganicEntry[],
  catalysts: CatalystEntry[],
  runes: RuneEntry[],
  worldEvent?: WorldEventDef,
  constellationBonus?: StatModifierMap
): LiveMetallurgyPreview {
  const targetForm = getItemFormById(selection.targetFormId);
  const isComplexMechanism = targetForm.isComplexMechanism;
  const rank = getRankFromLevel(smith.level);
  const m1 = metals.find((m) => m.id === selection.primaryMetalId) ?? metals[0];
  const m2 = selection.secondaryMetalId
    ? metals.find((m) => m.id === selection.secondaryMetalId) ?? null
    : null;
  const core = selection.coreId ? cores.find((c) => c.id === selection.coreId) ?? null : null;
  const organic = selection.organicId
    ? organics.find((o) => o.id === selection.organicId) ?? null
    : null;
  const catalyst = selection.catalystId
    ? catalysts.find((c) => c.id === selection.catalystId) ?? null
    : null;
  const selectedRunes = selection.runeIds
    .map((id) => runes.find((r) => r.id === id))
    .filter((r): r is RuneEntry => Boolean(r));

  const violations: ConstraintViolation[] = [];
  const diagnostics: DiagnosticEntry[] = [];

  const requiredThermalTier = Math.max(m1.thermalTier, m2?.thermalTier ?? 1);
  const deltaT = m2 ? Math.abs(m1.thermalTier - m2.thermalTier) : 0;
  const furnaceInsufficient = requiredThermalTier > rank.maxFurnaceTier;

  const polarity = getPolarityRelation(m1, m2);

  const hasPrimordial = m1.id === 'primordial-ore' || m2?.id === 'primordial-ore';
  const hasVoidsteel = m1.id === 'voidsteel' || m2?.id === 'voidsteel';
  const hasCalamity = m1.id === 'calamity-ore' || m2?.id === 'calamity-ore';
  const hasPelagium = m1.id === 'pelagium' || m2?.id === 'pelagium';
  const hasDryHeat =
    m1.id === 'magmaite' || m2?.id === 'magmaite' || m1.id === 'solarite' || m2?.id === 'solarite';
  const hasOcean =
    m1.id === 'thalassite' ||
    m2?.id === 'thalassite' ||
    hasPelagium ||
    m1.id === 'froststeel' ||
    m2?.id === 'froststeel';
  const hasBlood = m1.id === 'bloodstone-iron' || m2?.id === 'bloodstone-iron';
  const isAllColdWorked =
    (m1.id === 'froststeel' || m1.id === 'thalassite') &&
    (!m2 || m2.id === 'froststeel' || m2.id === 'thalassite');

  const isUnique1of1 = m1.isUnique1of1 || Boolean(m2?.isUnique1of1);

  // Racial modifiers
  let raceVolatilityFactor = 1;
  let raceThermalBonus = 0;
  let raceClashStabilization = 0;

  if (smith.race === 'star_scarred') {
    if (requiredThermalTier >= 4) {
      raceVolatilityFactor = 0.75;
      raceClashStabilization += 20;
    }
    if (m1.thermalTier === 1 || m2?.thermalTier === 1) {
      raceClashStabilization -= 15;
      violations.push({
        severity: 'warning',
        law: 'Trade-Off Star-Scarred',
        message: 'Aura hampa Star-Scarred mengganggu logam T1 (+15 Clash Score).',
      });
    }
  } else if (smith.race === 'ferrok_kin') {
    raceThermalBonus = 12;
    if (m1.stats.weight >= 60 || m1.primaryAffinity === 'Fire' || m1.primaryAffinity === 'Magma') {
      raceClashStabilization += 15;
    }
    if (hasOcean) {
      raceClashStabilization -= 10;
    }
  } else if (smith.race === 'aethel_born') {
    if (hasVoidsteel || hasCalamity) {
      raceClashStabilization -= 25;
      violations.push({
        severity: 'warning',
        law: 'Alergi Aethel-Born',
        message: 'Aethel-Born menderita alergi terhadap Voidsteel/Calamity Ore (+35 Volatility & +25 Clash Score).',
      });
    }
  } else if (smith.race === 'kineti_construct') {
    raceThermalBonus = 8;
    if (organic?.isBloodOrOrganicSoul || hasBlood) {
      violations.push({
        severity: 'warning',
        law: 'Trade-Off Kineti-Construct',
        message: 'Tubuh mekanis menolak sinergi organik/darah — Soul-Link darah & Lifesteal dinonaktifkan.',
      });
    }
  } else if (smith.race === 'pelagian') {
    if (hasOcean) raceClashStabilization += 20;
    if (hasDryHeat) {
      raceThermalBonus = -12;
      raceClashStabilization -= 20;
      violations.push({
        severity: 'warning',
        law: 'Trade-Off Pelagian (2x Rentan Panas)',
        message: 'Pelagian 2x rentan terhadap panas kering Magmaite/Solarite (-12 Burn Margin & +20 Clash Score).',
      });
    }
  }

  // Volatility calculation (with optional World Event modifier)
  const rawBaseVolatility = m2
    ? (m1.stats.volatility + m2.stats.volatility) / 2
    : m1.stats.volatility;
  const runeVol = selectedRunes.reduce((sum, r) => sum + r.volatilityDelta, 0);
  const allergyVol = smith.race === 'aethel_born' && (hasVoidsteel || hasCalamity) ? 35 : 0;

  let eventVolDelta = 0;
  let eventPowerBonusPct = 0;
  if (worldEvent) {
    if (
      worldEvent.originVolatilityDelta &&
      (matchesEventOrigin(m1, worldEvent.originVolatilityDelta.origins) ||
        (m2 && matchesEventOrigin(m2, worldEvent.originVolatilityDelta.origins)))
    ) {
      eventVolDelta += worldEvent.originVolatilityDelta.delta;
    }
    if (
      worldEvent.originPowerPctBonus &&
      (matchesEventOrigin(m1, worldEvent.originPowerPctBonus.origins) ||
        (m2 && matchesEventOrigin(m2, worldEvent.originPowerPctBonus.origins)))
    ) {
      eventPowerBonusPct += worldEvent.originPowerPctBonus.pct;
    }
    if (worldEvent.highTierVolatilityDelta && requiredThermalTier >= 3) {
      eventVolDelta += worldEvent.highTierVolatilityDelta;
    }
  }

  const effectiveVolatility = Math.max(
    0,
    Math.round(
      rawBaseVolatility * raceVolatilityFactor +
        (core?.volatilityDelta ?? 0) +
        (catalyst?.volatilityDelta ?? 0) +
        runeVol +
        allergyVol +
        eventVolDelta
    )
  );

  // =========================================================================
  // CHECK 0: FURNACE CEILING & SINGULARITY RANK LOCK (Deterministic Fatal)
  // =========================================================================
  let hasNonRescuableFatal = false;

  if (furnaceInsufficient) {
    hasNonRescuableFatal = true;
    const msg = `INSUFFICIENT FURNACE: Logam membutuhkan Tungku T${requiredThermalTier}, tetapi ${rank.name} (Lvl ${smith.level}) maksimal hanya T${rank.maxFurnaceTier}.`;
    violations.push({ severity: 'error', law: 'Thermal Tier Ceiling', message: msg });
    diagnostics.push({
      code: 'INSUFFICIENT_FURNACE',
      category: 'Metal',
      severity: 'fatal',
      title: 'Suhu Tungku Tidak Memadai',
      formula: `T_metal (T${requiredThermalTier}) > MaxFurnace (T${rank.maxFurnaceTier})`,
      detail: msg,
    });
  }

  if (isUnique1of1 && !rank.canSingularity) {
    hasNonRescuableFatal = true;
    const msg = `SINGULARITY RANK LOCK: Material Godly/Cosmic 1-of-1 hanya dapat ditempa oleh Forge-Ascendant (Lvl 91–100).`;
    violations.push({ severity: 'error', law: 'Hukum Tunggal (1-of-1)', message: msg });
    diagnostics.push({
      code: 'SINGULARITY_RANK_LOCK',
      category: 'Metal',
      severity: 'fatal',
      title: 'Kunci Peringkat Singularity (1-of-1)',
      formula: `Rank (${rank.name}, Lvl ${smith.level}) < Forge-Ascendant (Lvl 91)`,
      detail: msg,
    });
  } else if (isUnique1of1) {
    violations.push({
      severity: 'info',
      law: 'Finality Lock (1-of-1)',
      message: 'Artefak ini akan terdaftar di The Akashic Anvil & terkunci permanen (Synchronization 0–100%).',
    });
  }

  // =========================================================================
  // GROUP 1: LOGAM — Burn Margin, Alloy Rejection, & Quench Shock Index
  // =========================================================================
  const effectiveThermalControl =
    smith.thermalControl +
    Math.floor(smith.level * 0.15) +
    raceThermalBonus +
    (constellationBonus?.thermalControl ?? 0);
  const catalystCooling = catalyst ? Math.round(catalyst.aisReduction * 0.4) : 0;
  const requiredControl =
    requiredThermalTier * 14 + Math.floor(effectiveVolatility * 0.25) - catalystCooling;
  const burnMargin = effectiveThermalControl - requiredControl;

  if (burnMargin < 0) {
    hasNonRescuableFatal = true;
    const msg = `OVERHEATING / SLAG: Thermal Control efektif (${effectiveThermalControl}) kurang ${Math.abs(burnMargin)} poin dari ambang batas T${requiredThermalTier} (${requiredControl}) — logam hangus menjadi terak oksida!`;
    violations.push({ severity: 'error', law: 'Burn Margin < 0', message: msg });
    diagnostics.push({
      code: 'OVERHEATING_SLAG',
      category: 'Metal',
      severity: 'fatal',
      title: 'Overheating → Slag',
      formula: `BurnMargin = TC_eff (${effectiveThermalControl}) - ReqControl (${requiredControl}) = ${burnMargin} (< 0)`,
      detail: msg,
    });
  } else if (burnMargin < 10) {
    diagnostics.push({
      code: 'SLAG_INCLUSION',
      category: 'Metal',
      severity: 'damage',
      title: 'Slag Inclusion → Weak Spot',
      formula: `BurnMargin = ${burnMargin} (Zona tipis 0–9)`,
      detail: `SLAG INCLUSION: Margin suhu terlalu tipis (+${burnMargin}) menyisakan pengotor mikro (-10% Durability).`,
    });
  }

  // 1B. Alloy Rejection (Thermal Gap & Polarity Clash) + Deterministic Anomaly Mastery
  let polarityClashPenalty = 0;
  if (polarity === 'Harmonic') polarityClashPenalty = -15;
  else if (polarity === 'Opposing') polarityClashPenalty = hasPrimordial ? -5 : 40;
  else if (polarity === 'Paradoxical') polarityClashPenalty = hasPrimordial ? 10 : 70;

  const metalStabilizer =
    (m1.id === 'iron' || m2?.id === 'iron' ? 10 : 0) +
    (m1.id === 'iridium' || m2?.id === 'iridium' ? 15 : 0) +
    (m1.id === 'meteoric-iron' || m2?.id === 'meteoric-iron' ? 12 : 0);

  const catalystStabilization =
    (catalyst?.aisReduction ?? 0) +
    (core?.id === 'dual-polarity-core' && polarity === 'Opposing' ? 20 : 0) +
    metalStabilizer +
    (constellationBonus?.aisReduction ?? 0);

  const clashScore = m2
    ? Math.max(0, deltaT * 25 + polarityClashPenalty - catalystStabilization - raceClashStabilization)
    : 0;

  const catalystAnomalyBonus =
    (catalyst?.anomalyBonus ?? 0) +
    (core?.id === 'dual-polarity-core' ? 18 : 0) +
    (hasPrimordial ? 25 : 0) +
    (worldEvent?.anomalyMasteryBonus ?? 0) +
    (constellationBonus?.anomalyChance ?? 0);
  const anomalyVolatilityTotal =
    effectiveVolatility +
    Math.max(0, deltaT - 1) * 10 +
    (polarity === 'Paradoxical' ? 20 : polarity === 'Opposing' ? 8 : 0);
  const anomalyMastery = effectiveThermalControl + catalystAnomalyBonus - anomalyVolatilityTotal;

  const isAnomalyMode =
    selection.attemptAnomaly &&
    Boolean(m2) &&
    (polarity === 'Opposing' || polarity === 'Paradoxical') &&
    rank.canAnomalyForge;

  if (selection.attemptAnomaly && !rank.canAnomalyForge) {
    hasNonRescuableFatal = true;
    const msg = `ANOMALY RANK LOCK: Ritual Anomaly Forging baru terbuka pada peringkat Grandmaster (Lvl 46+).`;
    violations.push({ severity: 'error', law: 'Batas Rank Anomaly', message: msg });
    diagnostics.push({
      code: 'ANOMALY_RANK_LOCK',
      category: 'Metal',
      severity: 'fatal',
      title: 'Peringkat Belum Cukup untuk Anomaly',
      formula: `Level (${smith.level}) < 46 (Grandmaster)`,
      detail: msg,
    });
  }

  let hasAlloyRejection = false;
  const hasExtremeCatalyst =
    Boolean(catalyst && catalyst.tier >= 4) || hasPrimordial;

  if (m2) {
    if (isAnomalyMode) {
      if (anomalyMastery < 35) {
        hasAlloyRejection = true;
        diagnostics.push({
          code: 'ALLOY_REJECTION',
          category: 'Metal',
          severity: smith.keystones.kintsugiDoctrine ? 'rescued' : 'fatal',
          title: 'Alloy Rejection (Anomaly Window Gagal)',
          formula: `AnomalyMastery = TC_eff (${effectiveThermalControl}) + Bonus (${catalystAnomalyBonus}) - VolTotal (${anomalyVolatilityTotal}) = ${anomalyMastery} (< 35)`,
          detail: `ALLOY REJECTION: Penguasaan Anomaly (${anomalyMastery}) belum mencapai ambang kritis 35 untuk menyatukan ${m1.name} & ${m2.name} (${polarity}).`,
        });
      }
    } else {
      if (deltaT >= 3 && !hasExtremeCatalyst) {
        hasAlloyRejection = true;
        diagnostics.push({
          code: 'ALLOY_REJECTION',
          category: 'Metal',
          severity: smith.keystones.kintsugiDoctrine ? 'rescued' : 'fatal',
          title: 'Alloy Rejection (Thermal Gap Ekstrem)',
          formula: `ΔT = |T${m1.thermalTier} - T${m2.thermalTier}| = ${deltaT} (≥ 3 tanpa Katalis T4+/Primordial)`,
          detail: `ALLOY REJECTION: Selisih Thermal Tier ΔT = ${deltaT} antara ${m1.name} & ${m2.name} menolak penyatuan tanpa katalis tingkat lanjut.`,
        });
      } else if (clashScore >= 55) {
        hasAlloyRejection = true;
        diagnostics.push({
          code: 'ALLOY_REJECTION',
          category: 'Metal',
          severity: smith.keystones.kintsugiDoctrine ? 'rescued' : 'fatal',
          title: 'Alloy Rejection (Polarity Clash)',
          formula: `ClashScore = (ΔT ${deltaT} × 25) + Polarity (${polarityClashPenalty}) - Stab (${catalystStabilization + raceClashStabilization}) = ${clashScore} (≥ 55)`,
          detail: `ALLOY REJECTION: Benturan polaritas ${polarity} antara ${m1.name} dan ${m2.name} mencapai ClashScore ${clashScore} (≥ 55) — paduan memisah menjadi Unstable Scrap.`,
        });
      }
    }
  }

  // 1C. Quench Shock Index: |P_metal - P_quench| * Brittleness
  const isQuenchCatalyst = Boolean(catalyst && catalyst.kind.includes('Quench'));
  let metalPolarityValue = getMetalThermalPolarity(m1);
  let quenchMetalName = m1.name;
  let brittleness = computeMetalBrittleness(m1);
  const quenchPolarityValue = isQuenchCatalyst && catalyst ? catalyst.thermalPolarity : 0;

  if (m2 && isQuenchCatalyst && catalyst) {
    const p1 = getMetalThermalPolarity(m1);
    const p2 = getMetalThermalPolarity(m2);
    const diff1 = Math.abs(p1 - quenchPolarityValue) * computeMetalBrittleness(m1);
    const diff2 = Math.abs(p2 - quenchPolarityValue) * computeMetalBrittleness(m2);
    if (diff2 > diff1) {
      metalPolarityValue = p2;
      quenchMetalName = m2.name;
      brittleness = computeMetalBrittleness(m2);
    }
  }

  const rawQsi = isQuenchCatalyst
    ? Math.abs(metalPolarityValue - quenchPolarityValue) * brittleness
    : 0;
  const quenchShockIndex = Number(
    (catalyst?.id === 'primordial-ash' || hasPrimordial ? rawQsi * 0.5 : rawQsi).toFixed(2)
  );

  let hasHairlineFracture = false;
  if (isQuenchCatalyst && catalyst) {
    if (quenchShockIndex >= 2.2) {
      hasHairlineFracture = true;
      diagnostics.push({
        code: 'HAIRLINE_FRACTURE',
        category: 'Metal',
        severity: smith.keystones.kintsugiDoctrine ? 'rescued' : 'fatal',
        title: 'Quench Shock → Hairline Fracture',
        formula: `QSI = |P_metal (${metalPolarityValue}) - P_quench (${quenchPolarityValue})| × Brittleness (${brittleness}) = ${quenchShockIndex} (≥ 2.20)`,
        detail: `HAIRLINE FRACTURE: Mencelup ${quenchMetalName} (P=${metalPolarityValue}) ke ${catalyst.name} (P=${quenchPolarityValue}) memicu kejutan termal QSI ${quenchShockIndex} — bilah retak rambut!`,
      });
    } else if (quenchShockIndex >= 1.35) {
      diagnostics.push({
        code: 'QUENCH_STRESS',
        category: 'Metal',
        severity: 'damage',
        title: 'Quench Stress (Status Stressed)',
        formula: `QSI = |${metalPolarityValue} - (${quenchPolarityValue})| × ${brittleness} = ${quenchShockIndex} (1.35–2.19)`,
        detail: `QUENCH STRESS: Kejutan pendinginan ${catalyst.name} pada ${quenchMetalName} (QSI ${quenchShockIndex}) membuat struktur Stressed (-15% Durability, butuh Annealing).`,
      });
    }
  }

  // =========================================================================
  // GROUP 2: ORGANIK — Void Withering & Heat Tolerance Check
  // =========================================================================
  let organicDestroyed = false;
  const organicHeatTier =
    isAllColdWorked && !hasDryHeat ? Math.max(1, requiredThermalTier - 1) : requiredThermalTier;
  const organicMaxHeatTier = organic?.maxHeatTier ?? 5;

  if (organic) {
    // 2A. Void Withering
    if (hasVoidsteel && organic.isManaDependent && !catalyst?.sealsVoid && !hasPrimordial) {
      organicDestroyed = true;
      const msg = `VOID WITHERING: ${organic.name} layu seketika menjadi debu karena bersentuhan dengan Voidsteel tanpa isolator Void Flux / Primordial Ore.`;
      violations.push({ severity: 'warning', law: 'Void Withering', message: msg });
      diagnostics.push({
        code: 'VOID_WITHERING',
        category: 'Organic',
        severity: 'damage',
        title: 'Void Withering (Layu Instan)',
        formula: `Voidsteel ∧ ManaDependent(${organic.name}) ∧ ¬VoidSeal → Instant Withering`,
        detail: msg,
      });
    }

    // 2B. Heat Tolerance Check (T_contact > H_max)
    if (!organicDestroyed && organicHeatTier > organic.maxHeatTier) {
      organicDestroyed = true;
      const damageLabel =
        organic.category === 'Flora'
          ? 'CHARRED / SPLITTING'
          : organic.category === 'Fauna'
          ? 'BRITTLE / CALCIFIED'
          : 'THERMAL DENATURATION';
      const msg = `${damageLabel}: ${organic.name} (H_max T${organic.maxHeatTier}) rusak oleh panas logam T${organicHeatTier} — bonus organik hangus & -20% Durability.`;
      violations.push({ severity: 'warning', law: 'Heat Tolerance Check', message: msg });
      diagnostics.push({
        code: organic.category === 'Flora' ? 'ORGANIC_CHARRED' : 'ORGANIC_CALCIFIED',
        category: 'Organic',
        severity: 'damage',
        title: `${damageLabel} (${organic.name})`,
        formula: `T_metal (T${organicHeatTier}) > H_max (T${organic.maxHeatTier}) → ${damageLabel}`,
        detail: msg,
      });
    }

    if (organic.legality === 'Forbidden') {
      violations.push({
        severity: 'warning',
        law: 'The Flesh Edict — FORBIDDEN',
        message: `${organic.name} ILEGAL MUTLAK! Memicu Embargo Lintas Faksi, Inkuisisi, & risiko Ego Rebellion.`,
      });
    } else if (organic.legality === 'Restricted') {
      violations.push({
        severity: 'info',
        law: 'The Flesh Edict — Restricted',
        message: `${organic.name} memerlukan izin faksi / Renown Tier III+.`,
      });
    }
  }

  // =========================================================================
  // GROUP 3: CORE — Resonance Backpressure (E_core vs C_metal)
  // =========================================================================
  const m1Cap = MANA_CAPACITY_BY_GRADE[m1.manaGrade];
  const m2Cap = m2 ? MANA_CAPACITY_BY_GRADE[m2.manaGrade] : 0;
  let metalManaCapacity = Math.max(m1Cap, m2Cap);
  let capacitySourceName = m2 && m2Cap > m1Cap ? m2.name : m1.name;

  // Special lore exception: Voidsteel natively houses Void Heart (C_void = 120)
  if (hasVoidsteel && core?.id === 'void-heart') {
    metalManaCapacity = Math.max(metalManaCapacity, 120);
    capacitySourceName = 'Voidsteel (Void Cavity)';
  }
  if (catalyst?.id === 'liquid-starlight') metalManaCapacity += 15;
  if (organic?.id === 'saints-mage-hair' && !organicDestroyed) metalManaCapacity += 15;
  if (smith.race === 'aethel_born') metalManaCapacity += 15;
  if (smith.race === 'ferrok_kin') metalManaCapacity = Math.max(10, metalManaCapacity - 10);
  if (worldEvent?.manaCapacityBonus) metalManaCapacity += worldEvent.manaCapacityBonus;
  if (constellationBonus?.manaConductivity) {
    metalManaCapacity += constellationBonus.manaConductivity;
  }

  const coreOutput = core?.energyOutput ?? 0;
  const backpressure = core ? coreOutput - metalManaCapacity : 0;

  let coreHasManaLeak = false;
  let coreFractured = false;

  if (core) {
    if (backpressure > 20) {
      coreFractured = true;
      hasNonRescuableFatal = true;
      const msg = `CORE FRACTURE: ${core.name} (Output ${coreOutput}) melampaui kapasitas ${capacitySourceName} (${metalManaCapacity}) sebesar +${backpressure} Backpressure — rongga meledak!`;
      violations.push({ severity: 'error', law: 'Resonance Backpressure (> 20)', message: msg });
      diagnostics.push({
        code: 'CORE_FRACTURE',
        category: 'Core',
        severity: 'fatal',
        title: 'Core Fracture → Ledakan Tungku',
        formula: `Backpressure = E_core (${coreOutput}) - C_metal (${metalManaCapacity}) = +${backpressure} (> 20)`,
        detail: msg,
      });
    } else if (backpressure > 0) {
      coreHasManaLeak = true;
      const msg = `MANA LEAK: ${core.name} (Output ${coreOutput}) melampaui kapasitas ${capacitySourceName} (${metalManaCapacity}) sebesar +${backpressure} Backpressure (-50% daya Core & +15 Volatility).`;
      violations.push({ severity: 'warning', law: 'Resonance Backpressure (1–20)', message: msg });
      diagnostics.push({
        code: 'MANA_LEAK',
        category: 'Core',
        severity: 'damage',
        title: 'Resonance Backpressure → Mana Leak',
        formula: `Backpressure = E_core (${coreOutput}) - C_metal (${metalManaCapacity}) = +${backpressure} (1–20)`,
        detail: msg,
      });
    }
  }

  // =========================================================================
  // GROUP 4: ALAT & STRUKTUR — Tool Degradation & Anti-Complexity Seizure
  // =========================================================================
  const toolDegradationPct = Math.max(0, (requiredThermalTier - smith.hammerTier) * 30);

  if (toolDegradationPct >= 90) {
    hasNonRescuableFatal = true;
    const msg = `TOOL SHATTER (${toolDegradationPct}%): Palu T${smith.hammerTier} hancur seketika saat menghantam logam T${requiredThermalTier} — benda kerja remuk menjadi Slag!`;
    violations.push({ severity: 'error', law: 'Tool Degradation (≥ 90%)', message: msg });
    diagnostics.push({
      code: 'TOOL_SHATTER',
      category: 'Tool & Structure',
      severity: 'fatal',
      title: `Tool Degradation ${toolDegradationPct}% → Palu Hancur`,
      formula: `(T_metal ${requiredThermalTier} - T_hammer ${smith.hammerTier}) × 30% = ${toolDegradationPct}% (≥ 90%)`,
      detail: msg,
    });
  } else if (toolDegradationPct >= 60) {
    const msg = `TOOL DEGRADATION (${toolDegradationPct}%): Muka palu T${smith.hammerTier} penyok menghantam logam T${requiredThermalTier} — memicu Weak Spot (-25% Durability).`;
    violations.push({ severity: 'warning', law: 'Tool Degradation (60%)', message: msg });
    diagnostics.push({
      code: 'TOOL_DEGRADATION_SEVERE',
      category: 'Tool & Structure',
      severity: 'damage',
      title: `Tool Degradation ${toolDegradationPct}% (Weak Spot)`,
      formula: `(T_metal ${requiredThermalTier} - T_hammer ${smith.hammerTier}) × 30% = ${toolDegradationPct}%`,
      detail: msg,
    });
  } else if (toolDegradationPct > 0) {
    const msg = `TOOL DEGRADATION (${toolDegradationPct}%): Palu T${smith.hammerTier} mengalami aus 3x lebih cepat pada logam T${requiredThermalTier} (-10% Durability).`;
    violations.push({ severity: 'warning', law: 'Tool Degradation (30%)', message: msg });
    diagnostics.push({
      code: 'TOOL_DEGRADATION',
      category: 'Tool & Structure',
      severity: 'warning',
      title: `Tool Degradation ${toolDegradationPct}%`,
      formula: `(T_metal ${requiredThermalTier} - T_hammer ${smith.hammerTier}) × 30% = ${toolDegradationPct}%`,
      detail: msg,
    });
  }

  // 4B. Anti-Complexity Seizure
  let antiComplexitySeizure = false;
  if (isComplexMechanism) {
    if (smith.keystones.absolutePurity) {
      antiComplexitySeizure = true;
      hasNonRescuableFatal = true;
      const msg = `ANTI-COMPLEXITY SEIZURE: Keystone Absolute Purity mengunci mekanisme "${targetForm.name}" ke 0% di semua tier.`;
      violations.push({ severity: 'error', law: 'Keystone: Absolute Purity', message: msg });
      diagnostics.push({
        code: 'ANTI_COMPLEXITY_SEIZURE',
        category: 'Tool & Structure',
        severity: 'fatal',
        title: 'Anti-Complexity Seizure (Absolute Purity)',
        formula: `ComplexMechanism(${targetForm.name}) ∧ AbsolutePurity → Seizure`,
        detail: msg,
      });
    } else if (hasPelagium) {
      antiComplexitySeizure = true;
      hasNonRescuableFatal = true;
      const msg = `ANTI-COMPLEXITY SEIZURE: Aliran fluida Pelagium meremukkan engsel/roda gigi "${targetForm.name}".`;
      violations.push({ severity: 'error', law: 'Anti-Complexity Rule (Pelagium)', message: msg });
      diagnostics.push({
        code: 'ANTI_COMPLEXITY_SEIZURE',
        category: 'Tool & Structure',
        severity: 'fatal',
        title: 'Anti-Complexity Seizure (Pelagium)',
        formula: `Pelagium ∧ ComplexMechanism(${targetForm.name}) → Seizure`,
        detail: msg,
      });
    } else if (requiredThermalTier >= 5 || isUnique1of1) {
      antiComplexitySeizure = true;
      hasNonRescuableFatal = true;
      const msg = `ANTI-COMPLEXITY SEIZURE: Densitas kedaulatan logam T${requiredThermalTier} / 1-of-1 menghancurkan mekanisme "${targetForm.name}".`;
      violations.push({ severity: 'error', law: 'Anti-Complexity Rule (T5 / 1-of-1)', message: msg });
      diagnostics.push({
        code: 'ANTI_COMPLEXITY_SEIZURE',
        category: 'Tool & Structure',
        severity: 'fatal',
        title: 'Anti-Complexity Seizure (T5 / 1-of-1)',
        formula: `T_metal (T${requiredThermalTier}) ≥ 5 ∧ ComplexMechanism → Seizure`,
        detail: msg,
      });
    } else if (requiredThermalTier === 4) {
      if (smith.keystones.clockworkHeresy) {
        violations.push({
          severity: 'warning',
          law: 'Clockwork Heresy Aktif',
          message: `Clockwork Heresy menahan Seizure "${targetForm.name}" di T4 dengan harga mutlak: -50% Max Durability!`,
        });
      } else if (smith.race === 'kineti_construct') {
        violations.push({
          severity: 'warning',
          law: 'Body-as-Anvil (Kineti-Construct)',
          message: `Fisiologi Kineti-Construct mencegah Seizure "${targetForm.name}" di T4 (-20% Durability).`,
        });
      } else {
        antiComplexitySeizure = true;
        hasNonRescuableFatal = true;
        const msg = `ANTI-COMPLEXITY SEIZURE: Logam T4 + "${targetForm.name}" tanpa Keystone Clockwork Heresy menyebabkan roda gigi & engsel macet total lalu hancur!`;
        violations.push({ severity: 'error', law: 'Anti-Complexity Seizure (T4)', message: msg });
        diagnostics.push({
          code: 'ANTI_COMPLEXITY_SEIZURE',
          category: 'Tool & Structure',
          severity: 'fatal',
          title: 'Anti-Complexity Seizure (T4 tanpa Clockwork Heresy)',
          formula: `T_metal (T4) ≥ 4 ∧ ComplexMechanism ∧ ¬ClockworkHeresy → Seizure`,
          detail: msg,
        });
      }
    }
  }

  // Secondary non-fatal law checks (Inlay-only, Voidsteel Runes, Rune Slots)
  if (m1.isInlayOnly && !m2 && !targetForm.isInlayFriendly) {
    violations.push({
      severity: 'warning',
      law: 'Vitreous Fragility (Inlay/Frame Only)',
      message: `Fulgurite-Gold (EX+) terlalu rapuh sebagai ${targetForm.name} tunggal (-50% Durability).`,
    });
  }

  if (hasVoidsteel && selectedRunes.length > 0) {
    const nonNullRunes = selectedRunes.filter((r) => !r.isNullRune);
    if (nonNullRunes.length > 0 && !catalyst?.sealsVoid && !hasPrimordial) {
      violations.push({
        severity: 'warning',
        law: 'Pengecualian Voidsteel (Devouring Silence)',
        message: `Rune non-Nul (${nonNullRunes.map((r) => r.name).join(', ')}) terhapus oleh Voidsteel tanpa Void Flux.`,
      });
    }
  }

  if (smith.keystones.absolutePurity && selectedRunes.length > 0) {
    violations.push({
      severity: 'info',
      law: 'Keystone: Absolute Purity',
      message: 'Bonus +40% Raw Stat Absolute Purity tidak aktif selama masih ada Rune terukir.',
    });
  }

  // Mana Conductivity & Rune Slots
  const bestManaRank =
    Math.max(
      m1.manaRank,
      m2?.manaRank ?? 0,
      catalyst?.id === 'liquid-starlight' ? Math.min(8, m1.manaRank + 1) : 0,
      organic?.id === 'saints-mage-hair' && !organicDestroyed ? Math.min(8, m1.manaRank + 1) : 0
    ) + (smith.race === 'ferrok_kin' ? -1 : 0);
  const effectiveManaRank = clamp(bestManaRank, 1, 8);
  const maxRuneSlots =
    (effectiveManaRank <= 1 ? 0 : effectiveManaRank <= 3 ? 1 : effectiveManaRank <= 5 ? 2 : 3) +
    (smith.race === 'aethel_born' ? 1 : 0) +
    (constellationBonus?.runeSlots ?? 0);

  if (selectedRunes.length > maxRuneSlots) {
    violations.push({
      severity: 'warning',
      law: 'Batas Slot Rune',
      message: `Kisi logam saat ini mendukung maks. ${maxRuneSlots} Rune (terpasang ${selectedRunes.length}).`,
    });
  }
  for (const r of selectedRunes) {
    if (r.minManaRank > effectiveManaRank && !(r.isNullRune && hasVoidsteel)) {
      violations.push({
        severity: 'warning',
        law: 'Mana Conductivity Kurang',
        message: `Rune ${r.name} butuh Mana Conductivity minimal ${r.minManaLabel}.`,
      });
    }
  }

  // =========================================================================
  // DETERMINISTIC OUTCOME RESOLUTION (ZERO RNG!)
  // =========================================================================
  const hasKintsugiRescuableFailure = hasHairlineFracture || hasAlloyRejection;
  let predictedPrimaryOutcome: ForgeOutcomeType = 'STANDARD_ALLOY';

  if (hasNonRescuableFatal) {
    predictedPrimaryOutcome = 'SHATTERED_SLAG';
    if (smith.keystones.kintsugiDoctrine && hasKintsugiRescuableFailure) {
      diagnostics.push({
        code: 'KINTSUGI_BLOCKED',
        category: 'Kintsugi Salvage',
        severity: 'warning',
        title: 'Kintsugi Doctrine Tidak Dapat Menyelamatkan Kehancuran Total',
        formula: `NonRescuableFatal (Furnace/Burn/CoreFracture/Seizure/ToolShatter) > Kintsugi`,
        detail: `Kintsugi Doctrine hanya menyelamatkan Hairline Fracture & Alloy Rejection — ledakan Core / Overheating / Seizure menghancurkan rangka dasar.`,
      });
    }
  } else if (hasKintsugiRescuableFailure) {
    if (smith.keystones.kintsugiDoctrine) {
      predictedPrimaryOutcome = 'KINTSUGI_FORGED';
      const reasons: string[] = [];
      if (hasHairlineFracture) reasons.push(`Hairline Fracture (QSI ${quenchShockIndex})`);
      if (hasAlloyRejection) reasons.push(`Alloy Rejection`);
      diagnostics.push({
        code: 'KINTSUGI_SALVAGE',
        category: 'Kintsugi Salvage',
        severity: 'rescued',
        title: 'Kintsugi Doctrine — Penyelamatan Urat Emas!',
        formula: `${reasons.join(' + ')} + KintsugiDoctrine → KINTSUGI_FORGED (-15% Base + Passive)`,
        detail: `KINTSUGI SALVAGE: Keystone Kintsugi Doctrine menyegel ${reasons.join(' & ')} dengan urat emas cair menjadi item Kintsugi-Forged!`,
      });
    } else if (
      smith.keystones.calamityVessel &&
      hasAlloyRejection &&
      !hasHairlineFracture &&
      effectiveVolatility >= 50
    ) {
      predictedPrimaryOutcome = 'UNSTABLE_BLEND';
      diagnostics.push({
        code: 'CALAMITY_OVERRIDE',
        category: 'Metal',
        severity: 'warning',
        title: 'Calamity Vessel Menahan Alloy Rejection',
        formula: `AlloyRejection ∧ CalamityVessel ∧ Vol (${effectiveVolatility} ≥ 50) → UNSTABLE_BLEND`,
        detail: `CALAMITY VESSEL: Menekan kehancuran Alloy Rejection menjadi Unstable Blend penuh aura bencana.`,
      });
    } else {
      predictedPrimaryOutcome = 'SHATTERED_SLAG';
    }
  } else if (isAnomalyMode && anomalyMastery >= 35) {
    predictedPrimaryOutcome = 'ANOMALY_ALLOY';
  } else if (m2 && (clashScore >= 30 || deltaT >= 2)) {
    predictedPrimaryOutcome = 'UNSTABLE_BLEND';
  } else {
    predictedPrimaryOutcome = 'STANDARD_ALLOY';
  }

  // AIS Score for visual telemetry bar
  const aisScore = clamp(
    Math.round(
      clashScore +
        (burnMargin < 0 ? 40 : burnMargin < 10 ? 15 : 0) +
        (quenchShockIndex >= 2.2 ? 35 : quenchShockIndex >= 1.35 ? 18 : 0) +
        (backpressure > 20 ? 45 : backpressure > 0 ? 15 : 0) +
        (antiComplexitySeizure ? 45 : 0) +
        Math.round(effectiveVolatility * 0.25)
    ),
    0,
    100
  );

  // Estimated Rarity & Base EPI
  const rarityIdx = Math.max(
    RARITY_LIST.indexOf(m1.rarity),
    m2 ? RARITY_LIST.indexOf(m2.rarity) : 0
  );
  let estimatedRarity = RARITY_LIST[rarityIdx];
  if (predictedPrimaryOutcome === 'ANOMALY_ALLOY') {
    estimatedRarity = bumpRarity(estimatedRarity, 1);
  }

  const formBaseStat = targetForm.baseDamage ?? targetForm.baseDefense ?? 32;
  const formScale = 0.72 + formBaseStat / 150;
  let estimatedBaseEPI = Math.round(RARITY_BASE_EPI[estimatedRarity] * formScale);
  if (core && !coreFractured) {
    estimatedBaseEPI += coreHasManaLeak ? Math.round(core.powerBonus * 0.5) : core.powerBonus;
  }
  if (
    organic &&
    !organicDestroyed &&
    !(smith.race === 'kineti_construct' && organic.isBloodOrOrganicSoul)
  ) {
    estimatedBaseEPI += organic.powerBonus;
  }
  estimatedBaseEPI += selectedRunes.reduce((s, r) => s + r.powerBonus, 0);
  if (smith.race === 'human') estimatedBaseEPI = Math.round(estimatedBaseEPI * 1.1);
  if (smith.race === 'pelagian' && hasOcean) estimatedBaseEPI = Math.round(estimatedBaseEPI * 1.25);
  if (smith.keystones.absolutePurity && !isComplexMechanism && selectedRunes.length === 0) {
    estimatedBaseEPI = Math.round(estimatedBaseEPI * 1.4);
  }
  if (eventPowerBonusPct > 0) {
    estimatedBaseEPI = Math.round(estimatedBaseEPI * (1 + eventPowerBonusPct / 100));
  }

  const metrics: DeterministicMetrics = {
    burnMargin,
    requiredControl,
    effectiveThermalControl,
    clashScore,
    anomalyMastery,
    quenchShockIndex,
    metalPolarityValue,
    quenchPolarityValue,
    brittleness,
    coreOutput,
    metalManaCapacity,
    backpressure,
    toolDegradationPct,
    hammerTier: smith.hammerTier,
    organicHeatTier,
    organicMaxHeatTier,
  };

  return {
    targetForm,
    isComplexMechanism,
    rank,
    requiredThermalTier,
    deltaT,
    furnaceInsufficient,
    polarity,
    effectiveVolatility: effectiveVolatility + (coreHasManaLeak ? 15 : 0),
    aisScore,
    predictedPrimaryOutcome,
    maxRuneSlots,
    violations,
    diagnostics,
    metrics,
    // Always allow striking so players can inspect full deterministic Diagnostic Breakdown!
    canStrike: true,
    estimatedBaseEPI,
    estimatedRarity,
    isUnique1of1,
  };
}

export function executeForgeAttempt(
  smith: BlacksmithConfig,
  selection: WorkbenchSelection,
  preview: LiveMetallurgyPreview,
  metals: MetalEntry[],
  cores: CoreEntry[],
  organics: OrganicEntry[],
  catalysts: CatalystEntry[],
  runes: RuneEntry[]
): ForgedItemResult {
  const m1 = metals.find((m) => m.id === selection.primaryMetalId) ?? metals[0];
  const m2 = selection.secondaryMetalId
    ? metals.find((m) => m.id === selection.secondaryMetalId) ?? null
    : null;
  const core = selection.coreId ? cores.find((c) => c.id === selection.coreId) ?? null : null;
  const organic = selection.organicId
    ? organics.find((o) => o.id === selection.organicId) ?? null
    : null;
  const catalyst = selection.catalystId
    ? catalysts.find((c) => c.id === selection.catalystId) ?? null
    : null;
  const selectedRunes = selection.runeIds
    .map((id) => runes.find((r) => r.id === id))
    .filter((r): r is RuneEntry => Boolean(r));

  // 100% DETERMINISTIC OUTCOME (NO Math.random()!)
  const outcome: ForgeOutcomeType = preview.predictedPrimaryOutcome;
  const diagnostics: DiagnosticEntry[] = [...preview.diagnostics];
  const notes: string[] = [];

  let kintsugiPassive: string | undefined;
  if (outcome === 'KINTSUGI_FORGED') {
    const seed = `${m1.id}|${m2?.id ?? 'single'}|${preview.targetForm.id}|${catalyst?.id ?? 'none'}`;
    kintsugiPassive = pickDeterministicKintsugiPassive(seed);
    notes.push(
      'KINTSUGI SALVAGE (Deterministik): Retakan fatal diselamatkan oleh Keystone Kintsugi Doctrine dan ditambal urat emas!'
    );
  } else if (outcome === 'ANOMALY_ALLOY') {
    notes.push(
      `ANOMALY FORGING SUKSES (Deterministik): AnomalyMastery ${preview.metrics.anomalyMastery} ≥ 35 menaklukkan polaritas ${preview.polarity}!`
    );
  } else if (outcome === 'STANDARD_ALLOY') {
    notes.push(
      diagnostics.length === 0
        ? `TEMPAAN STABIL SEMPURNA (Deterministik): Seluruh 4 kelompok hukum fisika terpenuhi tanpa cacat.`
        : `TEMPAAN SELESAI DENGAN KERUSAKAN KOMPONEN: Periksa Diagnostic Breakdown untuk detail kerusakan material/alat.`
    );
  } else if (outcome === 'UNSTABLE_BLEND') {
    notes.push(
      `UNSTABLE BLEND (Deterministik): ClashScore ${preview.metrics.clashScore} / ΔT=${preview.deltaT} membentuk paduan berdaya puncak tinggi dengan micro-fissure.`
    );
  } else {
    const fatalCodes = diagnostics
      .filter((d) => d.severity === 'fatal')
      .map((d) => d.code)
      .join(', ');
    notes.push(
      `GAGAL DETERMINISTIK [${fatalCodes || 'SHATTERED_SLAG'}]: Lihat Diagnostic Breakdown di bawah untuk penyebab matematis pasti.`
    );
  }

  const targetForm = preview.targetForm;
  const isComplexMechanism = preview.isComplexMechanism;

  // Rarity resolution
  let rarity = preview.estimatedRarity;
  if (outcome === 'SHATTERED_SLAG') {
    rarity = 'Normal';
  }

  const rawMetalWeight = m2 ? (m1.stats.weight + m2.stats.weight) / 2 : m1.stats.weight;
  const weight = Math.max(1, Math.round(rawMetalWeight * targetForm.weightMultiplier));
  const speed = clamp(
    Math.round(targetForm.speedRating - Math.max(0, weight - 55) * 0.35),
    10,
    100
  );
  let durability = m2
    ? Math.round((m1.stats.durability + m2.stats.durability) / 2)
    : m1.stats.durability;
  let hardness = m2 ? Math.round((m1.stats.hardness + m2.stats.hardness) / 2) : m1.stats.hardness;
  const volatility = preview.effectiveVolatility;
  let manaEfficiency = Math.round(Math.max(m1.manaRank, m2?.manaRank ?? 0) * 18);

  const hasDiag = (code: string) => diagnostics.some((d) => d.code === code);
  const organicDamaged =
    hasDiag('VOID_WITHERING') || hasDiag('ORGANIC_CHARRED') || hasDiag('ORGANIC_CALCIFIED');

  if (catalyst) hardness = Math.min(100, hardness + catalyst.hardnessBonus);
  if (
    organic &&
    !organicDamaged &&
    !(smith.race === 'kineti_construct' && organic.isBloodOrOrganicSoul)
  ) {
    durability = Math.min(100, durability + Math.round(organic.durabilityBonus * 0.5));
  }
  if (smith.race === 'aethel_born') manaEfficiency = Math.round(manaEfficiency * 1.15);

  // Apply deterministic component damage penalties to durability
  if (hasDiag('SLAG_INCLUSION')) durability = Math.max(10, Math.round(durability * 0.9));
  if (hasDiag('QUENCH_STRESS')) durability = Math.max(10, Math.round(durability * 0.85));
  if (hasDiag('VOID_WITHERING')) durability = Math.max(10, Math.round(durability * 0.85));
  if (hasDiag('ORGANIC_CHARRED') || hasDiag('ORGANIC_CALCIFIED')) {
    durability = Math.max(10, Math.round(durability * 0.8));
  }
  if (hasDiag('TOOL_DEGRADATION')) durability = Math.max(10, Math.round(durability * 0.9));
  if (hasDiag('TOOL_DEGRADATION_SEVERE')) durability = Math.max(10, Math.round(durability * 0.75));

  const traits: string[] = [];
  const debuffs: string[] = [];

  if (m1.isInlayOnly && !m2 && !targetForm.isInlayFriendly) {
    durability = Math.round(durability * 0.5);
    debuffs.push(
      `Vitreous Fragility (-50% Durability karena Fulgurite-Gold pada ${targetForm.name} tanpa rangka keras)`
    );
  }
  if (isComplexMechanism && preview.requiredThermalTier === 4 && smith.keystones.clockworkHeresy) {
    durability = Math.round(durability * 0.5);
    traits.push(`Clockwork Heresy (T4 ${targetForm.name} Complex Assembly)`);
    debuffs.push('Clockwork Fragility (-50% Max Durability & risiko Gear-Jam)');
  } else if (
    isComplexMechanism &&
    preview.requiredThermalTier === 4 &&
    smith.race === 'kineti_construct' &&
    outcome !== 'SHATTERED_SLAG'
  ) {
    durability = Math.round(durability * 0.8);
    traits.push(`Body-as-Anvil (T4 ${targetForm.name} Kineti-Construct Tolerance)`);
    debuffs.push('Kineti Stress (-20% Durability dari mekanisme T4)');
  }

  if (smith.keystones.absolutePurity && !isComplexMechanism && selectedRunes.length === 0) {
    traits.push('Absolute Purity (+40% Raw Stats, 0% Kitbashing)');
  }

  if (core) {
    if (hasDiag('CORE_FRACTURE')) {
      debuffs.push(`CORE FRACTURE: ${core.name} pecah akibat +${preview.metrics.backpressure} Backpressure!`);
    } else if (hasDiag('MANA_LEAK')) {
      traits.push(`Core (Terkekang): ${core.name} (50% Output akibat Mana Leak)`);
      debuffs.push(`Mana Leak (+${preview.metrics.backpressure} Backpressure — menguras mana terus-menerus)`);
      debuffs.push(core.tradeOff);
    } else {
      traits.push(`Core: ${core.name} (Output ${core.energyOutput} ≤ Kapasitas ${preview.metrics.metalManaCapacity})`);
      debuffs.push(core.tradeOff);
    }
  }

  if (organic) {
    if (hasDiag('VOID_WITHERING')) {
      debuffs.push(`VOID WITHERING: ${organic.name} layu menjadi debu akibat Voidsteel!`);
    } else if (hasDiag('ORGANIC_CHARRED') || hasDiag('ORGANIC_CALCIFIED')) {
      debuffs.push(`HEAT FAILURE: ${organic.name} (H_max T${organic.maxHeatTier}) rusak di suhu T${preview.metrics.organicHeatTier}!`);
    } else if (smith.race === 'kineti_construct' && organic.isBloodOrOrganicSoul) {
      debuffs.push(`${organic.name} tidak bereaksi pada fisiologi Kineti-Construct.`);
    } else {
      traits.push(`Organic: ${organic.name} (${organic.primaryUse})`);
      if (organic.legality === 'Forbidden') {
        debuffs.push('THE FLESH EDICT VIOLATION: Buronan Lintas Faksi & Risiko Ego Rebellion');
      }
    }
  }

  if (selectedRunes.length > 0) {
    const voidErased =
      (m1.id === 'voidsteel' || m2?.id === 'voidsteel') &&
      !catalyst?.sealsVoid &&
      m1.id !== 'primordial-ore' &&
      m2?.id !== 'primordial-ore';
    for (const r of selectedRunes) {
      if (voidErased && !r.isNullRune) {
        debuffs.push(`Rune ${r.name} terhapus oleh Devouring Silence milik Voidsteel!`);
      } else {
        traits.push(`Rune ${r.name} (${r.meaning})`);
      }
    }
  }

  let baseEPI = preview.estimatedBaseEPI;
  if (outcome === 'ANOMALY_ALLOY') {
    baseEPI = Math.round(baseEPI * 1.35);
    hardness = Math.min(100, hardness + 10);
    traits.unshift(
      `ANOMALY TRAIT: ${m1.primaryAffinity} × ${m2?.primaryAffinity ?? 'Paradox'} Synthesis`
    );
    debuffs.push('Anomaly Instability (+15% biaya perawatan & risiko Overcharge)');
  } else if (outcome === 'UNSTABLE_BLEND') {
    baseEPI = Math.round(baseEPI * 1.12);
    durability = Math.max(15, Math.round(durability * 0.8));
    debuffs.push('Micro-Fissures (-20% Durability dari Unstable Blend)');
  } else if (outcome === 'KINTSUGI_FORGED') {
    baseEPI = Math.round(baseEPI * 0.85); // Exact -15% base stats
    traits.unshift(`KINTSUGI PASSIVE: ${kintsugiPassive}`);
    debuffs.push('Kintsugi Seam (-15% Base Stats & tanpa bonus Flawless)');
  } else if (outcome === 'SHATTERED_SLAG') {
    baseEPI = Math.round(baseEPI * 0.15);
    durability = 5;
    hardness = 10;
    debuffs.unshift('SHATTERED / SLAG: Hanya bisa didaur ulang menjadi 15–25% Scrap (Re-Smelt / Devourer of Scrap)');
  }

  let rawDamageOrDefense = baseEPI;
  if (smith.keystones.calamityVessel && outcome !== 'SHATTERED_SLAG') {
    const calamityBonusPct = Math.round(volatility * 1.2 + debuffs.length * 8);
    rawDamageOrDefense = Math.round(baseEPI * (1 + calamityBonusPct / 100));
    traits.push(`Calamity Vessel (+${calamityBonusPct}% Raw Damage dari Volatility & Debuffs)`);
    debuffs.push('Aura of Ruin (Mengikis durabilitas gear di sekitar secara pasif)');
  }

  const forgedName = generateItemName({
    form: targetForm,
    primaryMetal: m1,
    secondaryMetal: m2,
    core,
    isAnomaly: outcome === 'ANOMALY_ALLOY',
    isKintsugi: outcome === 'KINTSUGI_FORGED',
    isSlag: outcome === 'SHATTERED_SLAG',
    rarityTier: rarity,
    isUnique1of1: preview.isUnique1of1 && outcome !== 'SHATTERED_SLAG',
  });

  if (weight > 110) debuffs.push('Absolute Mass (-60% Attack Speed tanpa Gravity-Anchor Belt)');

  return {
    id: `forge-${Date.now()}`,
    timestamp: new Date().toLocaleTimeString('id-ID'),
    name: forgedName,
    formId: targetForm.id,
    formName: targetForm.name,
    formCategory: targetForm.category,
    statFocus: targetForm.statFocus,
    outcome,
    rarity,
    isUnique1of1: preview.isUnique1of1 && outcome !== 'SHATTERED_SLAG',
    deterministicMode: true,
    diagnostics,
    metrics: preview.metrics,
    baseEPI,
    stats: {
      rawDamageOrDefense,
      durability,
      hardness,
      weight,
      speed,
      volatility,
      manaEfficiency,
    },
    traits,
    debuffs,
    kintsugiPassive,
    notes,
    snapshot: {
      blacksmith: { ...smith, keystones: { ...smith.keystones } },
      formId: targetForm.id,
      primaryMetalId: m1.id,
      secondaryMetalId: m2?.id ?? null,
      coreId: core?.id ?? null,
      primaryMetal: m1.name,
      secondaryMetal: m2?.name ?? null,
      core: core?.name ?? null,
      organic: organic?.name ?? null,
      catalyst: catalyst?.name ?? null,
      runes: selectedRunes.map((r) => r.name),
      isComplexMechanism,
    },
  };
}

// ============================================================================
// INTERACTIVE 6-STEP FORGING STUDIO HELPERS (100% DETERMINISTIC)
// ============================================================================

export const QUENCH_MEDIA: QuenchMediumPreset[] = [
  {
    id: 'water',
    name: 'Water',
    thermalPolarity: -1,
    hardnessBonus: 6,
    aisReduction: 4,
    manaCapBonus: 0,
    volatilityDelta: 0,
    description: 'Pendinginan cepat klasik (P_quench = -1); tajam dan seimbang untuk baja standar.',
    tradeOff: 'Dapat memicu Quench Stress pada logam api ekstrem dengan brittleness tinggi.',
    fluidClass: 'from-sky-500/75 via-blue-600/80 to-slate-900',
  },
  {
    id: 'pine-resin-oil',
    name: 'Pine-Resin Oil',
    thermalPolarity: 0,
    hardnessBonus: 4,
    aisReduction: 8,
    manaCapBonus: 0,
    volatilityDelta: -4,
    description: 'Minyak getah lembut (P_quench = 0); paling aman menekan Quench Shock di hampir semua logam.',
    tradeOff: 'Bonus Hardness rendah dan berasap tebal pada suhu T4–T5.',
    fluidClass: 'from-amber-600/75 via-amber-800/80 to-stone-950',
  },
  {
    id: 'cryo-brine',
    name: 'Cryo-Brine',
    thermalPolarity: -3,
    hardnessBonus: 14,
    aisReduction: 6,
    manaCapBonus: 0,
    volatilityDelta: 2,
    description: 'Larutan garam gletser (P_quench = -3); +14 Hardness & resonansi Frost/Water maksimal.',
    tradeOff: 'QSI ekstrem (Hairline Fracture!) bila dipakai untuk Magmaite atau Solarite.',
    fluidClass: 'from-cyan-400/80 via-sky-600/85 to-indigo-950',
  },
  {
    id: 'liquid-mana',
    name: 'Liquid Mana',
    thermalPolarity: -2,
    hardnessBonus: 10,
    aisReduction: 14,
    manaCapBonus: 15,
    volatilityDelta: -6,
    description: 'Mana cair Leyline (P_quench = -2); menambah +15 Kapasitas Mana Logam untuk Core & Rune.',
    tradeOff: 'Memicu QSI tinggi terhadap logam Solar (+3) yang rapuh.',
    fluidClass: 'from-fuchsia-500/75 via-purple-600/80 to-indigo-950',
  },
  {
    id: 'blood-quench',
    name: 'Blood-Quench',
    thermalPolarity: 2,
    hardnessBonus: 12,
    aisReduction: 10,
    manaCapBonus: 0,
    volatilityDelta: 10,
    description: 'Pendingin darah Wyvern panas (P_quench = +2); memberi Awakened Edge & daya tahan aus.',
    tradeOff: 'QSI ekstrem (Hairline Fracture!) pada Froststeel / Thalassite & +10 Volatility.',
    fluidClass: 'from-rose-600/85 via-red-800/90 to-neutral-950',
  },
];

export function getQuenchMediumById(id: QuenchMediumId): QuenchMediumPreset {
  return QUENCH_MEDIA.find((q) => q.id === id) ?? QUENCH_MEDIA[1];
}

export function createInitialStudioSession(): StudioForgeSession {
  return {
    heat: 12,
    peakHeat: 12,
    coreSoak: 0,
    furnaceBurned: false,
    furnaceBurnDetail: null,
    reheatCount: 0,
    shapeProgress: 0,
    structuralStress: 0,
    qualityScore: 60,
    foldFluxCount: 0,
    perfectStrikes: 0,
    comboStreak: 0,
    maxComboStreak: 0,
    sloppyHits: 0,
    totalStrikes: 0,
    anvilFractured: false,
    quenchMediumId: 'pine-resin-oil',
    quenchDepth: 0,
    perfectQuench: false,
    quenched: false,
    quenchResult: null,
  };
}

/** Deterministic Furnace Zones driven by Thermal Tier, Burn Margin, & Dynamic Optimal Heat Window */
export function getFurnaceHeatProfile(
  preview: LiveMetallurgyPreview,
  m1: MetalEntry,
  m2: MetalEntry | null,
  optimalHeatWindow = 16
): FurnaceHeatProfile {
  const tier = preview.requiredThermalTier;
  const workMinByTier: Record<number, number> = { 1: 38, 2: 48, 3: 58, 4: 66, 5: 74 };
  const workMin = workMinByTier[tier] ?? 50;
  const optimalMin = workMin;
  const optimalMax = clamp(Math.round(optimalMin + optimalHeatWindow), workMin + 4, 92);

  // Burn limit scales deterministically with Burn Margin above optimalMax
  const marginAdjust = Math.round(preview.metrics.burnMargin * 0.28);
  const burnLimit = clamp(optimalMax + 5 + marginAdjust, optimalMax + 2, 97);

  const coolRatePerSec = 3.2 + tier * 0.8;

  const hasAdamantite = m1.id === 'adamantite' || m2?.id === 'adamantite';
  const hasNeutronium = m1.id === 'neutronium' || m2?.id === 'neutronium';
  const isPointOfNoReturn = hasAdamantite || hasNeutronium || preview.isUnique1of1;

  let pointOfNoReturnReason = '';
  if (hasAdamantite) {
    pointOfNoReturnReason = 'Adamantite terkunci oleh Shape Memory Lock (Point of No Return) — tidak dapat dipanaskan ulang!';
  } else if (hasNeutronium) {
    pointOfNoReturnReason = 'Neutronium memiliki Degenerate Matter Lock (Point of No Return) — Reheat mustahil!';
  } else if (preview.isUnique1of1) {
    pointOfNoReturnReason = 'Material 1-of-1 tunduk pada Finality Lock — hanya satu siklus tempa yang diizinkan!';
  }

  return {
    workMin,
    optimalMin,
    optimalMax,
    burnLimit,
    coolRatePerSec,
    isPointOfNoReturn,
    pointOfNoReturnReason,
  };
}

/** Deterministic Quench Shock evaluation for Step 4 Quench Tank */
export function evaluateQuenchSubmersion(
  m1: MetalEntry,
  m2: MetalEntry | null,
  medium: QuenchMediumPreset,
  kintsugiDoctrine: boolean,
  perfectQuench = false
): QuenchEvaluationResult {
  const hasPrimordial = m1.id === 'primordial-ore' || m2?.id === 'primordial-ore';
  let metalPolarity = getMetalThermalPolarity(m1);
  let brittleness = computeMetalBrittleness(m1);
  let targetMetalName = m1.name;

  if (m2) {
    const p1 = getMetalThermalPolarity(m1);
    const p2 = getMetalThermalPolarity(m2);
    const q1 = Math.abs(p1 - medium.thermalPolarity) * computeMetalBrittleness(m1);
    const q2 = Math.abs(p2 - medium.thermalPolarity) * computeMetalBrittleness(m2);
    if (q2 > q1) {
      metalPolarity = p2;
      brittleness = computeMetalBrittleness(m2);
      targetMetalName = m2.name;
    }
  }

  const rawQsi = Math.abs(metalPolarity - medium.thermalPolarity) * brittleness;
  const baseQsi = hasPrimordial ? rawQsi * 0.5 : rawQsi;
  const qsi = Number(Math.max(0, perfectQuench ? baseQsi - 0.25 : baseQsi).toFixed(2));
  const hairlineFracture = qsi >= 2.2;
  const quenchStress = !hairlineFracture && qsi >= 1.35;
  const kintsugiRescued = hairlineFracture && kintsugiDoctrine;

  const formula = `QSI = |P_metal (${metalPolarity}) - P_quench (${medium.thermalPolarity})| × Brittleness (${brittleness}) = ${qsi.toFixed(2)}${hasPrimordial ? ' (×0.5 Primordial)' : ''}`;

  let detail: string;
  if (kintsugiRescued) {
    detail = `KINTSUGI SALVAGE: Quench Shock QSI ${qsi.toFixed(2)} memicu Hairline Fracture pada ${targetMetalName} di dalam ${medium.name}, tetapi Kintsugi Doctrine menyegel retakan dengan urat emas!`;
  } else if (hairlineFracture) {
    detail = `HAIRLINE FRACTURE: Mencelup ${targetMetalName} (P=${metalPolarity}) ke ${medium.name} (P=${medium.thermalPolarity}) menghasilkan QSI ${qsi.toFixed(2)} (≥ 2.20) — struktur bilah retak fatal!`;
  } else if (quenchStress) {
    detail = `QUENCH STRESS: Kejutan pendinginan ${medium.name} pada ${targetMetalName} (QSI ${qsi.toFixed(2)}) membuat struktur Stressed (-15% Durability).`;
  } else {
    detail = `TEMPERING SEMPURNA: ${targetMetalName} mendingin merata di dalam ${medium.name} (QSI ${qsi.toFixed(2)} < 1.35, +${medium.hardnessBonus} Hardness).`;
  }

  return {
    mediumId: medium.id,
    mediumName: medium.name,
    qsi,
    metalPolarity,
    quenchPolarity: medium.thermalPolarity,
    brittleness,
    targetMetalName,
    hairlineFracture,
    kintsugiRescued,
    quenchStress,
    detail,
    formula,
  };
}

/** Synthesize final ForgedItemResult combining live deterministic math + interactive Steps 2-5 */
export function finalizeStudioForge(
  smith: BlacksmithConfig,
  selection: WorkbenchSelection,
  session: StudioForgeSession,
  metals: MetalEntry[],
  cores: CoreEntry[],
  organics: OrganicEntry[],
  catalysts: CatalystEntry[],
  runes: RuneEntry[],
  worldEvent?: WorldEventDef,
  constellationBonus?: StatModifierMap
): ForgedItemResult {
  const m1 = metals.find((m) => m.id === selection.primaryMetalId) ?? metals[0];
  const m2 = selection.secondaryMetalId
    ? metals.find((m) => m.id === selection.secondaryMetalId) ?? null
    : null;
  const quenchMedium = getQuenchMediumById(session.quenchMediumId);

  // Boost effective thermal control slightly for Fold & Flux mastery on secondary metal alloys
  const studioSmith: BlacksmithConfig = {
    ...smith,
    thermalControl: clamp(smith.thermalControl + session.foldFluxCount * 6, 0, 100),
  };

  // Run base deterministic evaluation (with Liquid Mana quench bonus folded in via virtual catalyst if needed)
  const effectiveSelection: WorkbenchSelection = {
    ...selection,
    // Step 4 quench replaces catalyst quench shock so we don't double-penalize
    catalystId: selection.catalystId,
  };

  const basePreview = evaluateLiveMetallurgy(
    studioSmith,
    effectiveSelection,
    metals,
    cores,
    organics,
    catalysts,
    runes,
    worldEvent,
    constellationBonus
  );

  // Re-evaluate Backpressure if Step 4 used Liquid Mana (+15 Metal Mana Capacity!)
  let diagnostics: DiagnosticEntry[] = basePreview.diagnostics.filter(
    (d) => d.code !== 'HAIRLINE_FRACTURE' && d.code !== 'QUENCH_STRESS' && d.code !== 'KINTSUGI_SALVAGE' && d.code !== 'KINTSUGI_BLOCKED'
  );
  const metrics: DeterministicMetrics = { ...basePreview.metrics };

  if (quenchMedium.manaCapBonus > 0 && selection.coreId) {
    const core = cores.find((c) => c.id === selection.coreId) ?? null;
    if (core) {
      metrics.metalManaCapacity += quenchMedium.manaCapBonus;
      metrics.backpressure = core.energyOutput - metrics.metalManaCapacity;
      diagnostics = diagnostics.filter((d) => d.code !== 'CORE_FRACTURE' && d.code !== 'MANA_LEAK');
      if (metrics.backpressure > 20) {
        diagnostics.push({
          code: 'CORE_FRACTURE',
          category: 'Core',
          severity: 'fatal',
          title: 'Core Fracture → Ledakan Tungku',
          formula: `Backpressure = E_core (${core.energyOutput}) - C_metal (${metrics.metalManaCapacity} incl. Liquid Mana) = +${metrics.backpressure} (> 20)`,
          detail: `CORE FRACTURE: ${core.name} (Output ${core.energyOutput}) melampaui kapasitas ${m1.name} (${metrics.metalManaCapacity}) sebesar +${metrics.backpressure} Backpressure — rongga meledak!`,
        });
      } else if (metrics.backpressure > 0) {
        diagnostics.push({
          code: 'MANA_LEAK',
          category: 'Core',
          severity: 'damage',
          title: 'Resonance Backpressure → Mana Leak',
          formula: `Backpressure = E_core (${core.energyOutput}) - C_metal (${metrics.metalManaCapacity}) = +${metrics.backpressure} (1–20)`,
          detail: `MANA LEAK: ${core.name} (Output ${core.energyOutput}) melampaui kapasitas (${metrics.metalManaCapacity}) sebesar +${metrics.backpressure} Backpressure (-50% daya Core & +15 Volatility).`,
        });
      }
    }
  }

  // Apply Fold & Flux clash reduction to Alloy Rejection
  if (m2 && session.foldFluxCount > 0) {
    const foldBonus = session.foldFluxCount * 15;
    metrics.clashScore = Math.max(0, metrics.clashScore - foldBonus);
    metrics.anomalyMastery += session.foldFluxCount * 10;
    if (
      (!selection.attemptAnomaly && metrics.clashScore < 55 && basePreview.deltaT < 3) ||
      (selection.attemptAnomaly && metrics.anomalyMastery >= 35)
    ) {
      diagnostics = diagnostics.filter((d) => d.code !== 'ALLOY_REJECTION');
    }
  }

  // Interactive Step 2 Furnace Overheat check
  if (session.furnaceBurned && !diagnostics.some((d) => d.code === 'OVERHEATING_SLAG')) {
    diagnostics.unshift({
      code: 'OVERHEATING_SLAG',
      category: 'Metal',
      severity: 'fatal',
      title: 'Furnace Overheating → Slag',
      formula: `PeakHeat (${Math.round(session.peakHeat)}%) > BurnLimit → Overheating`,
      detail:
        session.furnaceBurnDetail ??
        `OVERHEATING / SLAG: Batang ${m1.name} dipompa melampaui batas Burn Margin hingga teroksidasi hangus di dalam tungku!`,
    });
  }

  // Interactive Step 3 Anvil Stress 100% -> Hairline Fracture
  let hasHairlineFracture = false;
  if (session.anvilFractured) {
    hasHairlineFracture = true;
    diagnostics.push({
      code: 'HAIRLINE_FRACTURE',
      category: 'Metal',
      severity: smith.keystones.kintsugiDoctrine ? 'rescued' : 'fatal',
      title: 'Anvil Stress 100% → Hairline Fracture',
      formula: `StructuralStress (100%) ≥ 100% → Hairline Fracture`,
      detail: `HAIRLINE FRACTURE: Tekanan palu berlebih mencapai 100% Structural Stress di landasan — bilah retak rambut!`,
    });
  }

  // Interactive Step 4 Quench Tank QSI result
  const qRes =
    session.quenchResult ??
    evaluateQuenchSubmersion(m1, m2, quenchMedium, smith.keystones.kintsugiDoctrine);
  metrics.quenchShockIndex = qRes.qsi;
  metrics.metalPolarityValue = qRes.metalPolarity;
  metrics.quenchPolarityValue = qRes.quenchPolarity;
  metrics.brittleness = qRes.brittleness;

  if (qRes.hairlineFracture) {
    hasHairlineFracture = true;
    diagnostics.push({
      code: 'HAIRLINE_FRACTURE',
      category: 'Metal',
      severity: smith.keystones.kintsugiDoctrine ? 'rescued' : 'fatal',
      title: 'Quench Shock → Hairline Fracture',
      formula: qRes.formula,
      detail: qRes.detail,
    });
  } else if (qRes.quenchStress) {
    diagnostics.push({
      code: 'QUENCH_STRESS',
      category: 'Metal',
      severity: 'damage',
      title: 'Quench Stress (Status Stressed)',
      formula: qRes.formula,
      detail: qRes.detail,
    });
  }

  // Final deterministic outcome reconciliation
  const hasAlloyRejection = diagnostics.some((d) => d.code === 'ALLOY_REJECTION');
  const hasNonRescuableFatal = diagnostics.some(
    (d) =>
      d.severity === 'fatal' &&
      d.code !== 'HAIRLINE_FRACTURE' &&
      d.code !== 'ALLOY_REJECTION'
  );

  let finalOutcome: ForgeOutcomeType = 'STANDARD_ALLOY';
  if (hasNonRescuableFatal) {
    finalOutcome = 'SHATTERED_SLAG';
  } else if (hasHairlineFracture || hasAlloyRejection) {
    if (smith.keystones.kintsugiDoctrine) {
      finalOutcome = 'KINTSUGI_FORGED';
      if (!diagnostics.some((d) => d.code === 'KINTSUGI_SALVAGE')) {
        const causes = [
          hasHairlineFracture ? 'Hairline Fracture' : null,
          hasAlloyRejection ? 'Alloy Rejection' : null,
        ]
          .filter(Boolean)
          .join(' + ');
        diagnostics.push({
          code: 'KINTSUGI_SALVAGE',
          category: 'Kintsugi Salvage',
          severity: 'rescued',
          title: 'Kintsugi Doctrine — Penyelamatan Urat Emas!',
          formula: `${causes} + KintsugiDoctrine → KINTSUGI_FORGED (-15% Base + Passive)`,
          detail: `KINTSUGI SALVAGE: Keystone Kintsugi Doctrine menyegel ${causes} dengan urat emas menjadi item Kintsugi-Forged!`,
        });
      }
    } else if (
      smith.keystones.calamityVessel &&
      hasAlloyRejection &&
      !hasHairlineFracture &&
      basePreview.effectiveVolatility >= 50
    ) {
      finalOutcome = 'UNSTABLE_BLEND';
    } else {
      finalOutcome = 'SHATTERED_SLAG';
    }
  } else if (
    selection.attemptAnomaly &&
    m2 &&
    (basePreview.polarity === 'Opposing' || basePreview.polarity === 'Paradoxical') &&
    basePreview.rank.canAnomalyForge &&
    metrics.anomalyMastery >= 35
  ) {
    finalOutcome = 'ANOMALY_ALLOY';
  } else if (m2 && (metrics.clashScore >= 30 || basePreview.deltaT >= 2)) {
    finalOutcome = 'UNSTABLE_BLEND';
  } else {
    finalOutcome = 'STANDARD_ALLOY';
  }

  const adjustedPreview: LiveMetallurgyPreview = {
    ...basePreview,
    predictedPrimaryOutcome: finalOutcome,
    diagnostics,
    metrics,
  };

  const result = executeForgeAttempt(
    studioSmith,
    effectiveSelection,
    adjustedPreview,
    metals,
    cores,
    organics,
    catalysts,
    runes
  );

  // Apply Anvil Quality Score multiplier (0.82x .. 1.25x), Core Soak bonus, & Quench Hardness bonus
  if (result.outcome !== 'SHATTERED_SLAG') {
    const soakBonus = session.coreSoak >= 100 ? 15 : Math.round(session.coreSoak * 0.08);
    const effectiveQuality = Math.min(165, session.qualityScore + soakBonus);
    const qualityMult = clamp(0.82 + (effectiveQuality / 150) * 0.43, 0.82, 1.3);
    result.baseEPI = Math.round(result.baseEPI * qualityMult);
    result.stats.rawDamageOrDefense = Math.round(result.stats.rawDamageOrDefense * qualityMult);
    result.stats.hardness = Math.min(
      100,
      result.stats.hardness + quenchMedium.hardnessBonus + (session.perfectQuench ? 6 : 0)
    );
    if (session.perfectQuench) {
      result.traits.push('Masterwork Immersion (+6 HRD & -0.25 QSI Damping)');
    }

    // Apply Constellation Passive Bonuses (Durability, Weight Reduction, Crit Precision)
    if (constellationBonus) {
      if (constellationBonus.durabilityBonus) {
        result.stats.durability = Math.min(180, result.stats.durability + constellationBonus.durabilityBonus);
      }
      if (constellationBonus.weightReduction) {
        const wFactor = Math.max(0.45, 1 - constellationBonus.weightReduction / 100);
        result.stats.weight = Math.max(5, Math.round(result.stats.weight * wFactor));
      }
      if (constellationBonus.critPrecision) {
        const critScale = 1 + Math.min(0.35, constellationBonus.critPrecision * 0.006);
        result.baseEPI = Math.round(result.baseEPI * critScale);
        result.stats.rawDamageOrDefense = Math.round(result.stats.rawDamageOrDefense * critScale);
      }
    }
    if (session.coreSoak >= 100) {
      result.traits.push('Deep Core Soak (+15 Quality & Homogeneous Grain)');
    }
    if (session.maxComboStreak >= 3) {
      result.traits.push(`Rhythmic Mastery (Perfect Streak ×${session.maxComboStreak})`);
    }
    if (effectiveQuality >= 100) {
      result.traits.push(
        `Masterwork Anvil Symmetry (Quality ${effectiveQuality} · +${Math.round((qualityMult - 1) * 100)}% EPI)`
      );
    }
    if (session.foldFluxCount > 0 && m2) {
      result.traits.push(
        `Fold & Flux ×${session.foldFluxCount} (-${session.foldFluxCount * 15} Clash / +${session.foldFluxCount * 10} Anomaly Mastery)`
      );
    }
  }

  result.studioTelemetry = {
    qualityScore: session.qualityScore,
    perfectStrikes: session.perfectStrikes,
    maxComboStreak: session.maxComboStreak,
    coreSoak: Math.round(session.coreSoak),
    sloppyHits: session.sloppyHits,
    totalStrikes: session.totalStrikes,
    foldFluxCount: session.foldFluxCount,
    reheatCount: session.reheatCount,
    peakHeat: Math.round(session.peakHeat),
    quenchMediumName: quenchMedium.name,
  };

  return result;
}
