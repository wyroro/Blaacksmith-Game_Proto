import type { ItemAffinityType } from './economyData';
import type {
  BlacksmithConfig,
  CoreEntry,
  MetalEntry,
  OrganicEntry,
  RaceId,
} from '../types/forge';

export type FinishingBenchId =
  | 'tempering'
  | 'rune_carving'
  | 'organic_hilt'
  | 'core_calibration';

export type HamonProfileId =
  | 'none'
  | 'razor_edge'
  | 'balanced_hamon'
  | 'fortress_spine'
  | 'hydrostatic_press';

export interface DisciplineFinishingState {
  /** Which specialized benches were unlocked via NPC Relay Forging for this craft */
  relayUnlockedBenches: FinishingBenchId[];
  /** Bench 1: Differential Tempering & Hamon */
  hamonProfile: HamonProfileId;
  edgeBiasPct: number; // 0 (Spine) .. 100 (Razor Edge)
  /** Bench 2: Rune Carving & Ley-Circuit */
  runeEtchPrecision: number; // 0..100 from Chisel Etching Mini-Game
  runeEtchAttempts: number;
  runeBacklash: boolean;
  /** Bench 3: Organic Hilt & Ergonomic Binding */
  balancePointPct: number; // 0 (Pommel Speed) .. 50 (Neutral) .. 100 (Tip Cleave)
  /** Bench 4: Core Calibration & Kinetic Artifice */
  coreValvePct: number; // 0..100
}

export function createInitialDisciplineState(): DisciplineFinishingState {
  return {
    relayUnlockedBenches: [],
    hamonProfile: 'none',
    edgeBiasPct: 50,
    runeEtchPrecision: 0,
    runeEtchAttempts: 0,
    runeBacklash: false,
    balancePointPct: 50,
    coreValvePct: 50,
  };
}

export interface BenchAccessInfo {
  id: FinishingBenchId;
  name: string;
  shortName: string;
  domain: string;
  guildName: string;
  nativeUnlocked: boolean;
  nativeReason: string;
  relayCoinCost: number;
  relayManaCost: number;
  accent: 'gold' | 'teal' | 'amber' | 'danger';
  tagline: string;
}

export interface RunewordCircuitDef {
  id: string;
  sequence: [string, string];
  name: string;
  epiBonusPct: number;
  valueMultiplier: number;
  effectTitle: string;
  effectDesc: string;
  voidsteelCompatible: boolean;
}

export const RUNEWORD_CIRCUITS: RunewordCircuitDef[] = [
  {
    id: 'solar-cleave',
    sequence: ['vael', 'ignis'],
    name: 'Solar Cleave',
    epiBonusPct: 45,
    valueMultiplier: 1.45,
    effectTitle: 'Gelombang Api Penembus Zirah',
    effectDesc: 'Tebasan meluncurkan busur api jarak menengah yang melelehkan pelat zirah lawan.',
    voidsteelCompatible: false,
  },
  {
    id: 'superconductor-shatter',
    sequence: ['glacies', 'zeth'],
    name: 'Superconductor Shatter',
    epiBonusPct: 50,
    valueMultiplier: 1.5,
    effectTitle: 'Ledakan Rantai Petir Beku',
    effectDesc: 'Membekukan struktur target lalu melepaskan kilat bertegangan ekstrem tanpa hambatan.',
    voidsteelCompatible: false,
  },
  {
    id: 'immortal-bulwark',
    sequence: ['oros', 'sanguis'],
    name: 'Immortal Bulwark',
    epiBonusPct: 42,
    valueMultiplier: 1.42,
    effectTitle: 'Regenerasi Baja dari Darah',
    effectDesc: 'Setiap benturan menyerap vitalitas musuh untuk memperbaiki retakan mikro senjata.',
    voidsteelCompatible: false,
  },
  {
    id: 'delayed-singularity',
    sequence: ['grav', 'kronos'],
    name: 'Delayed Singularity',
    epiBonusPct: 65,
    valueMultiplier: 1.75,
    effectTitle: 'Hantaman Gravitasi Tertunda (2s)',
    effectDesc: 'Menyimpan massa tebasan di celah waktu lalu meledakkannya 2 detik kemudian tanpa bisa ditangkis.',
    voidsteelCompatible: false,
  },
  {
    id: 'quiet-severance',
    sequence: ['nul', 'vael'],
    name: 'Quiet Severance',
    epiBonusPct: 55,
    valueMultiplier: 1.6,
    effectTitle: 'Pemutus Mantra Sunyi',
    effectDesc: 'Menghapus perisai sihir & membungkam mantra lawan dalam satu ayunan (kompatibel Voidsteel!).',
    voidsteelCompatible: true,
  },
  {
    id: 'tempest-conduit',
    sequence: ['ael', 'zeth'],
    name: 'Tempest Conduit',
    epiBonusPct: 40,
    valueMultiplier: 1.38,
    effectTitle: 'Koil Badai Kecepatan Tinggi',
    effectDesc: 'Mempercepat ayunan & menyimpan muatan petir di setiap gerakan senjata.',
    voidsteelCompatible: false,
  },
];

export function detectRunewordCircuit(runeIds: string[]): RunewordCircuitDef | null {
  if (runeIds.length < 2) return null;
  for (let i = 0; i < runeIds.length - 1; i++) {
    const a = runeIds[i];
    const b = runeIds[i + 1];
    const found = RUNEWORD_CIRCUITS.find(
      (rw) => rw.sequence[0] === a && rw.sequence[1] === b
    );
    if (found) return found;
  }
  return null;
}

export interface HamonProfileDef {
  id: HamonProfileId;
  name: string;
  edgeRange: [number, number];
  epiBonusPct: number;
  durabilityDelta: number;
  patternLabel: string;
  desc: string;
  pelagianOnly?: boolean;
}

export const HAMON_PROFILES: HamonProfileDef[] = [
  {
    id: 'fortress_spine',
    name: 'Fortress Spine (Suguha)',
    edgeRange: [0, 34],
    epiBonusPct: 12,
    durabilityDelta: 32,
    patternLabel: 'Garis Lurus Pelindung',
    desc: 'Lapisan tanah liat tebal melindungi punggung bilah — Durability raksasa & tahan patah.',
  },
  {
    id: 'balanced_hamon',
    name: 'Balanced Hamon (Gunome)',
    edgeRange: [35, 65],
    epiBonusPct: 20,
    durabilityDelta: 14,
    patternLabel: 'Ombak Hamon Klasik',
    desc: 'Keseimbangan sempurna antara ketajaman mata bilah & kelenturan tulang punggung.',
  },
  {
    id: 'razor_edge',
    name: 'Razor Edge (Notare)',
    edgeRange: [66, 100],
    epiBonusPct: 28,
    durabilityDelta: -10,
    patternLabel: 'Gelombang Tajam Ekstrem',
    desc: 'Konsentrasi panas ekstrem di ujung mata bilah — ketajaman & Armor Pierce luar biasa!',
  },
  {
    id: 'hydrostatic_press',
    name: 'Hydrostatic Pressure (Pelagian)',
    edgeRange: [0, 100],
    epiBonusPct: 26,
    durabilityDelta: 22,
    patternLabel: 'Tekanan Palung Samudra',
    desc: 'Eksklusif Pelagian: memadatkan kisi logam dengan tekanan air dalam tanpa risiko panas kering.',
    pelagianOnly: true,
  },
];

export function getHamonProfileForEdgeBias(
  edgeBiasPct: number,
  useHydrostatic: boolean
): HamonProfileDef {
  if (useHydrostatic) {
    return HAMON_PROFILES.find((h) => h.id === 'hydrostatic_press')!;
  }
  if (edgeBiasPct <= 34) return HAMON_PROFILES[0];
  if (edgeBiasPct <= 65) return HAMON_PROFILES[1];
  return HAMON_PROFILES[2];
}

/**
 * Evaluates which of the 4 Specialized Finishing Benches are NATIVE to the player's
 * Race / Constellation Build vs which require Multi-Smith Relay Forging!
 */
export function evaluateAllBenchAccess(params: {
  race: RaceId;
  allocatedNodeIds: string[];
  sandboxUnlockAll: boolean;
}): Record<FinishingBenchId, BenchAccessInfo> {
  const { race, allocatedNodeIds, sandboxUnlockAll } = params;
  const hasSectorNotable = (prefix: string, extraKeystoneIds: string[] = []) =>
    allocatedNodeIds.some(
      (id) =>
        (id.startsWith(prefix) && id.includes('notable')) ||
        extraKeystoneIds.includes(id)
    );

  const relayDiscount = race === 'human' ? 0.7 : 1.0;
  const ferrokRuneSurcharge = race === 'ferrok_kin' ? 1.25 : 1.0;

  const temperingNative =
    sandboxUnlockAll ||
    race === 'ferrok_kin' ||
    race === 'pelagian' ||
    hasSectorNotable('southeast', ['kintsugi_doctrine', 'blood_quench_pact']) ||
    hasSectorNotable('southwest', ['weight_of_the_world']);

  const runeNative =
    sandboxUnlockAll ||
    race === 'aethel_born' ||
    race === 'star_scarred' ||
    hasSectorNotable('north', ['absolute_purity', 'resonance_cascade']);

  const organicNative =
    sandboxUnlockAll ||
    race === 'human' ||
    race === 'pelagian' ||
    hasSectorNotable('southwest', ['weight_of_the_world']);

  const coreNative =
    sandboxUnlockAll ||
    race === 'kineti_construct' ||
    race === 'star_scarred' ||
    hasSectorNotable('northwest', ['clockwork_heresy']) ||
    hasSectorNotable('northeast', ['calamity_vessel', 'borrowed_era']);

  return {
    tempering: {
      id: 'tempering',
      name: 'Differential Tempering & Hamon',
      shortName: 'HAMON TEMPER',
      domain: 'Pyro-Metallurgist / Armorsmith',
      guildName: 'The Ironbound Guild',
      nativeUnlocked: temperingNative,
      nativeReason:
        race === 'ferrok_kin'
          ? 'Keahlian Alami Ferrok-Kin (+15% Hamon Power)'
          : race === 'pelagian'
          ? 'Hydrostatic Tempering Alami Pelagian'
          : 'Terbuka lewat Sektor Tenggara/Barat Daya Konstelasi',
      relayCoinCost: Math.round(45 * relayDiscount),
      relayManaCost: 0,
      accent: 'amber',
      tagline: 'Clay-Coating Edge vs Spine · Zero-Mana Pure Steel Immunity',
    },
    rune_carving: {
      id: 'rune_carving',
      name: 'Rune Carving & Ley-Circuit',
      shortName: 'RUNE CIRCUIT',
      domain: 'Runesmith & Soul-Binder',
      guildName: 'The Leyline Conclave',
      nativeUnlocked: runeNative,
      nativeReason:
        race === 'aethel_born'
          ? 'Harmonic Etching Alami Aethel-Born (+1 Slot · +12% Presisi)'
          : race === 'star_scarred'
          ? 'Entropy Seal Alami Star-Scarred (Ahli Rune Nul)'
          : 'Terbuka lewat Sektor Utara Konstelasi',
      relayCoinCost: Math.round(75 * relayDiscount * ferrokRuneSurcharge),
      relayManaCost: 2,
      accent: 'teal',
      tagline: 'Pahat Presisi Leyline · Runeword Circuit Berkekuatan Dahsyat!',
    },
    organic_hilt: {
      id: 'organic_hilt',
      name: 'Organic Hilt & Ergonomics',
      shortName: 'ERGONOMIC HILT',
      domain: 'Hazard-Tailor & Ego-Whisperer',
      guildName: 'The Sovereign Artisans',
      nativeUnlocked: organicNative,
      nativeReason:
        race === 'human'
          ? 'Adaptive Mastery Alami Manusia (-30% Biaya Relay Semua Meja)'
          : race === 'pelagian'
          ? 'Pengikatan Organik Abisal Alami Pelagian'
          : 'Terbuka lewat Sektor Barat Daya Konstelasi',
      relayCoinCost: Math.round(35 * relayDiscount),
      relayManaCost: 0,
      accent: 'gold',
      tagline: 'Titik Berat (CoG) · Isolasi Bahaya Panas/Recoil · Ikatan Ego',
    },
    core_calibration: {
      id: 'core_calibration',
      name: 'Core & Kinetic Calibration',
      shortName: 'CORE ARTIFICE',
      domain: 'Kinetic Artificer / Void-Handler',
      guildName: 'The Crater Scavengers',
      nativeUnlocked: coreNative,
      nativeReason:
        race === 'kineti_construct'
          ? 'Body-as-Anvil Alami Kineti-Construct (+15% Sweet-Spot Kalibrasi)'
          : race === 'star_scarred'
          ? 'Entropy Containment Alami Star-Scarred'
          : 'Terbuka lewat Sektor Barat Laut Konstelasi',
      relayCoinCost: Math.round(85 * relayDiscount),
      relayManaCost: 2,
      accent: 'danger',
      tagline: 'Katup Backpressure · Kalibrasi Torsi · Mode Transformasi Aktif',
    },
  };
}

export interface OrganicErgonomicsEval {
  balanceLabel: string;
  speedBonusNote: string;
  hazardNeeded: 'none' | 'heat_insulation' | 'recoil_damping' | 'void_shield';
  hazardSolved: boolean;
  hazardNote: string;
  epiBonusPct: number;
  durabilityDelta: number;
}

export function evaluateOrganicErgonomics(
  primaryMetal: MetalEntry,
  organic: OrganicEntry | null,
  balancePointPct: number,
  race: RaceId
): OrganicErgonomicsEval {
  const balanceLabel =
    balancePointPct <= 35
      ? 'Pommel-Heavy (Cepat & Presisi)'
      : balancePointPct >= 65
      ? 'Tip-Heavy (Momentum Tebas Besar)'
      : 'Neutral Ergonomic Balance';

  const speedBonusNote =
    balancePointPct <= 35
      ? '+15% Draw Speed & Kontrol'
      : balancePointPct >= 65
      ? '+12% Heavy Cleave Impact'
      : '+8% Keseimbangan Serbaguna';

  const isHotMetal =
    primaryMetal.id === 'magmaite' ||
    primaryMetal.id === 'solarite' ||
    primaryMetal.thermalTier >= 4;
  const isHeavyMetal = primaryMetal.stats.weight >= 75;
  const isVoid = primaryMetal.id === 'voidsteel';

  let hazardNeeded: OrganicErgonomicsEval['hazardNeeded'] = 'none';
  if (isVoid) hazardNeeded = 'void_shield';
  else if (isHotMetal) hazardNeeded = 'heat_insulation';
  else if (isHeavyMetal) hazardNeeded = 'recoil_damping';

  if (!organic) {
    return {
      balanceLabel,
      speedBonusNote,
      hazardNeeded,
      hazardSolved: hazardNeeded === 'none',
      hazardNote:
        hazardNeeded === 'heat_insulation'
          ? '⚠ BAHAYA LUKA BAKAR: Bilah panas tanpa isolator organik (pakai Ember-Bark / Dragonbone)!'
          : hazardNeeded === 'recoil_damping'
          ? '⚠ RECOIL TINGGI: Logam berat tanpa peredam getaran (pakai Wyvern Sinew / Leather)!'
          : hazardNeeded === 'void_shield'
          ? '⚠ SENTUHAN HAMPA: Gagang polos berisiko dingin absolut (hindari material mana-dependent)!'
          : 'Gagang besi standar — aman untuk logam ringan.',
      epiBonusPct: 4,
      durabilityDelta: 0,
    };
  }

  if (isVoid && organic.isManaDependent) {
    return {
      balanceLabel,
      speedBonusNote,
      hazardNeeded,
      hazardSolved: false,
      hazardNote: `✖ VOID WITHERING: ${organic.name} layu seketika menyentuh Voidsteel!`,
      epiBonusPct: -8,
      durabilityDelta: -10,
    };
  }

  if (primaryMetal.thermalTier > organic.maxHeatTier) {
    return {
      balanceLabel,
      speedBonusNote,
      hazardNeeded,
      hazardSolved: false,
      hazardNote: `✖ GOSONG: ${organic.name} (Max T${organic.maxHeatTier}) terbakar oleh ${primaryMetal.name} (T${primaryMetal.thermalTier})!`,
      epiBonusPct: -6,
      durabilityDelta: -12,
    };
  }

  if (race === 'kineti_construct' && organic.category === 'Human-Taboo') {
    return {
      balanceLabel,
      speedBonusNote,
      hazardNeeded,
      hazardSolved: true,
      hazardNote: `Kineti-Construct tidak memiliki sinergi darah dengan ${organic.name}.`,
      epiBonusPct: 5,
      durabilityDelta: 5,
    };
  }

  const solvedHeat =
    hazardNeeded === 'heat_insulation' && organic.maxHeatTier >= primaryMetal.thermalTier;
  const solvedRecoil =
    hazardNeeded === 'recoil_damping' &&
    (organic.category === 'Fauna' || organic.id === 'ironwood' || organic.id === 'world-tree-heartwood');
  const solvedVoid = hazardNeeded === 'void_shield' && !organic.isManaDependent;
  const hazardSolved = hazardNeeded === 'none' || solvedHeat || solvedRecoil || solvedVoid;

  return {
    balanceLabel,
    speedBonusNote,
    hazardNeeded,
    hazardSolved,
    hazardNote: hazardSolved
      ? `✦ HAZARD TERISOLASI: ${organic.name} melindungi tangan pemakai & menyelaraskan ${balanceLabel}!`
      : `Terpasang (${organic.name}), namun isolasi terhadap bahaya utama ${primaryMetal.name} belum optimal.`,
    epiBonusPct: (hazardSolved ? 14 : 8) + (organic.category === 'Human-Taboo' ? 14 : 0),
    durabilityDelta: hazardSolved ? 18 : 8,
  };
}

export interface CoreCalibrationEval {
  status: 'none' | 'under' | 'harmonic' | 'overclocked' | 'fracture';
  label: string;
  sweetMin: number;
  sweetMax: number;
  epiBonusPct: number;
  activeTrait: string | null;
  detail: string;
}

export function evaluateCoreCalibration(
  core: CoreEntry | null,
  metalManaCap: number,
  valvePct: number,
  race: RaceId
): CoreCalibrationEval {
  if (!core) {
    return {
      status: 'none',
      label: 'Tanpa Core (Zero-Mana Pure)',
      sweetMin: 40,
      sweetMax: 65,
      epiBonusPct: 0,
      activeTrait: null,
      detail: 'Tidak ada Core terpasang — senjata bebas Resonance Backpressure.',
    };
  }

  const rawBp = core.energyOutput - metalManaCap;
  const idealValve = Math.max(18, Math.min(84, 52 + rawBp * 0.75));
  const halfWin = race === 'kineti_construct' ? 15 : 10;
  const sweetMin = Math.max(5, Math.round(idealValve - halfWin));
  const sweetMax = Math.min(95, Math.round(idealValve + halfWin));

  if (rawBp > 25 && (valvePct < sweetMin || valvePct > sweetMax)) {
    return {
      status: 'fracture',
      label: 'CORE FRACTURE RISK!',
      sweetMin,
      sweetMax,
      epiBonusPct: -20,
      activeTrait: null,
      detail: `Backpressure (+${rawBp}) terlalu tinggi — sejajarkan Katup Ventilasi ke zona ${sweetMin}%–${sweetMax}%!`,
    };
  }

  if (valvePct >= sweetMin && valvePct <= sweetMax) {
    return {
      status: 'harmonic',
      label: '✦ HARMONIC CALIBRATION (100%)',
      sweetMin,
      sweetMax,
      epiBonusPct: Math.round(core.powerBonus * 1.15),
      activeTrait: `Kinetic Overdrive (${core.affinity})`,
      detail: `Torsi & katup ventilasi selaras sempurna! Membuka mode aktif ${core.name}.`,
    };
  }

  if (valvePct < sweetMin) {
    return {
      status: 'under',
      label: 'UNDER-CALIBRATED (60%)',
      sweetMin,
      sweetMax,
      epiBonusPct: Math.round(core.powerBonus * 0.6),
      activeTrait: null,
      detail: `Katup terlalu tertutup — aman dari Backpressure tapi daya ${core.name} teredam.`,
    };
  }

  return {
    status: 'overclocked',
    label: '⚠ OVER-CLOCKED (130% RISK)',
    sweetMin,
    sweetMax,
    epiBonusPct: Math.round(core.powerBonus * 1.3),
    activeTrait: `Unstable Burst (${core.affinity})`,
    detail: `Daya dipaksa melampaui batas aman (+30% Output), namun mengurangi Durability -15.`,
  };
}

export interface FinishingSummaryBonus {
  epiMultiplier: number;
  sellMultiplier: number;
  durabilityDelta: number;
  isPureSteelZeroMana: boolean;
  runeword: RunewordCircuitDef | null;
  derivedAffinity: ItemAffinityType;
  derivedAffinityPower: number;
  badges: string[];
  notes: string[];
}

export function computeDisciplineFinishingBonus(params: {
  discipline: DisciplineFinishingState;
  smith: BlacksmithConfig;
  primaryMetal: MetalEntry;
  core: CoreEntry | null;
  organic: OrganicEntry | null;
  runeIds: string[];
  metalManaCap: number;
}): FinishingSummaryBonus {
  const { discipline, smith, primaryMetal, core, organic, runeIds, metalManaCap } = params;
  let epiBonusPct = 0;
  let sellMult = 1.0;
  let durabilityDelta = 0;
  const badges: string[] = [];
  const notes: string[] = [];

  const isPureSteelZeroMana = !core && runeIds.length === 0;

  // 1. Differential Tempering & Hamon
  if (discipline.hamonProfile !== 'none') {
    const hDef =
      HAMON_PROFILES.find((h) => h.id === discipline.hamonProfile) ??
      getHamonProfileForEdgeBias(discipline.edgeBiasPct, false);
    const raceHamonBoost = smith.race === 'ferrok_kin' ? 1.15 : 1.0;
    const hBonus = Math.round(hDef.epiBonusPct * raceHamonBoost);
    epiBonusPct += hBonus;
    durabilityDelta += hDef.durabilityDelta;
    sellMult *= 1.18;
    badges.push(`🔥 ${hDef.name}`);
    notes.push(`Differential Tempering (${hDef.name}): +${hBonus}% EPI, ${hDef.durabilityDelta >= 0 ? '+' : ''}${hDef.durabilityDelta} Dur.`);

    if (isPureSteelZeroMana) {
      epiBonusPct += 15;
      sellMult *= 1.12;
      badges.push('✦ PURE STEEL (ZERO-MANA IMMUNE)');
      notes.push('Zero-Mana Pure Steel: +15% EPI fisik murni & kebal Silence / Anti-Magic!');
    }
  } else if (isPureSteelZeroMana) {
    badges.push('✦ PURE STEEL BLANK');
  }

  // 2. Rune Carving & Runeword Circuit
  const runeword = detectRunewordCircuit(runeIds);
  if (runeIds.length > 0) {
    const precisionFactor = Math.max(0.55, (discipline.runeEtchPrecision || 70) / 100);
    if (runeword) {
      const rwBonus = Math.round(runeword.epiBonusPct * precisionFactor);
      epiBonusPct += rwBonus;
      sellMult *= runeword.valueMultiplier;
      badges.push(`⚡ RUNEWORD: ${runeword.name.toUpperCase()}`);
      notes.push(`Runeword Circuit [${runeword.name}] (Presisi ${discipline.runeEtchPrecision || 70}%): +${rwBonus}% EPI — ${runeword.effectTitle}!`);
    } else {
      const singleBonus = Math.round(runeIds.length * 14 * precisionFactor);
      epiBonusPct += singleBonus;
      sellMult *= 1.15;
      badges.push(`⚡ RUNE ETCHED (${discipline.runeEtchPrecision || 70}%)`);
      notes.push(`Ukiran ${runeIds.length} Rune (Presisi ${discipline.runeEtchPrecision || 70}%): +${singleBonus}% EPI.`);
    }
    if (discipline.runeBacklash) {
      durabilityDelta -= 18;
      notes.push('⚠ RUNE BACKLASH: Goresan pahat meleset (-18 Durability).');
    }
  }

  // 3. Organic Hilt & Ergonomics
  if (organic || discipline.balancePointPct !== 50) {
    const orgEval = evaluateOrganicErgonomics(
      primaryMetal,
      organic,
      discipline.balancePointPct,
      smith.race
    );
    epiBonusPct += orgEval.epiBonusPct;
    durabilityDelta += orgEval.durabilityDelta;
    if (organic) {
      sellMult *= orgEval.hazardSolved ? 1.16 : 1.04;
      badges.push(`🌿 ${organic.name} · ${orgEval.balanceLabel.split(' ')[0]}`);
      notes.push(orgEval.hazardNote);
    }
  }

  // 4. Core Calibration
  if (core) {
    const coreEval = evaluateCoreCalibration(
      core,
      metalManaCap,
      discipline.coreValvePct,
      smith.race
    );
    epiBonusPct += coreEval.epiBonusPct;
    if (coreEval.status === 'harmonic') {
      sellMult *= 1.28;
      badges.push(`⚙ ${coreEval.activeTrait}`);
    } else if (coreEval.status === 'overclocked') {
      durabilityDelta -= 15;
      sellMult *= 1.2;
      badges.push(`⚠ OVERCLOCK ${core.name}`);
    }
    notes.push(`Core Calibration (${coreEval.label}): ${coreEval.detail}`);
  }

  // 5. Derive Canonical Item Affinity directly from Step 5 Finishing (Runeword -> Rune -> Core -> Pure Steel Hamon)
  let derivedAffinity: ItemAffinityType = 'None';
  let derivedAffinityPower = 0;
  const precisionScale = Math.max(0.65, (discipline.runeEtchPrecision || 75) / 100);

  if (runeword) {
    if (runeword.id === 'solar-cleave') {
      derivedAffinity = 'Fire';
      derivedAffinityPower = Math.round(58 * precisionScale);
    } else if (runeword.id === 'superconductor-shatter' || runeword.id === 'tempest-conduit') {
      derivedAffinity = 'Lightning';
      derivedAffinityPower = Math.round(60 * precisionScale);
    } else if (runeword.id === 'quiet-severance' || runeword.id === 'delayed-singularity') {
      derivedAffinity = 'Void';
      derivedAffinityPower = Math.round(64 * precisionScale);
    } else {
      derivedAffinity = 'Physical';
      derivedAffinityPower = Math.round(52 * precisionScale);
    }
  } else if (runeIds.length > 0) {
    if (runeIds.includes('ignis')) {
      derivedAffinity = 'Fire';
      derivedAffinityPower = Math.round(38 * precisionScale);
    } else if (runeIds.includes('glacies')) {
      derivedAffinity = 'Cryo';
      derivedAffinityPower = Math.round(38 * precisionScale);
    } else if (runeIds.includes('zeth')) {
      derivedAffinity = 'Lightning';
      derivedAffinityPower = Math.round(38 * precisionScale);
    } else if (runeIds.some((r) => ['nul', 'kronos', 'grav'].includes(r))) {
      derivedAffinity = 'Void';
      derivedAffinityPower = Math.round(42 * precisionScale);
    } else {
      derivedAffinity = 'Physical';
      derivedAffinityPower = Math.round(32 * precisionScale);
    }
  } else if (core) {
    const cAff = core.affinity.toLowerCase();
    if (cAff.includes('fire') || cAff.includes('thermal') || core.id === 'dragon-stone') {
      derivedAffinity = 'Fire';
      derivedAffinityPower = 34;
    } else if (cAff.includes('storm') || cAff.includes('lightning') || core.id === 'storm-heart') {
      derivedAffinity = 'Lightning';
      derivedAffinityPower = 36;
    } else if (cAff.includes('void') || core.id === 'void-heart') {
      derivedAffinity = 'Void';
      derivedAffinityPower = 38;
    } else if (cAff.includes('cryo') || cAff.includes('frost')) {
      derivedAffinity = 'Cryo';
      derivedAffinityPower = 34;
    }
  } else if (discipline.hamonProfile !== 'none' && isPureSteelZeroMana) {
    derivedAffinity = 'Physical';
    derivedAffinityPower = 28;
  }

  return {
    epiMultiplier: Math.max(0.65, Number((1 + epiBonusPct / 100).toFixed(3))),
    sellMultiplier: Number(sellMult.toFixed(3)),
    durabilityDelta,
    isPureSteelZeroMana,
    runeword,
    derivedAffinity,
    derivedAffinityPower,
    badges,
    notes,
  };
}
