export type DifficultyLabel = 'Easy' | 'Moderate' | 'Hard' | 'Brutal' | 'Impossible';

export interface ForgingDifficultyInput {
  metalLevel: number; // 1 - 100
  blacksmithLevel: number; // 1 - 100
  thermalTier: number; // 1 - 5
  hammerPrecisionBonus?: number; // From The Forge Constellation
}

export interface ForgingDifficultyParams {
  metalLevel: number;
  blacksmithLevel: number;
  thermalTier: number;
  deltaL: number; // Math.max(0, metalLevel - blacksmithLevel)
  signedDelta: number; // metalLevel - blacksmithLevel
  difficultyLabel: DifficultyLabel;
  isExtremeSkillGap: boolean; // deltaL > 15
  optimalHeatWindow: number; // Width (%) of optimal furnace zone
  timingBarSpeed: number; // Oscillating speed (rad/s) on Anvil timing bar
  sweetSpotWidth: number; // Width (%) of Perfect Strike zone (T1 35% -> T5 7%, narrowed by deltaL)
  heatDecayRate: number; // Heat lost per second on the Anvil
  sloppyStressMultiplier: number; // 1 + (deltaL * 0.05)
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getDifficultyLabel(metalLevel: number, blacksmithLevel: number): DifficultyLabel {
  const signedDelta = metalLevel - blacksmithLevel;
  if (signedDelta <= -10) return 'Easy';
  if (signedDelta <= 0) return 'Moderate';
  if (signedDelta <= 8) return 'Hard';
  if (signedDelta <= 15) return 'Brutal';
  return 'Impossible';
}

export const DIFFICULTY_BADGE_STYLE: Record<DifficultyLabel, string> = {
  Easy: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  Moderate: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Hard: 'bg-amber-500/15 text-amber-300 border-amber-400/50',
  Brutal: 'bg-orange-500/20 text-orange-200 border-orange-500/50',
  Impossible: 'bg-rose-600/25 text-rose-200 border-rose-500/60',
};

/**
 * Deterministic Dynamic Forging Difficulty Calculator
 * Maps (metalLevel 1-100, blacksmithLevel 1-100, thermalTier T1-T5) -> mini-game parameters.
 */
export function calculateForgingDifficulty(input: ForgingDifficultyInput): ForgingDifficultyParams {
  const tier = clamp(Math.round(input.thermalTier), 1, 5);
  const metalLevel = clamp(Math.round(input.metalLevel), 1, 100);
  const blacksmithLevel = clamp(Math.round(input.blacksmithLevel), 1, 100);

  const signedDelta = metalLevel - blacksmithLevel;
  const deltaL = Math.max(0, signedDelta);
  const isExtremeSkillGap = deltaL > 15;
  const difficultyLabel = getDifficultyLabel(metalLevel, blacksmithLevel);

  // 1. Optimal Heat Window (% width in Furnace Gauge): shrinks with tier & deltaL
  const baseHeatWindowByTier: Record<number, number> = {
    1: 26,
    2: 21,
    3: 16,
    4: 12,
    5: 8,
  };
  const optimalHeatWindow = Number(
    clamp((baseHeatWindowByTier[tier] ?? 16) - deltaL * 0.35, 4, 28).toFixed(1)
  );

  // 2. Timing Bar Speed (rad/s): T1 slow -> T5 very fast, accelerated by deltaL
  const baseSpeedByTier: Record<number, number> = {
    1: 1.45,
    2: 2.05,
    3: 2.75,
    4: 3.55,
    5: 4.45,
  };
  const timingBarSpeed = Number(
    clamp((baseSpeedByTier[tier] ?? 2.5) + deltaL * 0.045, 1.3, 6.2).toFixed(2)
  );

  // 3. Sweet Spot Width (% of Timing Bar): T1 35% -> T5 7%, shrunk by deltaL, widened by Constellation Hammer Precision
  const baseSweetByTier: Record<number, number> = {
    1: 35,
    2: 27,
    3: 19,
    4: 12,
    5: 7,
  };
  const precisionWidthBonus = Math.min(12, (input.hammerPrecisionBonus ?? 0) * 0.35);
  const sweetSpotWidth = Number(
    clamp((baseSweetByTier[tier] ?? 19) - deltaL * 0.45 + precisionWidthBonus, 3, 44).toFixed(1)
  );

  // 4. Heat Decay Rate (heat units / sec on Anvil): faster at higher tier & deltaL
  const baseDecayByTier: Record<number, number> = {
    1: 1.8,
    2: 2.7,
    3: 3.8,
    4: 5.0,
    5: 6.4,
  };
  const heatDecayRate = Number(
    clamp((baseDecayByTier[tier] ?? 3.5) + deltaL * 0.08, 1.5, 10.5).toFixed(2)
  );

  // 5. Sloppy Hit Stress Penalty Multiplier: 1 + (deltaL * 0.05)
  const sloppyStressMultiplier = Number((1 + deltaL * 0.05).toFixed(2));

  return {
    metalLevel,
    blacksmithLevel,
    thermalTier: tier,
    deltaL,
    signedDelta,
    difficultyLabel,
    isExtremeSkillGap,
    optimalHeatWindow,
    timingBarSpeed,
    sweetSpotWidth,
    heatDecayRate,
    sloppyStressMultiplier,
  };
}
