import { useMemo } from 'react';
import rawWorldDb from '@world-db';
import type {
  CatalystEntry,
  CoreEntry,
  ManaGrade,
  MetalEntry,
  OrganicEntry,
  RarityTier,
  RuneEntry,
} from '../types/forge';
import type { LegendaryNpcEntry } from '../data/phase3Data';

/** Defensive parsers so string YAML fields (e.g. "T4", "T5+", "EX+") never break math */
export function parseThermalTier(value: unknown, fallback = 1): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.min(5, Math.max(1, Math.round(value)));
  }
  if (typeof value === 'string') {
    const m = value.match(/(\d)/);
    if (m) {
      return Math.min(5, Math.max(1, Number.parseInt(m[1], 10)));
    }
  }
  return fallback;
}

export function parseNumberSafe(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.-]/g, '');
    const n = Number.parseFloat(cleaned);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

export function normalizeRarity(value: unknown): RarityTier {
  const s = String(value ?? 'Normal').trim().toLowerCase();
  if (s.includes('cosmic')) return 'Cosmic';
  if (s.includes('godly')) return 'Godly';
  if (s.includes('myth')) return 'Mythos';
  if (s.includes('legend')) return 'Legendary';
  if (s.includes('epic')) return 'Epic';
  if (s.includes('rare')) return 'Rare';
  if (s.includes('uncommon')) return 'Uncommon';
  return 'Normal';
}

const MANA_RANK_MAP: Record<ManaGrade, number> = {
  E: 1,
  D: 2,
  C: 3,
  B: 4,
  A: 5,
  S: 6,
  EX: 7,
  'EX+': 8,
};

export function parseManaGrade(value: unknown): { grade: ManaGrade; rank: number } {
  const raw = String(value ?? 'C').trim().toUpperCase();
  if (raw === 'EX+') return { grade: 'EX+', rank: 8 };
  if (raw.startsWith('EX')) return { grade: 'EX', rank: 7 };
  if (raw === 'S' || raw === 'A' || raw === 'B' || raw === 'C' || raw === 'D' || raw === 'E') {
    return { grade: raw, rank: MANA_RANK_MAP[raw] };
  }
  return { grade: 'C', rank: 3 };
}

/** Canonical Cores hydrated when 03-Cores/Entries/ is still empty in world_database.json */
const CANONICAL_CORES: CoreEntry[] = [
  {
    id: 'kinetic-spring',
    name: 'Kinetic Spring',
    rarity: 'Rare',
    thermalTier: 2,
    affinity: 'Metal',
    energyOutput: 20,
    powerBonus: 18,
    volatilityDelta: 6,
    aisDelta: 4,
    effect: 'Menyimpan energi pegas & membuka mode transformasi / recoil.',
    tradeOff: 'Rentan Gear-Jam saat over-compression.',
    isMechanical: true,
  },
  {
    id: 'wind-crystal',
    name: 'Wind Crystal',
    rarity: 'Rare',
    thermalTier: 2,
    affinity: 'Air',
    energyOutput: 35,
    powerBonus: 16,
    volatilityDelta: 8,
    aisDelta: 2,
    effect: 'Mengamplifikasi getaran akustik & kecepatan ayun.',
    tradeOff: 'Rapuh terhadap benturan tumpul berat.',
    isMechanical: false,
  },
  {
    id: 'astral-crystal',
    name: 'Astral Crystal',
    rarity: 'Rare',
    thermalTier: 2,
    affinity: 'Starlight',
    energyOutput: 40,
    powerBonus: 14,
    volatilityDelta: 5,
    aisDelta: -4,
    effect: 'Membaca spektrum panas & memperlebar presisi tempa.',
    tradeOff: 'Rentan retak di radiasi Solarite langsung.',
    isMechanical: false,
  },
  {
    id: 'aether-turbine',
    name: 'Aether Turbine',
    rarity: 'Epic',
    thermalTier: 3,
    affinity: 'Aether',
    energyOutput: 55,
    powerBonus: 28,
    volatilityDelta: 12,
    aisDelta: 6,
    effect: 'Menggerakkan mekanisme berat & Weight Offset hidrolik.',
    tradeOff: 'Menguras mana & berisik (-60% Stealth).',
    isMechanical: true,
  },
  {
    id: 'anti-rad-core',
    name: 'Anti-Rad Core',
    rarity: 'Epic',
    thermalTier: 3,
    affinity: 'Earth',
    energyOutput: 45,
    powerBonus: 15,
    volatilityDelta: -10,
    aisDelta: -10,
    effect: 'Menyaring radiasi Calamity & menstabilkan sirkuit panas-dingin.',
    tradeOff: 'Menambah bobot dan tidak memberi bonus ofensif.',
    isMechanical: true,
  },
  {
    id: 'monster-heart',
    name: 'Monster Heart',
    rarity: 'Epic',
    thermalTier: 3,
    affinity: 'Blood',
    energyOutput: 65,
    powerBonus: 32,
    volatilityDelta: 16,
    aisDelta: 8,
    effect: 'Memicu Symbiotic Bond, Lifesteal, & self-repair darah.',
    tradeOff: 'Memicu Blood Toll dan ditolak oleh Kineti-Construct.',
    isMechanical: false,
  },
  {
    id: 'storm-heart',
    name: 'Storm Heart',
    rarity: 'Legendary',
    thermalTier: 4,
    affinity: 'Lightning',
    energyOutput: 85,
    powerBonus: 42,
    volatilityDelta: 18,
    aisDelta: 6,
    effect: 'Generator petir badai untuk akselerasi proyektil & Shock AoE.',
    tradeOff: 'Overheat Cooldown & kejut balik di air dalam.',
    isMechanical: false,
  },
  {
    id: 'dual-polarity-core',
    name: 'Dual Polarity Core',
    rarity: 'Legendary',
    thermalTier: 4,
    affinity: 'Aether',
    energyOutput: 80,
    powerBonus: 36,
    volatilityDelta: -12,
    aisDelta: -18,
    effect: 'Menyelaraskan dua elemen berlawanan (Opposing Polarity) untuk Anomaly Forging.',
    tradeOff: 'Retak nonaktif bila dipaksa menengahi Paradoxical tanpa Primordial.',
    isMechanical: false,
  },
  {
    id: 'gravity-node',
    name: 'Gravity Node',
    rarity: 'Legendary',
    thermalTier: 4,
    affinity: 'Gravity',
    energyOutput: 75,
    powerBonus: 38,
    volatilityDelta: 14,
    aisDelta: 4,
    effect: 'Mengaktifkan Weight-Inversion & medan orbit melayang.',
    tradeOff: 'Jika terkena Dispel/Void, bobot asli langsung jatuh seketika.',
    isMechanical: true,
  },
  {
    id: 'dragon-stone',
    name: 'Dragon Stone',
    rarity: 'Mythos',
    thermalTier: 4,
    affinity: 'Fire',
    energyOutput: 90,
    powerBonus: 48,
    volatilityDelta: 20,
    aisDelta: 5,
    effect: 'Jantung api naga abadi; mendongkrak output Fire/Magma & tekanan piston.',
    tradeOff: 'Memancing agresi naga & risiko overheat ekstrem.',
    isMechanical: false,
  },
  {
    id: 'void-heart',
    name: 'Void Heart',
    rarity: 'Legendary',
    thermalTier: 4,
    affinity: 'Void',
    energyOutput: 88,
    powerBonus: 44,
    volatilityDelta: 22,
    aisDelta: 10,
    effect: 'Menghisap mantra musuh & memicu Silence saat Perfect Guard.',
    tradeOff: 'Menyedot mana pemilik saat kapasitas meluap.',
    isMechanical: false,
  },
];

/** Canonical 8 Catalysts synced with 07-Enchantments-and-Catalysts/Wiki Katalis & Media Pendingin.md */
const CANONICAL_CATALYSTS: CatalystEntry[] = [
  {
    id: 'pine-resin-oil',
    name: 'Pine-Resin Oil',
    kind: 'Quench',
    rarity: 'Normal',
    tier: 1,
    thermalPolarity: 0,
    aisReduction: 5,
    anomalyBonus: 3,
    hardnessBonus: 4,
    volatilityDelta: -4,
    sealsVoid: false,
    effect: 'Gentle even cooling (AIS -5), ideal for T1–T2 metals.',
    tradeOff: 'Burns away instantly on T3+ heat.',
  },
  {
    id: 'cryo-brine-solution',
    name: 'Cryo-Brine Solution',
    kind: 'Quench',
    rarity: 'Rare',
    tier: 2,
    thermalPolarity: -3,
    aisReduction: 8,
    anomalyBonus: 8,
    hardnessBonus: 12,
    volatilityDelta: 2,
    sealsVoid: false,
    effect: '+10% Hardness & boosts Frost/Water affinity (P_quench = -3).',
    tradeOff: 'Triggers Quench Shock / Hairline Fracture on Magmaite or Solarite!',
  },
  {
    id: 'storm-salt-flux',
    name: 'Storm-Salt Flux',
    kind: 'Flux',
    rarity: 'Rare',
    tier: 2,
    thermalPolarity: 0,
    aisReduction: 10,
    anomalyBonus: 10,
    hardnessBonus: 4,
    volatilityDelta: -5,
    sealsVoid: false,
    effect: 'AIS -10 on conductive alloys & accelerates Lightning/Air flow.',
    tradeOff: 'Wild workshop arcs without Copper grounding.',
  },
  {
    id: 'wyvern-blood-quench',
    name: 'Wyvern-Blood Quench',
    kind: 'Quench',
    rarity: 'Epic',
    tier: 3,
    thermalPolarity: 2,
    aisReduction: 12,
    anomalyBonus: 15,
    hardnessBonus: 10,
    volatilityDelta: 12,
    sealsVoid: false,
    effect: 'Awakened Edge (+15% Burn/Bleed) & extreme wear resistance (P_quench = +2).',
    tradeOff: 'Quench Shock on Froststeel/Thalassite & Volatility +12.',
  },
  {
    id: 'philosophers-dust',
    name: "Philosopher's Dust",
    kind: 'Flux',
    rarity: 'Legendary',
    tier: 4,
    thermalPolarity: 0,
    aisReduction: 25,
    anomalyBonus: 25,
    hardnessBonus: 6,
    volatilityDelta: -15,
    sealsVoid: false,
    effect: 'AIS -25 & cuts thermal gap penalty (ΔT = 2) by 50%.',
    tradeOff: 'Failed forge turns the alloy into worthless soft gold.',
  },
  {
    id: 'liquid-starlight',
    name: 'Liquid Starlight',
    kind: 'Quench',
    rarity: 'Legendary',
    tier: 4,
    thermalPolarity: -2,
    aisReduction: 20,
    anomalyBonus: 22,
    hardnessBonus: 14,
    volatilityDelta: -10,
    sealsVoid: false,
    effect: '+15 Metal Mana Capacity & stabilizes astral alloys (P_quench = -2).',
    tradeOff: 'Quench Shock on Solarite (+3) under high brittleness.',
  },
  {
    id: 'void-flux',
    name: 'Void Flux',
    kind: 'Flux',
    rarity: 'Mythos',
    tier: 5,
    thermalPolarity: -1,
    aisReduction: 25,
    anomalyBonus: 28,
    hardnessBonus: 8,
    volatilityDelta: -12,
    sealsVoid: true,
    effect: 'Locks Conceptual Seal on Voidsteel & prevents Void Withering.',
    tradeOff: 'Erases Light/Solar traits & drains smith mana.',
  },
  {
    id: 'primordial-ash',
    name: 'Primordial Ash',
    kind: 'Flux / Quench',
    rarity: 'Cosmic',
    tier: 5,
    thermalPolarity: 0,
    aisReduction: 40,
    anomalyBonus: 40,
    hardnessBonus: 18,
    volatilityDelta: -25,
    sealsVoid: true,
    effect: 'AIS -40, +40 Anomaly Mastery, & dampens 50% Quench Shock.',
    tradeOff: 'Single-use Tier 3 barter; failure permanently scars the forge.',
  },
];

/** Canonical Organic Materials synced with 11-Organic-Materials/ */
const CANONICAL_ORGANICS: OrganicEntry[] = [
  {
    id: 'ironwood',
    name: 'Ironwood',
    category: 'Flora',
    rarity: 'Uncommon',
    primaryUse: 'Hilt / Shaft',
    legality: 'Legal',
    affinity: 'Earth',
    maxHeatTier: 2,
    isManaDependent: false,
    powerBonus: 6,
    durabilityBonus: 14,
    aisDelta: -4,
    effect: 'Gagang super-kokoh penahan getaran benturan berat (H_max T2).',
    tradeOff: 'Hangus (Charred) pada logam T3+ & inert terhadap mana.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'ember-bark',
    name: 'Ember-Bark',
    category: 'Flora',
    rarity: 'Rare',
    primaryUse: 'Forge Fuel / Hilt',
    legality: 'Legal',
    affinity: 'Fire',
    maxHeatTier: 3,
    isManaDependent: false,
    powerBonus: 10,
    durabilityBonus: 6,
    aisDelta: -6,
    effect: 'Bahan bakar tungku elit pendorong suhu T3 & gagang tahan bara (H_max T3).',
    tradeOff: 'Hangus di T4+ & retak termal bila menyentuh Froststeel.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'ley-silk-vine',
    name: 'Ley-Silk Vine',
    category: 'Flora',
    rarity: 'Epic',
    primaryUse: 'Grip Binding / Bowstring',
    legality: 'Legal',
    affinity: 'Aether',
    maxHeatTier: 3,
    isManaDependent: true,
    powerBonus: 14,
    durabilityBonus: 8,
    aisDelta: -5,
    effect: 'Lilitan gagang penghantar sihir & penyambung mana (H_max T3).',
    tradeOff: 'Void Withering instan saat menyentuh Voidsteel; hangus di T4+.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'frost-willow',
    name: 'Frost-Willow',
    category: 'Flora',
    rarity: 'Epic',
    primaryUse: 'Cryo-Hilt / Sheath',
    legality: 'Legal',
    affinity: 'Frost',
    maxHeatTier: 2,
    isManaDependent: false,
    powerBonus: 12,
    durabilityBonus: 10,
    aisDelta: -5,
    effect: 'Sarung & gagang pendingin alami (H_max T2; aman di Froststeel).',
    tradeOff: 'Hangus / Splitting cepat bila terkena logam panas T3+.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'world-tree-heartwood',
    name: 'World-Tree Heartwood',
    category: 'Flora',
    rarity: 'Mythos',
    primaryUse: 'Regenerative Core Shaft',
    legality: 'Restricted',
    affinity: 'Aether',
    maxHeatTier: 4,
    isManaDependent: true,
    powerBonus: 26,
    durabilityBonus: 28,
    aisDelta: -15,
    effect: 'Penstabil kehidupan penangkal Entropy & regenerasi gagang (H_max T4).',
    tradeOff: 'Void Withering oleh Voidsteel; ditebang ilegal memicu kemurkaan Conclave.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'dire-boar-leather',
    name: 'Dire-Boar Leather',
    category: 'Fauna',
    rarity: 'Normal',
    primaryUse: 'Under-Weave Lining',
    legality: 'Legal',
    affinity: 'Earth',
    maxHeatTier: 2,
    isManaDependent: false,
    powerBonus: 4,
    durabilityBonus: 10,
    aisDelta: -2,
    effect: 'Lapisan kulit anti-selip ekonomis & stabil (H_max T2).',
    tradeOff: 'Mengeras / Hangus di atas T2; tanpa proteksi sihir.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'giant-spider-silk',
    name: 'Giant Spider-Silk',
    category: 'Fauna',
    rarity: 'Rare',
    primaryUse: 'Cut-Resistant Lining',
    legality: 'Legal',
    affinity: 'Shadow',
    maxHeatTier: 2,
    isManaDependent: false,
    powerBonus: 10,
    durabilityBonus: 14,
    aisDelta: -3,
    effect: 'Under-Weave super ringan & tahan sayat (H_max T2).',
    tradeOff: 'Mengeras rapuh dekat panas T3+ (+35% kerusakan api/magma).',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'wyvern-sinew',
    name: 'Wyvern Sinew',
    category: 'Fauna',
    rarity: 'Epic',
    primaryUse: 'Bowstring / Tendon',
    legality: 'Legal',
    affinity: 'Air',
    maxHeatTier: 3,
    isManaDependent: false,
    powerBonus: 18,
    durabilityBonus: 12,
    aisDelta: -2,
    effect: 'Tendon tegangan ekstrem untuk prostetik & busur berat (H_max T3).',
    tradeOff: 'Mengeras rapuh & putus di panas T4+.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'basalt-turtle-carapace',
    name: 'Basalt-Turtle Carapace',
    category: 'Fauna',
    rarity: 'Epic',
    primaryUse: 'Heat-Shield Isolator',
    legality: 'Legal',
    affinity: 'Magma',
    maxHeatTier: 4,
    isManaDependent: false,
    powerBonus: 14,
    durabilityBonus: 22,
    aisDelta: -8,
    effect: 'Isolator panas kaldera & pelindung benturan tumpul (H_max T4).',
    tradeOff: 'Berat (-15% Mobility) & retak kalsifikasi pada T5.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'ancient-dragonbone',
    name: 'Ancient Dragonbone',
    category: 'Fauna',
    rarity: 'Legendary',
    primaryUse: 'T4 Spine / Hilt',
    legality: 'Restricted',
    affinity: 'Fire',
    maxHeatTier: 4,
    isManaDependent: false,
    powerBonus: 28,
    durabilityBonus: 24,
    aisDelta: -8,
    effect: 'Tahan panas T4 & memancarkan aura Dragon Fear (H_max T4).',
    tradeOff: 'Retak Kalsifikasi di T5 & menarik agresi naga hidup.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'abyssal-leviathan-scale',
    name: 'Abyssal Leviathan-Scale',
    category: 'Fauna',
    rarity: 'Mythos',
    primaryUse: 'Abyssal Outer Lining',
    legality: 'Restricted',
    affinity: 'Water',
    maxHeatTier: 3,
    isManaDependent: false,
    powerBonus: 30,
    durabilityBonus: 30,
    aisDelta: -10,
    effect: 'Pelindung tekanan palung laut dalam & penyerap sihir air (H_max T3).',
    tradeOff: 'Retak di panas kering T4+ & meredupkan mantra Light.',
    isBloodOrOrganicSoul: false,
  },
  {
    id: 'craftsmans-blood',
    name: "Craftsman's Blood",
    category: 'Human-Taboo',
    rarity: 'Rare',
    primaryUse: 'Soul-Link Quench',
    legality: 'Legal',
    affinity: 'Blood',
    maxHeatTier: 4,
    isManaDependent: false,
    powerBonus: 16,
    durabilityBonus: 8,
    aisDelta: -8,
    effect: 'Membentuk Personal Soul-Link (-30% Blood Toll & +Battle-Tested XP).',
    tradeOff: 'Ditolak Kineti-Construct; menguap di suhu T5.',
    isBloodOrOrganicSoul: true,
  },
  {
    id: 'saints-mage-hair',
    name: "Saint's / Mage's Hair",
    category: 'Human-Taboo',
    rarity: 'Epic',
    primaryUse: 'Sacred Conduit Thread',
    legality: 'Restricted',
    affinity: 'Light',
    maxHeatTier: 4,
    isManaDependent: true,
    powerBonus: 20,
    durabilityBonus: 10,
    aisDelta: -10,
    effect: '+15 Kapasitas Mana Logam & membangkitkan Guardian Ego tenang (H_max T4).',
    tradeOff: 'Void Withering jika menyentuh Voidsteel; wajib izin The Flesh Edict.',
    isBloodOrOrganicSoul: true,
  },
  {
    id: 'heros-marrow-ash',
    name: "Hero's Marrow-Ash",
    category: 'Human-Taboo',
    rarity: 'Legendary',
    primaryUse: 'Ancestral Flux',
    legality: 'Restricted',
    affinity: 'Soul',
    maxHeatTier: 5,
    isManaDependent: true,
    powerBonus: 32,
    durabilityBonus: 14,
    aisDelta: -12,
    effect: 'Membangkitkan Ancestral Ego & tahan suhu hingga T5 (H_max T5).',
    tradeOff: 'Void Withering jika menyentuh Voidsteel; tuduhan Grave Desecration.',
    isBloodOrOrganicSoul: true,
  },
  {
    id: 'condensed-soul-shard',
    name: 'Condensed Soul-Shard',
    category: 'Human-Taboo',
    rarity: 'Mythos',
    primaryUse: 'Forbidden Soul-Infusion',
    legality: 'Forbidden',
    affinity: 'Soul',
    maxHeatTier: 5,
    isManaDependent: true,
    powerBonus: 48,
    durabilityBonus: 16,
    aisDelta: 12,
    effect: 'Memaksa kebangkitan Sentient Ego instan & tahan T5 (H_max T5).',
    tradeOff: 'ILEGAL MUTLAK (The Flesh Edict): Embargo Total & Void Withering!',
    isBloodOrOrganicSoul: true,
  },
];

/** Canonical 10 Runes synced with 07-Enchantments-and-Catalysts/Wiki Rune & Ukiran.md */
const CANONICAL_RUNES: RuneEntry[] = [
  { id: 'vael', name: 'Vael', meaning: 'Flow / Vitality', minManaRank: 3, minManaLabel: 'C', affinity: 'Aether', powerBonus: 10, volatilityDelta: -4, effect: '-15% Mana Cost & aliran stabil.' },
  { id: 'ael', name: 'Ael', meaning: 'Wind / Velocity', minManaRank: 2, minManaLabel: 'D', affinity: 'Air', powerBonus: 12, volatilityDelta: 2, effect: '+12% Attack / Draw Speed.' },
  { id: 'oros', name: 'Oros', meaning: 'Bastion / Endurance', minManaRank: 3, minManaLabel: 'C', affinity: 'Earth', powerBonus: 10, volatilityDelta: -5, effect: '+20% Max Durability & Block.' },
  { id: 'zeth', name: 'Zeth', meaning: 'Storm / Arc', minManaRank: 3, minManaLabel: 'C', affinity: 'Lightning', powerBonus: 16, volatilityDelta: 6, effect: 'Chain Lightning & akselerasi proyektil.' },
  { id: 'ignis', name: 'Ignis', meaning: 'Flame / Forge-Heat', minManaRank: 4, minManaLabel: 'B', affinity: 'Fire', powerBonus: 18, volatilityDelta: 8, effect: 'Burn DoT & Armor Melt.' },
  { id: 'glacies', name: 'Glacies', meaning: 'Frost / Permafrost', minManaRank: 5, minManaLabel: 'A', affinity: 'Frost', powerBonus: 18, volatilityDelta: 6, effect: 'Chill / Brittle & pendinginan kritis.' },
  { id: 'sanguis', name: 'Sanguis', meaning: 'Blood / Soul-Bind', minManaRank: 5, minManaLabel: 'A', affinity: 'Blood', powerBonus: 20, volatilityDelta: 10, effect: '+8% Lifesteal & Symbiotic Bond.' },
  { id: 'nul', name: 'Nul', meaning: 'Void / Erasure', minManaRank: 7, minManaLabel: 'EX', affinity: 'Void', powerBonus: 26, volatilityDelta: 12, effect: 'Dispel mutlak & satu-satunya Rune alami bagi Voidsteel.', isNullRune: true },
  { id: 'grav', name: 'Grav', meaning: 'Gravity / Mass-Control', minManaRank: 2, minManaLabel: 'D', affinity: 'Gravity', powerBonus: 22, volatilityDelta: 10, effect: 'Weight-Inversion & Gravity Well.' },
  { id: 'kronos', name: 'Kronos', meaning: 'Time / Stasis', minManaRank: 7, minManaLabel: 'EX', affinity: 'Time', powerBonus: 32, volatilityDelta: 20, effect: '-20% Cooldown & Echo Strike tertunda.' },
];

export interface WorldDatabaseState {
  meta: {
    generatedAt: string;
    version: string;
    totalEntriesInJson: number;
    metalsCount: number;
    weaponsCount: number;
    gearCount: number;
    npcsCount: number;
  };
  metals: MetalEntry[];
  cores: CoreEntry[];
  organics: OrganicEntry[];
  catalysts: CatalystEntry[];
  runes: RuneEntry[];
  legendaryNpcs: LegendaryNpcEntry[];
}

export function useWorldDatabase(): WorldDatabaseState {
  return useMemo(() => {
    const db = rawWorldDb as unknown as {
      meta?: {
        generatedAt?: string;
        version?: string;
        counts?: Record<string, number>;
      };
      metals?: Array<Record<string, unknown>>;
      cores?: Array<Record<string, unknown>>;
      legendaryNpcs?: Array<Record<string, unknown>>;
    };

    const parsedMetals: MetalEntry[] = (db.metals ?? []).map((raw) => {
      const baseStats = (raw.base_stats ?? {}) as Record<string, unknown>;
      const thermalTier = parseThermalTier(raw.thermal_tier, 1);
      const fallbackLvl = thermalTier === 1 ? 10 : thermalTier === 2 ? 32 : thermalTier === 3 ? 58 : thermalTier === 4 ? 80 : 95;
      const forgingLevel = Math.min(100, Math.max(1, Math.round(parseNumberSafe(raw.forging_level, fallbackLvl))));
      const { grade: manaGrade, rank: manaRank } = parseManaGrade(raw.mana_conductivity);
      const rarity = normalizeRarity(raw.rarity_tier);
      const tags = Array.isArray(raw.tags) ? raw.tags.map(String) : [];
      const name = String(raw.metal_name ?? raw.title ?? 'Unknown Metal');

      return {
        id: String(raw.id ?? name.toLowerCase().replace(/\s+/g, '-')),
        name,
        origin: String(raw.origin ?? 'Terrestrial'),
        rarity,
        thermalTier,
        thermalLabel: `T${thermalTier}`,
        forgingLevel,
        manaGrade,
        manaRank,
        primaryAffinity: String(raw.primary_affinity ?? 'Metal'),
        secondaryAffinity: String(raw.secondary_affinity ?? 'Earth'),
        stats: {
          weight: parseNumberSafe(baseStats.weight, 50),
          durability: parseNumberSafe(baseStats.durability, 50),
          hardness: parseNumberSafe(baseStats.hardness, 50),
          volatility: parseNumberSafe(baseStats.volatility, 10),
        },
        miningLocation: String(raw.mining_location ?? 'Unknown'),
        baseValue: String(raw.base_value ?? '—'),
        currencyTier: String(raw.currency_tier ?? 'Coin'),
        tags,
        summary: String(raw.summary ?? ''),
        isInlayOnly: tags.includes('inlay-only') || name.toLowerCase().includes('fulgurite'),
        isUnique1of1: tags.includes('1-of-1') || rarity === 'Godly' || rarity === 'Cosmic',
      };
    });

    // Sort metals cleanly by Thermal Tier -> Rarity -> Name
    const rarityOrder: Record<RarityTier, number> = {
      Normal: 1,
      Uncommon: 2,
      Rare: 3,
      Epic: 4,
      Legendary: 5,
      Mythos: 6,
      Godly: 7,
      Cosmic: 8,
    };

    parsedMetals.sort((a, b) => {
      if (a.thermalTier !== b.thermalTier) return a.thermalTier - b.thermalTier;
      if (rarityOrder[a.rarity] !== rarityOrder[b.rarity]) {
        return rarityOrder[a.rarity] - rarityOrder[b.rarity];
      }
      return a.name.localeCompare(b.name);
    });

    const parsedCores: CoreEntry[] =
      Array.isArray(db.cores) && db.cores.length > 0
        ? db.cores.map((c) => ({
            id: String(c.id ?? 'core'),
            name: String(c.core_name ?? c.title ?? 'Core'),
            rarity: normalizeRarity(c.rarity_tier),
            thermalTier: parseThermalTier(c.thermal_tier, 3),
            affinity: String(c.affinity ?? 'Aether'),
            energyOutput: parseNumberSafe(c.energy_output, 50),
            powerBonus: parseNumberSafe(c.power_bonus, 25),
            volatilityDelta: parseNumberSafe(c.volatility_delta, 10),
            aisDelta: parseNumberSafe(c.ais_delta, 5),
            effect: String(c.summary ?? ''),
            tradeOff: String(c.trade_off ?? ''),
            isMechanical: Boolean(c.is_mechanical),
          }))
        : CANONICAL_CORES;

    const parsedNpcs: LegendaryNpcEntry[] = (db.legendaryNpcs ?? []).map((n) => ({
      id: String(n.id ?? 'npc'),
      name: String(n.npc_name ?? n.title ?? 'Legendary Smith'),
      rank: String(n.rank ?? 'Grandmaster'),
      specialization: Array.isArray(n.specialization)
        ? n.specialization.map(String)
        : n.specialization
        ? [String(n.specialization)]
        : [],
      guildOrLocation: String(n.guild_or_location ?? 'Khor-Vael'),
      signatureCreation: String(n.signature_creation ?? '—'),
      maxThermalTier: parseThermalTier(n.max_thermal_tier, 4),
      forgingQuirk: String(n.forging_quirk ?? ''),
      summary: String(n.summary ?? ''),
    }));

    const counts = db.meta?.counts ?? {};
    return {
      meta: {
        generatedAt: db.meta?.generatedAt ?? new Date().toISOString(),
        version: db.meta?.version ?? '1.0.0',
        totalEntriesInJson: counts.total ?? parsedMetals.length,
        metalsCount: parsedMetals.length,
        weaponsCount: counts.weapons ?? 0,
        gearCount: counts.gear ?? 0,
        npcsCount: parsedNpcs.length,
      },
      metals: parsedMetals,
      cores: parsedCores,
      organics: CANONICAL_ORGANICS,
      catalysts: CANONICAL_CATALYSTS,
      runes: CANONICAL_RUNES,
      legendaryNpcs: parsedNpcs,
    };
  }, []);
}
