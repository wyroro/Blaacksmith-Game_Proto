import type { MetalEntry } from '../types/forge';

export type WorldEventId =
  | 'calm-skies'
  | 'meteor-shower'
  | 'total-eclipse'
  | 'leyline-surge'
  | 'calamity-drift'
  | 'dimensional-fracture';

export interface WorldEventDef {
  id: WorldEventId;
  name: string;
  shortTag: string;
  lore: string;
  effectSummary: string;
  badgeStyle: string;
  // Deterministic modifiers
  anomalyMasteryBonus: number;
  manaCapacityBonus: number;
  xpMultiplier: number;
  coinMultiplier: number;
  originVolatilityDelta?: {
    origins: string[];
    delta: number;
  };
  originPowerPctBonus?: {
    origins: string[];
    pct: number;
  };
  highTierVolatilityDelta?: number; // applies to T3+ metals
}

export const WORLD_EVENTS: WorldEventDef[] = [
  {
    id: 'calm-skies',
    name: 'Calm Forge Skies',
    shortTag: 'Normal',
    lore: 'Langit Khor-Vael tenang tanpa resonansi anomali. Hukum metalurgi berjalan pada nilai standar.',
    effectSummary: 'Kondisi standar (tidak ada modifier ekstrim).',
    badgeStyle: 'bg-[#1a1516] border-[#6b553d] text-[#d4c8b8]',
    anomalyMasteryBonus: 0,
    manaCapacityBonus: 0,
    xpMultiplier: 1.0,
    coinMultiplier: 1.0,
  },
  {
    id: 'meteor-shower',
    name: 'Meteor Shower',
    shortTag: 'Meteoric +',
    lore: 'Hujan bintang menghujani Kawah Hitam, menstabilkan kristal logam jatuh dari langit.',
    effectSummary: 'Logam Meteoric: -10 Volatility & +15% Base Power.',
    badgeStyle: 'bg-sky-950/80 border-sky-400/70 text-sky-200',
    anomalyMasteryBonus: 0,
    manaCapacityBonus: 0,
    xpMultiplier: 1.1,
    coinMultiplier: 1.0,
    originVolatilityDelta: {
      origins: ['meteoric'],
      delta: -10,
    },
    originPowerPctBonus: {
      origins: ['meteoric'],
      pct: 15,
    },
  },
  {
    id: 'total-eclipse',
    name: 'Total Eclipse',
    shortTag: 'Anomaly +12',
    lore: 'Matahari dan Bulan bersatu di garis khatulistiwa—saat paling sakral untuk Anomaly Forging.',
    effectSummary: '+12 Anomaly Mastery untuk paduan Opposing/Paradoxical (Solarite×Lunar, Magmaite×Froststeel).',
    badgeStyle: 'bg-purple-950/85 border-purple-400/75 text-purple-200',
    anomalyMasteryBonus: 12,
    manaCapacityBonus: 5,
    xpMultiplier: 1.15,
    coinMultiplier: 1.1,
  },
  {
    id: 'leyline-surge',
    name: 'Leyline Surge',
    shortTag: 'Mana +15',
    lore: 'Arus mana purba meluap dari Leyline Hollows, memperbesar kapasitas resonansi setiap rongga logam.',
    effectSummary: '+15 Metal Mana Capacity (C_metal) & +15% Forge XP.',
    badgeStyle: 'bg-cyan-950/85 border-cyan-400/75 text-cyan-200',
    anomalyMasteryBonus: 0,
    manaCapacityBonus: 15,
    xpMultiplier: 1.15,
    coinMultiplier: 1.0,
  },
  {
    id: 'calamity-drift',
    name: 'Calamity Drift',
    shortTag: 'Coin +25%',
    lore: 'Kabut radiasi dari The Scarred Wastes membuat harga persenjataan melonjak, namun logam tinggi menjadi lebih liar.',
    effectSummary: '+25% Nilai Jual & Hadiah Coin, tetapi +10 Volatility pada logam T3+.',
    badgeStyle: 'bg-rose-950/85 border-rose-400/75 text-rose-200',
    anomalyMasteryBonus: 0,
    manaCapacityBonus: 0,
    xpMultiplier: 1.2,
    coinMultiplier: 1.25,
    highTierVolatilityDelta: 10,
  },
  {
    id: 'dimensional-fracture',
    name: 'Dimensional Fracture',
    shortTag: 'Cosmic -20 Vol',
    lore: 'Retakan dimensi membuka celah ruang-waktu, menjinakkan sifat liar logam Extraterrestrial & Abyssal.',
    effectSummary: 'Logam Extraterrestrial & Abyssal: -20 Volatility & +10% Base Power.',
    badgeStyle: 'bg-fuchsia-950/85 border-fuchsia-400/75 text-fuchsia-200',
    anomalyMasteryBonus: 6,
    manaCapacityBonus: 0,
    xpMultiplier: 1.2,
    coinMultiplier: 1.15,
    originVolatilityDelta: {
      origins: ['extraterrestrial', 'abyssal', 'abyssal-and-wonders'],
      delta: -20,
    },
    originPowerPctBonus: {
      origins: ['extraterrestrial', 'abyssal', 'abyssal-and-wonders'],
      pct: 10,
    },
  },
];

export const FORGES_PER_EVENT_CYCLE = 3;

export function getWorldEventById(id: WorldEventId): WorldEventDef {
  return WORLD_EVENTS.find((e) => e.id === id) ?? WORLD_EVENTS[0];
}

export function getNextWorldEvent(currentId: WorldEventId): WorldEventDef {
  const idx = WORLD_EVENTS.findIndex((e) => e.id === currentId);
  return WORLD_EVENTS[(idx + 1) % WORLD_EVENTS.length];
}

export function matchesEventOrigin(metal: MetalEntry, origins: string[]): boolean {
  const norm = metal.origin.toLowerCase();
  return origins.some((o) => norm.includes(o.toLowerCase()));
}
