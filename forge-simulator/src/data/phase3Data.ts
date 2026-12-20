import type { ArmoryItem, ItemAffinityType, ItemGrade, AffinityStoneId } from './economyData';
import type { BlacksmithConfig } from '../types/forge';
import { computeEnhancementMultiplier } from '../utils/metallurgyMath';

// ============================================================================
// 1. COIN SMELTING (EKONOMI TIER 1 — MINT DEFACEMENT RISK)
// ============================================================================
export interface CoinSmeltRecipe {
  id: string;
  label: string;
  coinDenomination: string;
  coinCost: number;
  outputKind: 'ingot' | 'catalyst';
  outputMetalId?: string;
  outputLabel: string;
  purityPct: number;
  scrapImpurity: number;
  suspicionGain: number;
  manaStoneBonus?: number;
  stoneBonusId?: AffinityStoneId;
  desc: string;
}

export const COIN_SMELT_RECIPES: CoinSmeltRecipe[] = [
  {
    id: 'coin-copper',
    label: 'Copper Coin Melt',
    coinDenomination: '40 Copper Coin',
    coinCost: 40,
    outputKind: 'ingot',
    outputMetalId: 'copper',
    outputLabel: '1 Copper Ingot',
    purityPct: 90,
    scrapImpurity: 1,
    suspicionGain: 14,
    desc: 'Melebur 40 koin tembaga langsung di kuali menjadi 1 Copper Ingot (kemurnian 90% + 1 Scrap terak cetakan).',
  },
  {
    id: 'coin-silver',
    label: 'Silver Coin Melt',
    coinDenomination: '25 Silver Coin',
    coinCost: 95,
    outputKind: 'ingot',
    outputMetalId: 'silver',
    outputLabel: '1 Silver Ingot',
    purityPct: 92,
    scrapImpurity: 1,
    suspicionGain: 22,
    desc: 'Melebur koin perak kerajaan menjadi 1 Silver Ingot murni (92%). Diawasi ketat oleh inspektur perbendaharaan.',
  },
  {
    id: 'coin-gold',
    label: 'Gold Coin Melt',
    coinDenomination: '15 Gold Coin',
    coinCost: 190,
    outputKind: 'ingot',
    outputMetalId: 'gold',
    outputLabel: '1 Gold Ingot',
    purityPct: 95,
    scrapImpurity: 1,
    suspicionGain: 30,
    desc: 'Melebur emas kas negara untuk wadah mana konduktivitas tinggi (95%). Risiko Mint Defacement tinggi!',
  },
  {
    id: 'coin-platinum',
    label: 'Platinum Noble Melt',
    coinDenomination: '1 Platinum Coin',
    coinCost: 420,
    outputKind: 'catalyst',
    outputLabel: '1 Noble Catalyst + 2 Mana Stone',
    purityPct: 98,
    scrapImpurity: 0,
    suspicionGain: 38,
    manaStoneBonus: 2,
    stoneBonusId: 'whetstone',
    desc: 'Melebur koin platinum bangsawan menjadi stabilizer anti-oksidasi (+1 Fine Whetstone & +2 Mana Stone).',
  },
];

export const MINT_BRIBE_COST = 80;
export const MINT_INSPECTION_FINE = 65;
export const MINT_INSPECTION_RENOWN_PENALTY = 8;

// ============================================================================
// 2. BREAKTHROUGH TRIALS (7 LEGENDARY NPCs FROM world_database.json)
// ============================================================================
export interface LegendaryNpcEntry {
  id: string;
  name: string;
  rank: string;
  specialization: string[];
  guildOrLocation: string;
  signatureCreation: string;
  maxThermalTier: number;
  forgingQuirk: string;
  summary: string;
}

export interface BreakthroughTrialDef {
  id: string;
  order: number;
  npcId: string;
  fallbackNpcName: string;
  faction: string;
  raceLabel: string;
  trialTitle: string;
  unlockRankTitle: string;
  minLevel: number;
  tierBadge: string;
  brief: string;
  reqSummary: string;
  reqMinTier?: number;
  reqMinGrade?: ItemGrade;
  reqMinTemper?: number;
  reqAffinity?: ItemAffinityType;
  reqAnyAffinity?: boolean;
  reqAnomalyOrKintsugi?: boolean;
  reqUnique1of1?: boolean;
  rewardCoins: number;
  rewardXp: number;
  rewardRenown: number;
  rewardManaStones: number;
  rewardStoneId?: AffinityStoneId;
  rewardStoneLabel?: string;
  blessingLabel: string;
}

const TRIAL_GRADE_RANK: Record<ItemGrade, number> = {
  SLAG: 0,
  C: 1,
  B: 2,
  A: 3,
  S: 4,
};

export const BREAKTHROUGH_TRIALS: BreakthroughTrialDef[] = [
  {
    id: 'trial-1-borin',
    order: 1,
    npcId: 'borin-anvil-heart-kael',
    fallbackNpcName: 'Borin Anvil-Heart Kael',
    faction: 'The Ironbound Guild',
    raceLabel: 'Manusia · Republik Ferrum',
    trialTitle: 'Trial I — The Iron Foundation',
    unlockRankTitle: 'Journeyman Seal',
    minLevel: 5,
    tierBadge: 'T1',
    brief: '"Buktikan kau bukan sekadar pemukul besi sembarangan. Serahkan karya Grade A+ yang bersih dari cacat untuk pengakuan resmi Ironbound Guild."',
    reqSummary: 'Karya apapun minimal Grade A (non-Slag)',
    reqMinTier: 1,
    reqMinGrade: 'A',
    rewardCoins: 220,
    rewardXp: 140,
    rewardRenown: 20,
    rewardManaStones: 2,
    rewardStoneId: 'whetstone',
    rewardStoneLabel: '+1 Fine Whetstone',
    blessingLabel: '+3% Temper Rate Permanen',
  },
  {
    id: 'trial-2-unit00',
    order: 2,
    npcId: 'unit-00-the-clockwork-heretic',
    fallbackNpcName: 'Unit-00 The Clockwork Heretic',
    faction: 'The Crater Scavengers',
    raceLabel: 'Kineti-Construct · Kawah Hitam',
    trialTitle: 'Trial II — Clockwork Precision',
    unlockRankTitle: 'Artificer Clearance',
    minLevel: 12,
    tierBadge: 'T2',
    brief: '"Logam fana harus dibentuk dengan presisi matematis. Bawa senjata/alat yang telah di-Temper minimal +5 ATAU ditempa dari logam Tier 2+."',
    reqSummary: 'Temper +5 ke atas ATAU Logam T2+ (Grade B+)',
    reqMinGrade: 'B',
    reqMinTemper: 5,
    reqMinTier: 2,
    rewardCoins: 380,
    rewardXp: 260,
    rewardRenown: 30,
    rewardManaStones: 3,
    rewardStoneId: 'volt_quartz',
    rewardStoneLabel: '+1 Volt Quartz',
    blessingLabel: '+3% Temper Rate Permanen',
  },
  {
    id: 'trial-3-nerissa',
    order: 3,
    npcId: 'nerissa-of-the-atoll',
    fallbackNpcName: 'Nerissa of the Atoll',
    faction: 'Ekspedisi Maritim',
    raceLabel: 'Pelagian · Atol Tulang Leviathan',
    trialTitle: 'Trial III — Hydrostatic Discipline',
    unlockRankTitle: 'Tide-Forged Master',
    minLevel: 20,
    tierBadge: 'T3',
    brief: '"Air laut menghancurkan baja yang tergesa-gesa. Tunjukkan ketenangan quenching-mu lewat mahakarya Grade S ATAU bilah ber-Affinity Cryo."',
    reqSummary: 'Grade S ATAU Affinity Cryo (Grade A+)',
    reqMinGrade: 'S',
    reqAffinity: 'Cryo',
    rewardCoins: 560,
    rewardXp: 400,
    rewardRenown: 40,
    rewardManaStones: 4,
    rewardStoneId: 'frost_crystal',
    rewardStoneLabel: '+1 Glacial Frost Crystal',
    blessingLabel: '+3% Temper Rate Permanen',
  },
  {
    id: 'trial-4-magnar',
    order: 4,
    npcId: 'magnar-iron-lung',
    fallbackNpcName: 'Magnar Iron-Lung',
    faction: 'The Sovereign Courts',
    raceLabel: 'Ferrok-Kin · Val-Karos',
    trialTitle: 'Trial IV — Caldera Temper',
    unlockRankTitle: 'Grandmaster Recognition',
    minLevel: 35,
    tierBadge: 'T3',
    brief: '"Api Val-Karos hanya mengakui baja yang menembus batas fana. Bawa karya logam T3+ ATAU karya dengan Milestone I (Temper +25+)."',
    reqSummary: 'Logam T3+ (Grade A+) ATAU Temper +25+',
    reqMinTier: 3,
    reqMinGrade: 'A',
    reqMinTemper: 25,
    rewardCoins: 920,
    rewardXp: 620,
    rewardRenown: 55,
    rewardManaStones: 6,
    rewardStoneId: 'fire_stone',
    rewardStoneLabel: '+1 Ember Fire Stone',
    blessingLabel: '+3% Temper Rate Permanen',
  },
  {
    id: 'trial-5-lyraen',
    order: 5,
    npcId: 'lyraen-of-the-spire',
    fallbackNpcName: 'Lyraen of the Spire',
    faction: 'The Leyline Conclave',
    raceLabel: 'Aethel-Born · Konklaf Aethel',
    trialTitle: 'Trial V — Harmonic Spire',
    unlockRankTitle: 'Resonant Mythic-Smith',
    minLevel: 50,
    tierBadge: 'T4',
    brief: '"Logam tanpa resonansi hanyalah batu berat. Persembahkan karya ber-Affinity elemen dengan Temper +35+ ATAU logam T4 ber-Affinity."',
    reqSummary: 'Ber-Affinity + (Temper +35+ ATAU Logam T4+)',
    reqAnyAffinity: true,
    reqMinTier: 4,
    reqMinTemper: 35,
    rewardCoins: 1450,
    rewardXp: 900,
    rewardRenown: 75,
    rewardManaStones: 10,
    rewardStoneId: 'void_essence',
    rewardStoneLabel: '+1 Void Essence',
    blessingLabel: '+3% Temper Rate Permanen',
  },
  {
    id: 'trial-6-vaelen',
    order: 6,
    npcId: 'vaelen-the-fractured-null',
    fallbackNpcName: 'Vaelen The Fractured Null',
    faction: 'The Astral Wardens',
    raceLabel: 'Star-Scarred · Astral Citadel',
    trialTitle: 'Trial VI — Silence of the Null',
    unlockRankTitle: 'Ascendant Candidate',
    minLevel: 70,
    tierBadge: 'T5',
    brief: '"Ketika hukum alam retak, hanya penempa sejati yang tetap berdiri. Serahkan Anomaly/Kintsugi Masterwork, ATAU karya Temper +75+, ATAU Logam T5."',
    reqSummary: 'Anomaly / Kintsugi ATAU Temper +75+ ATAU Logam T5',
    reqMinTier: 5,
    reqMinTemper: 75,
    reqAnomalyOrKintsugi: true,
    rewardCoins: 2400,
    rewardXp: 1400,
    rewardRenown: 100,
    rewardManaStones: 16,
    blessingLabel: '+3% Temper Rate Permanen',
  },
  {
    id: 'trial-7-valkor',
    order: 7,
    npcId: 'valkor-the-first-smith',
    fallbackNpcName: 'Valkor, The First Smith',
    faction: 'The Akashic Anvil',
    raceLabel: 'Entitas Primordial · God of Blacksmiths',
    trialTitle: 'Trial VII — The Akashic Judgment',
    unlockRankTitle: 'Forge-Ascendant',
    minLevel: 90,
    tierBadge: 'T5+',
    brief: '"Tunjukkan kepada-Ku karya yang pantas diukir pada Akashic Anvil: mahakarya +99 Apex Masterwork ATAU Artefak 1-of-1 (Godly/Cosmic) dengan Sync 50%+."',
    reqSummary: 'Temper +99 Apex Masterwork ATAU 1-of-1 (Sync 50%+)',
    reqMinTemper: 99,
    reqUnique1of1: true,
    rewardCoins: 5000,
    rewardXp: 3000,
    rewardRenown: 200,
    rewardManaStones: 30,
    blessingLabel: 'Gelar Abadi: Forge-Ascendant (+5% Temper)',
  },
];

export function doesArmoryItemPassTrial(
  item: ArmoryItem,
  trial: BreakthroughTrialDef
): boolean {
  if (item.grade === 'SLAG') return false;
  const temper = item.temperLevel ?? 0;
  const sync = item.syncPercent ?? 0;

  switch (trial.id) {
    case 'trial-1-borin':
      return TRIAL_GRADE_RANK[item.grade] >= TRIAL_GRADE_RANK.A;
    case 'trial-2-unit00':
      return (
        TRIAL_GRADE_RANK[item.grade] >= TRIAL_GRADE_RANK.B &&
        (temper >= 5 || item.thermalTier >= 2)
      );
    case 'trial-3-nerissa':
      return (
        item.grade === 'S' ||
        (item.affinity === 'Cryo' && TRIAL_GRADE_RANK[item.grade] >= TRIAL_GRADE_RANK.A)
      );
    case 'trial-4-magnar':
      return (
        (item.thermalTier >= 3 && TRIAL_GRADE_RANK[item.grade] >= TRIAL_GRADE_RANK.A) ||
        temper >= 25
      );
    case 'trial-5-lyraen':
      return item.affinity !== 'None' && (temper >= 35 || item.thermalTier >= 4);
    case 'trial-6-vaelen':
      return (
        item.result.outcome === 'ANOMALY_ALLOY' ||
        item.result.outcome === 'KINTSUGI_FORGED' ||
        Boolean(item.isKintsugiMended) ||
        temper >= 75 ||
        item.thermalTier >= 5
      );
    case 'trial-7-valkor':
      return temper >= 99 || (item.result.isUnique1of1 && sync >= 50);
    default:
      return true;
  }
}

// ============================================================================
// 3. TEMPERING +1 TO +99, ANNEALING, MILESTONES & 1-OF-1 SYNCHRONIZATION
// ============================================================================
export interface TemperPhaseInfo {
  phase: 1 | 2 | 3 | 4;
  name: string;
  rangeLabel: string;
  coinCost: number;
  manaStoneCost: number;
  fatigueGain: number;
  renownRequired: number;
  riskLabel: string;
}

export function getTemperPhaseInfo(nextLevel: number): TemperPhaseInfo {
  if (nextLevel <= 30) {
    return {
      phase: 1,
      name: 'Structural Tempering',
      rangeLabel: '+1 – +30',
      coinCost: 18 + nextLevel * 3,
      manaStoneCost: 0,
      fatigueGain: 5,
      renownRequired: 0,
      riskLabel: 'Rendah (Thermal Slip)',
    };
  }
  if (nextLevel <= 60) {
    return {
      phase: 2,
      name: 'Resonant Infusion',
      rangeLabel: '+31 – +60',
      coinCost: 55 + (nextLevel - 30) * 5,
      manaStoneCost: 1,
      fatigueGain: 10,
      renownRequired: 0,
      riskLabel: 'Sedang (Metal Fatigue / Stressed)',
    };
  }
  if (nextLevel <= 90) {
    return {
      phase: 3,
      name: 'Over-Tempering',
      rangeLabel: '+61 – +90',
      coinCost: 120 + (nextLevel - 60) * 8,
      manaStoneCost: 2,
      fatigueGain: 16,
      renownRequired: 0,
      riskLabel: 'Tinggi (Warping & Shatter)',
    };
  }
  return {
    phase: 4,
    name: 'Singularity Tempering',
    rangeLabel: '+91 – +99',
    coinCost: 280 + (nextLevel - 90) * 25,
    manaStoneCost: 4,
    fatigueGain: 22,
    renownRequired: 20,
    riskLabel: 'Ekstrem (Apex Singularity)',
  };
}

export interface MilestoneOption {
  id: string;
  label: string;
  desc: string;
  epiBonusPct?: number;
  durabilityBonus?: number;
  fatigueDiscountPct?: number;
  sellBonusPct?: number;
}

export const TEMPER_MILESTONES: Record<25 | 50 | 75 | 99, { title: string; options: MilestoneOption[] }> = {
  25: {
    title: 'Milestone +25 · Physical Focus',
    options: [
      {
        id: 'm25-edge',
        label: 'Razor Edge (+12% EPI)',
        desc: 'Menajamkan geometri bilah untuk lonjakan daya potong +12%.',
        epiBonusPct: 12,
      },
      {
        id: 'm25-spine',
        label: 'Tempered Spine (+24 Durability)',
        desc: 'Memperkuat tulang punggung logam (+24 Durability & tahan retak).',
        durabilityBonus: 24,
      },
    ],
  },
  50: {
    title: 'Milestone +50 · Energy Focus',
    options: [
      {
        id: 'm50-conduit',
        label: 'Resonant Conduit (+16% EPI & +20% Sell)',
        desc: 'Menyelaraskan aliran mana internal untuk daya & nilai jual tinggi.',
        epiBonusPct: 16,
        sellBonusPct: 20,
      },
      {
        id: 'm50-harmonic',
        label: 'Harmonic Dampener (-35% Fatigue)',
        desc: 'Mengurangi akumulasi Metal Fatigue selama Over-Tempering (+51–+99).',
        fatigueDiscountPct: 35,
      },
    ],
  },
  75: {
    title: 'Milestone +75 · Trait Matrix Unlock',
    options: [
      {
        id: 'm75-echo',
        label: 'Trait: Phantom Echo (+22% EPI)',
        desc: 'Menanamkan sifat konseptual jejak tebasan ganda (+22% EPI).',
        epiBonusPct: 22,
      },
      {
        id: 'm75-kinetic',
        label: 'Trait: Kinetic Bank (+18% EPI & +25% Sell)',
        desc: 'Menyimpan energi benturan untuk ledakan balik + nilai kolektor tinggi.',
        epiBonusPct: 18,
        sellBonusPct: 25,
      },
    ],
  },
  99: {
    title: 'Milestone +99 · Apex Masterwork',
    options: [
      {
        id: 'm99-apex',
        label: 'Eternal Apex Title (Indestructible & +35% EPI)',
        desc: 'Mengukir gelar abadi pada bilah — kebal patah (T1–T3) dan nilai +50% Coin.',
        epiBonusPct: 35,
        durabilityBonus: 50,
        sellBonusPct: 50,
      },
      {
        id: 'm99-akashic',
        label: 'Akashic Resonance (+40% EPI)',
        desc: 'Menyamai ambang kekuatan artefak legendaris era pertama.',
        epiBonusPct: 40,
        sellBonusPct: 35,
      },
    ],
  },
};

export const SINGULARITY_MIN_BATTLE_XP = 50;

export interface TemperPreview {
  nextLevel: number;
  phaseInfo: TemperPhaseInfo;
  baseRate: number;
  thermalBonus: number;
  mentorBonus: number;
  stabilizerBonus: number;
  insightBonus: number;
  battleXpBonus: number;
  singularityBattleXpRequired: number;
  fatiguePenalty: number;
  stressedPenalty: number;
  totalRate: number;
  stabilizerManaCost: number;
  annealCoinCost: number;
  annealStaminaCost: number;
  projectedMultiplier: number;
}

export function computeTemperBaseRate(currentLevel: number): number {
  if (currentLevel < 15) return 100;
  if (currentLevel < 30) return Math.max(72, 100 - (currentLevel - 14) * 2);
  if (currentLevel < 60) return Math.max(44, 72 - Math.round((currentLevel - 30) * 0.93));
  if (currentLevel < 90) return Math.max(20, 44 - Math.round((currentLevel - 60) * 0.8));
  return Math.max(12, 20 - (currentLevel - 90));
}

export function computeTemperPreview(params: {
  item: ArmoryItem;
  smith: BlacksmithConfig;
  completedTrialCount: number;
  useStabilizer: boolean;
  insightStacks: number;
}): TemperPreview {
  const curLvl = params.item.temperLevel ?? 0;
  const nextLevel = Math.min(99, curLvl + 1);
  const phaseInfo = getTemperPhaseInfo(nextLevel);
  const baseRate = computeTemperBaseRate(curLvl);
  const thermalBonus = Math.max(0, Math.round((params.smith.thermalControl - 40) * 0.25));
  const mentorBonus = params.completedTrialCount * 3;
  const stabilizerBonus = params.useStabilizer ? 18 : 0;
  const insightBonus = Math.min(30, params.insightStacks * 10);
  const battleXpBonus = Math.min(10, Math.floor((params.item.battleTestedXp ?? 0) / 25) * 2);
  const singularityBattleXpRequired = nextLevel >= 91 ? SINGULARITY_MIN_BATTLE_XP : 0;
  const fatigue = params.item.temperFatigue ?? 0;
  const fatiguePenalty = Math.round(fatigue * 0.4);
  const stressedPenalty = params.item.isStressed ? 22 : 0;

  const totalRate = Math.max(
    8,
    Math.min(
      100,
      baseRate +
        thermalBonus +
        mentorBonus +
        stabilizerBonus +
        insightBonus +
        battleXpBonus -
        fatiguePenalty -
        stressedPenalty
    )
  );

  return {
    nextLevel,
    phaseInfo,
    baseRate,
    thermalBonus,
    mentorBonus,
    stabilizerBonus,
    insightBonus,
    battleXpBonus,
    singularityBattleXpRequired,
    fatiguePenalty,
    stressedPenalty,
    totalRate,
    stabilizerManaCost: 1,
    annealCoinCost: 35 + Math.round(fatigue * 0.6),
    annealStaminaCost: 8,
    projectedMultiplier: computeEnhancementMultiplier(nextLevel),
  };
}

export type TemperOutcomeKind =
  | 'SUCCESS'
  | 'THERMAL_SLIP'
  | 'METAL_FATIGUE'
  | 'WARPED'
  | 'KINTSUGI_RESCUED'
  | 'SHATTER_DAMAGE';

export interface TemperAttemptReport {
  ok: boolean;
  outcome?: TemperOutcomeKind;
  newLevel?: number;
  unlockedMilestone?: 25 | 50 | 75 | 99 | null;
  message: string;
}

export function getNextPendingMilestone(item: ArmoryItem): 25 | 50 | 75 | 99 | null {
  const lvl = item.temperLevel ?? 0;
  const chosen = item.milestones ?? {};
  const checkpoints: Array<25 | 50 | 75 | 99> = [25, 50, 75, 99];
  for (const cp of checkpoints) {
    if (lvl >= cp && !chosen[cp]) return cp;
  }
  return null;
}

export function getEffectiveTemperedEPI(item: ArmoryItem): number {
  const base = item.result.baseEPI;
  if (item.result.isUnique1of1) {
    const sync = item.syncPercent ?? 0;
    return Math.round(base * (1 + sync * 0.015));
  }
  const lvl = item.temperLevel ?? 0;
  const mult = computeEnhancementMultiplier(lvl);
  let milestonePct = 0;
  const chosen = item.milestones ?? {};
  for (const key of [25, 50, 75, 99] as const) {
    const optId = chosen[key];
    if (!optId) continue;
    const opt = TEMPER_MILESTONES[key].options.find((o) => o.id === optId);
    if (opt?.epiBonusPct) milestonePct += opt.epiBonusPct;
  }
  const warpMult = item.isWarped ? 1.1 : 1.0;
  const kintsugiMult = item.isKintsugiMended ? 0.92 : 1.0;
  return Math.round(base * mult * (1 + milestonePct / 100) * warpMult * kintsugiMult);
}
