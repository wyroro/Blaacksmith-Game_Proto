import type { ItemFormCategory, ItemFormPreset } from '../data/itemForms';

export type RaceId =
  | 'human'
  | 'ferrok_kin'
  | 'aethel_born'
  | 'kineti_construct'
  | 'pelagian'
  | 'star_scarred';

export type RarityTier =
  | 'Normal'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Mythos'
  | 'Godly'
  | 'Cosmic';

export type ManaGrade = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'EX' | 'EX+';

export type FormComplexity = 'simple' | 'complex';

export type PolarityRelation = 'Single' | 'Harmonic' | 'Neutral' | 'Opposing' | 'Paradoxical';

export type ForgeOutcomeType =
  | 'STANDARD_ALLOY'
  | 'UNSTABLE_BLEND'
  | 'ANOMALY_ALLOY'
  | 'KINTSUGI_FORGED'
  | 'SHATTERED_SLAG';

export type StudioStep = 1 | 2 | 3 | 4 | 5 | 6;

export type QuenchMediumId =
  | 'water'
  | 'pine-resin-oil'
  | 'cryo-brine'
  | 'liquid-mana'
  | 'blood-quench';

export interface QuenchMediumPreset {
  id: QuenchMediumId;
  name: string;
  thermalPolarity: number; // P_quench (-3 .. +3)
  hardnessBonus: number;
  aisReduction: number;
  manaCapBonus: number;
  volatilityDelta: number;
  description: string;
  tradeOff: string;
  fluidClass: string;
}

export interface QuenchEvaluationResult {
  mediumId: QuenchMediumId;
  mediumName: string;
  qsi: number;
  metalPolarity: number;
  quenchPolarity: number;
  brittleness: number;
  targetMetalName: string;
  hairlineFracture: boolean;
  kintsugiRescued: boolean;
  quenchStress: boolean;
  detail: string;
  formula: string;
}

export interface FurnaceHeatProfile {
  workMin: number;
  optimalMin: number;
  optimalMax: number;
  burnLimit: number;
  coolRatePerSec: number;
  isPointOfNoReturn: boolean;
  pointOfNoReturnReason: string;
}

export interface StudioForgeSession {
  heat: number; // 0 - 100
  peakHeat: number;
  coreSoak: number; // 0 - 100 (charges while holding heat inside Optimal Zone!)
  furnaceBurned: boolean;
  furnaceBurnDetail: string | null;
  reheatCount: number;
  shapeProgress: number; // 0 - 100
  structuralStress: number; // 0 - 100
  qualityScore: number; // 0 - 150 (starts at 60)
  foldFluxCount: number;
  perfectStrikes: number;
  comboStreak: number; // Current consecutive Perfect Strikes
  maxComboStreak: number; // Peak combo streak achieved
  sloppyHits: number;
  totalStrikes: number;
  anvilFractured: boolean;
  quenchMediumId: QuenchMediumId;
  quenchDepth: number; // 0 - 100 (Hold-to-Quench immersion meter)
  perfectQuench: boolean; // True if released inside 70% - 92% sweet zone
  quenched: boolean;
  quenchResult: QuenchEvaluationResult | null;
}

export type DiagnosticCategory =
  | 'Metal'
  | 'Organic'
  | 'Core'
  | 'Tool & Structure'
  | 'Kintsugi Salvage';

export type DiagnosticSeverity = 'fatal' | 'rescued' | 'damage' | 'warning' | 'ok';

export interface DiagnosticEntry {
  code: string;
  category: DiagnosticCategory;
  severity: DiagnosticSeverity;
  title: string;
  formula: string;
  detail: string;
}

export interface DeterministicMetrics {
  burnMargin: number;
  requiredControl: number;
  effectiveThermalControl: number;
  clashScore: number;
  anomalyMastery: number;
  quenchShockIndex: number;
  metalPolarityValue: number;
  quenchPolarityValue: number;
  brittleness: number;
  coreOutput: number;
  metalManaCapacity: number;
  backpressure: number;
  toolDegradationPct: number;
  hammerTier: number;
  organicHeatTier: number;
  organicMaxHeatTier: number;
}

export interface MetalEntry {
  id: string;
  name: string;
  origin: string;
  rarity: RarityTier;
  thermalTier: number; // 1 - 5
  thermalLabel: string;
  forgingLevel: number; // 1 - 100 (T1: 1-20, T2: 21-45, T3: 46-70, T4: 71-89, T5: 90-100)
  manaGrade: ManaGrade;
  manaRank: number; // 1 (E) - 8 (EX+)
  primaryAffinity: string;
  secondaryAffinity: string;
  stats: {
    weight: number;
    durability: number;
    hardness: number;
    volatility: number;
  };
  miningLocation: string;
  baseValue: string;
  currencyTier: string;
  tags: string[];
  summary: string;
  isInlayOnly: boolean;
  isUnique1of1: boolean;
}

export interface CoreEntry {
  id: string;
  name: string;
  rarity: RarityTier;
  thermalTier: number;
  affinity: string;
  energyOutput: number; // E_core for Resonance Backpressure
  powerBonus: number;
  volatilityDelta: number;
  aisDelta: number;
  effect: string;
  tradeOff: string;
  isMechanical: boolean;
}

export interface OrganicEntry {
  id: string;
  name: string;
  category: 'Flora' | 'Fauna' | 'Human-Taboo';
  rarity: RarityTier;
  primaryUse: string;
  legality: 'Legal' | 'Restricted' | 'Forbidden';
  affinity: string;
  maxHeatTier: number; // H_max (1 - 5) for Heat Tolerance Check
  isManaDependent: boolean; // Triggers Void Withering with Voidsteel
  powerBonus: number;
  durabilityBonus: number;
  aisDelta: number;
  effect: string;
  tradeOff: string;
  isBloodOrOrganicSoul: boolean;
}

export interface CatalystEntry {
  id: string;
  name: string;
  kind: 'Flux' | 'Quench' | 'Flux / Quench';
  rarity: RarityTier;
  tier: number;
  thermalPolarity: number; // P_quench (-3 Cryo .. 0 Neutral .. +3 Solar)
  aisReduction: number;
  anomalyBonus: number;
  hardnessBonus: number;
  volatilityDelta: number;
  sealsVoid: boolean;
  effect: string;
  tradeOff: string;
}

export interface RuneEntry {
  id: string;
  name: string;
  meaning: string;
  minManaRank: number;
  minManaLabel: ManaGrade;
  affinity: string;
  powerBonus: number;
  volatilityDelta: number;
  effect: string;
  isNullRune?: boolean;
}

export interface RaceDefinition {
  id: RaceId;
  name: string;
  epithet: string;
  startSector: string;
  color: string;
  passiveTitle: string;
  passiveDesc: string;
  tradeOffTitle: string;
  tradeOffDesc: string;
}

export interface KeystoneConfig {
  kintsugiDoctrine: boolean;
  clockworkHeresy: boolean;
  absolutePurity: boolean;
  calamityVessel: boolean;
}

export interface BlacksmithConfig {
  race: RaceId;
  level: number; // 1 - 100
  thermalControl: number; // 0 - 100
  hammerTier: number; // 1 - 5 (T_hammer for Tool Degradation)
  keystones: KeystoneConfig;
}

export interface WorkbenchSelection {
  targetFormId: string;
  primaryMetalId: string;
  secondaryMetalId: string | null;
  coreId: string | null;
  organicId: string | null;
  catalystId: string | null;
  runeIds: string[];
  attemptAnomaly: boolean;
}

export interface RankInfo {
  name: string;
  maxFurnaceTier: number;
  maxUpgrade: number;
  canAnomalyForge: boolean;
  canPointOfNoReturn: boolean;
  canSingularity: boolean;
}

export interface ConstraintViolation {
  severity: 'error' | 'warning' | 'info';
  law: string;
  message: string;
}

export interface LiveMetallurgyPreview {
  targetForm: ItemFormPreset;
  isComplexMechanism: boolean;
  rank: RankInfo;
  requiredThermalTier: number;
  deltaT: number;
  furnaceInsufficient: boolean;
  polarity: PolarityRelation;
  effectiveVolatility: number;
  aisScore: number;
  predictedPrimaryOutcome: ForgeOutcomeType;
  maxRuneSlots: number;
  violations: ConstraintViolation[];
  diagnostics: DiagnosticEntry[];
  metrics: DeterministicMetrics;
  canStrike: boolean;
  estimatedBaseEPI: number;
  estimatedRarity: RarityTier;
  isUnique1of1: boolean;
}

export interface ForgedItemResult {
  id: string;
  timestamp: string;
  name: string;
  formId: string;
  formName: string;
  formCategory: ItemFormCategory;
  statFocus: 'damage' | 'defense' | 'utility';
  outcome: ForgeOutcomeType;
  rarity: RarityTier;
  isUnique1of1: boolean;
  deterministicMode: true;
  diagnostics: DiagnosticEntry[];
  metrics: DeterministicMetrics;
  baseEPI: number;
  stats: {
    rawDamageOrDefense: number;
    durability: number;
    hardness: number;
    weight: number;
    speed: number;
    volatility: number;
    manaEfficiency: number;
  };
  traits: string[];
  debuffs: string[];
  kintsugiPassive?: string;
  disciplineBadges?: string[];
  disciplineSellMultiplier?: number;
  runewordName?: string | null;
  intrinsicAffinity?: 'None' | 'Fire' | 'Cryo' | 'Lightning' | 'Physical' | 'Void';
  intrinsicAffinityPower?: number;
  disciplineTelemetry?: {
    hamonProfile: 'none' | 'fortress_spine' | 'balanced_hamon' | 'razor_edge' | 'hydrostatic_press';
    edgeBiasPct: number;
    isPureSteelZeroMana: boolean;
    runewordId: string | null;
    runeEtchPrecision: number;
    balancePointPct: number;
    hazardNeeded: 'none' | 'heat_insulation' | 'recoil_damping' | 'void_shield';
    hazardSolved: boolean;
    coreCalibrationStatus: 'none' | 'under' | 'harmonic' | 'overclocked' | 'fracture';
  };
  notes: string[];
  studioTelemetry?: {
    qualityScore: number;
    perfectStrikes: number;
    maxComboStreak: number;
    coreSoak: number;
    sloppyHits: number;
    totalStrikes: number;
    foldFluxCount: number;
    reheatCount: number;
    peakHeat: number;
    quenchMediumName: string;
  };
  snapshot: {
    blacksmith: BlacksmithConfig;
    formId: string;
    primaryMetalId: string;
    secondaryMetalId: string | null;
    coreId: string | null;
    primaryMetal: string;
    secondaryMetal: string | null;
    core: string | null;
    organic: string | null;
    catalyst: string | null;
    runes: string[];
    isComplexMechanism: boolean;
  };
}

export type NavTabId =
  | 'home'
  | 'mining'
  | 'smelting'
  | 'forging'
  | 'shop'
  | 'constellation'
  | 'quests';

export interface AnvilStrikeEvent {
  id: number;
  quality: 'perfect' | 'solid' | 'sloppy';
  technique: 'heavy' | 'precision' | 'fold';
  callout: string;
}
