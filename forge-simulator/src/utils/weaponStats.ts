import type { ArmoryItem } from '../data/economyData';
import { getEffectiveTemperedEPI } from '../data/phase3Data';
import type { RarityTier } from '../types/forge';

export interface RarityColorPalette {
  tierLabel: string;
  accentHex: string;
  accentLightHex: string;
  accentDeepHex: string;
  accentGlowRgba: string;
  backdropGlowRgba: string;
  starHex: string;
  particleBrightHex: string;
  isPrismatic?: boolean;
}

export interface RpgWeaponStats {
  primaryLabel: 'ATK' | 'DEF' | 'PWR';
  primaryValue: number;
  critRatePct: number;
  armorPiercePct: number;
  attackSpeed: number;
  weightKg: number;
  durability: number;
  elementLabel: string;
  rarityStars: 1 | 2 | 3 | 4 | 5;
  accentHex: string;
  accentLightHex: string;
  accentDeepHex: string;
  accentGlowRgba: string;
  backdropGlowRgba: string;
  starHex: string;
  particleBrightHex: string;
  rarityBadgeLabel: string;
  isPrismatic: boolean;
}

/**
 * Canonical RPG Rarity Color Theory Palette:
 * - SLAG      → Ashen Charcoal (#78716c)
 * - Normal    → Tempered Steel Grey / Silver (#94a3b8)
 * - Uncommon  → Verdant Emerald (#22c55e)
 * - Rare      → Sapphire Cobalt Blue (#3b82f6)
 * - Epic      → Imperial Amethyst Violet (#a855f7)
 * - Legendary → Burnished Solar Gold (#f59e0b)
 * - Mythos    → Molten Crimson-Scarlet (#ef4444)
 * - Godly     → Astral Cyan-Gold (#06b6d4)
 * - Cosmic    → Celestial Prismatic Iridescent (#22d3ee / #c084fc / #fde047)
 */
const SLAG_PALETTE: RarityColorPalette = {
  tierLabel: 'SLAG',
  accentHex: '#78716c',
  accentLightHex: '#a8a29e',
  accentDeepHex: '#44403c',
  accentGlowRgba: 'rgba(120, 113, 108, 0.34)',
  backdropGlowRgba: 'rgba(120, 113, 108, 0.18)',
  starHex: '#a8a29e',
  particleBrightHex: '#d6d3d1',
};

export const RARITY_COLOR_PALETTES: Record<RarityTier, RarityColorPalette> = {
  Normal: {
    tierLabel: 'NORMAL',
    accentHex: '#94a3b8',
    accentLightHex: '#e2e8f0',
    accentDeepHex: '#475569',
    accentGlowRgba: 'rgba(148, 163, 184, 0.42)',
    backdropGlowRgba: 'rgba(148, 163, 184, 0.20)',
    starHex: '#cbd5e1',
    particleBrightHex: '#f1f5f9',
  },
  Uncommon: {
    tierLabel: 'UNCOMMON',
    accentHex: '#22c55e',
    accentLightHex: '#86efac',
    accentDeepHex: '#15803d',
    accentGlowRgba: 'rgba(34, 197, 94, 0.46)',
    backdropGlowRgba: 'rgba(34, 197, 94, 0.24)',
    starHex: '#4ade80',
    particleBrightHex: '#bbf7d0',
  },
  Rare: {
    tierLabel: 'RARE',
    accentHex: '#3b82f6',
    accentLightHex: '#93c5fd',
    accentDeepHex: '#1d4ed8',
    accentGlowRgba: 'rgba(59, 130, 246, 0.50)',
    backdropGlowRgba: 'rgba(59, 130, 246, 0.26)',
    starHex: '#60a5fa',
    particleBrightHex: '#bfdbfe',
  },
  Epic: {
    tierLabel: 'EPIC',
    accentHex: '#a855f7',
    accentLightHex: '#d8b4fe',
    accentDeepHex: '#7e22ce',
    accentGlowRgba: 'rgba(168, 85, 247, 0.54)',
    backdropGlowRgba: 'rgba(168, 85, 247, 0.28)',
    starHex: '#c084fc',
    particleBrightHex: '#e9d5ff',
  },
  Legendary: {
    tierLabel: 'LEGENDARY',
    accentHex: '#f59e0b',
    accentLightHex: '#fde047',
    accentDeepHex: '#b45309',
    accentGlowRgba: 'rgba(245, 158, 11, 0.58)',
    backdropGlowRgba: 'rgba(245, 158, 11, 0.30)',
    starHex: '#fcd34d',
    particleBrightHex: '#fef08a',
  },
  Mythos: {
    tierLabel: 'MYTHOS',
    accentHex: '#ef4444',
    accentLightHex: '#fda4af',
    accentDeepHex: '#b91c1c',
    accentGlowRgba: 'rgba(239, 68, 68, 0.58)',
    backdropGlowRgba: 'rgba(239, 68, 68, 0.30)',
    starHex: '#fb7185',
    particleBrightHex: '#fecdd3',
  },
  Godly: {
    tierLabel: 'GODLY',
    accentHex: '#06b6d4',
    accentLightHex: '#67e8f9',
    accentDeepHex: '#0e7490',
    accentGlowRgba: 'rgba(6, 182, 212, 0.60)',
    backdropGlowRgba: 'rgba(6, 182, 212, 0.30)',
    starHex: '#67e8f9',
    particleBrightHex: '#cffafe',
    isPrismatic: true,
  },
  Cosmic: {
    tierLabel: 'COSMIC',
    accentHex: '#22d3ee',
    accentLightHex: '#fde047',
    accentDeepHex: '#7c3aed',
    accentGlowRgba: 'rgba(56, 189, 248, 0.60)',
    backdropGlowRgba: 'rgba(139, 92, 246, 0.30)',
    starHex: '#fde047',
    particleBrightHex: '#fef08a',
    isPrismatic: true,
  },
};

const RARITY_STARS: Record<RarityTier, 1 | 2 | 3 | 4 | 5> = {
  Normal: 1,
  Uncommon: 2,
  Rare: 3,
  Epic: 4,
  Legendary: 5,
  Mythos: 5,
  Godly: 5,
  Cosmic: 5,
};

export function getRarityColorPalette(item: ArmoryItem): RarityColorPalette {
  if (item.grade === 'SLAG') return SLAG_PALETTE;
  if (item.result.isUnique1of1) {
    return {
      ...RARITY_COLOR_PALETTES.Cosmic,
      tierLabel: `${item.result.rarity.toUpperCase()} · 1-OF-1`,
      isPrismatic: true,
    };
  }
  return RARITY_COLOR_PALETTES[item.result.rarity] ?? RARITY_COLOR_PALETTES.Normal;
}

/**
 * Deterministic RPG Stat Sheet Calculator for every forged weapon/armor/tool.
 * Converts Khor-Vael's metallurgy telemetry (EPI, Hardness, Edge Bias, Balance CoG,
 * Perfect Strikes, Runewords & Affinity) into tangible RPG combat numbers.
 */
export function computeRpgWeaponStats(item: ArmoryItem): RpgWeaponStats {
  const effectiveEPI = getEffectiveTemperedEPI(item);
  const res = item.result;
  const dt = res.disciplineTelemetry;
  const tel = res.studioTelemetry;

  const primaryLabel: 'ATK' | 'DEF' | 'PWR' =
    res.statFocus === 'defense' ? 'DEF' : res.statFocus === 'utility' ? 'PWR' : 'ATK';

  const temperMult = effectiveEPI / Math.max(1, res.baseEPI);
  const primaryValue = Math.max(
    18,
    Math.round(res.stats.rawDamageOrDefense * temperMult * 1.45 + effectiveEPI * 0.65)
  );

  // Crit Rate (%): scales with Quality, Perfect Strikes, Pommel speed, Razor Edge, and Grade
  const gradeCrit =
    item.grade === 'S' ? 9.5 : item.grade === 'A' ? 6.0 : item.grade === 'B' ? 3.2 : 1.0;
  const perfectCrit = Math.min(8.5, (tel?.perfectStrikes ?? 0) * 1.4);
  const hamonCrit =
    dt?.hamonProfile === 'razor_edge'
      ? 6.5
      : dt?.hamonProfile === 'balanced_hamon'
      ? 3.8
      : dt?.hamonProfile === 'hydrostatic_press'
      ? 4.2
      : 0;
  const pommelCrit = dt && dt.balancePointPct <= 35 ? 3.5 : 0;
  const critRatePct = Number(
    Math.min(48, Math.max(5.0, 6.5 + gradeCrit + perfectCrit + hamonCrit + pommelCrit)).toFixed(1)
  );

  // Armor Pierce (%): scales with Hardness, Tip-Heavy CoG, Razor Edge, and Void/Physical affinity
  const tipBonus = dt && dt.balancePointPct >= 65 ? 9 : 0;
  const voidBonus = item.affinity === 'Void' ? 14 : item.affinity === 'Physical' ? 6 : 0;
  const armorPiercePct = Math.min(
    65,
    Math.max(4, Math.round(res.stats.hardness * 0.34 + tipBonus + voidBonus))
  );

  // Attack Speed & Weight (kg)
  const balanceSpeedDelta = dt ? (dt.balancePointPct <= 35 ? 10 : dt.balancePointPct >= 65 ? -8 : 0) : 0;
  const attackSpeed = Math.max(25, Math.min(100, Math.round(res.stats.speed + balanceSpeedDelta)));
  const weightKg = Number(Math.max(0.4, res.stats.weight * 0.085).toFixed(1));

  // Element Label (combat telemetry)
  let elementLabel = 'Pure Physical';
  if (item.affinity === 'Fire') {
    elementLabel = `Fire +${item.affinityPower}`;
  } else if (item.affinity === 'Cryo') {
    elementLabel = `Cryo +${item.affinityPower}`;
  } else if (item.affinity === 'Lightning') {
    elementLabel = `Volt +${item.affinityPower}`;
  } else if (item.affinity === 'Void') {
    elementLabel = `Void +${item.affinityPower}`;
  } else if (dt?.isPureSteelZeroMana && dt.hamonProfile !== 'none') {
    elementLabel = '0-Mana Pure Steel';
  } else if (item.affinity === 'Physical') {
    elementLabel = `Sharpness +${item.affinityPower}`;
  }

  // Canonical RPG Rarity Class Color Theory Palette
  const palette = getRarityColorPalette(item);

  let rarityStars: 1 | 2 | 3 | 4 | 5 =
    item.grade === 'SLAG' ? 1 : RARITY_STARS[res.rarity] ?? 1;
  if (item.grade === 'S' && rarityStars < 5) {
    rarityStars = Math.min(5, rarityStars + 1) as 1 | 2 | 3 | 4 | 5;
  }

  return {
    primaryLabel,
    primaryValue,
    critRatePct,
    armorPiercePct,
    attackSpeed,
    weightKg,
    durability: res.stats.durability,
    elementLabel,
    rarityStars,
    accentHex: palette.accentHex,
    accentLightHex: palette.accentLightHex,
    accentDeepHex: palette.accentDeepHex,
    accentGlowRgba: palette.accentGlowRgba,
    backdropGlowRgba: palette.backdropGlowRgba,
    starHex: palette.starHex,
    particleBrightHex: palette.particleBrightHex,
    rarityBadgeLabel: palette.tierLabel,
    isPrismatic: Boolean(palette.isPrismatic),
  };
}

/**
 * Generates a poetic 3-line Khor-Vael forge inscription reflecting the exact
 * materials, alloy, Hamon, Runeword, and ergonomics used during forging.
 */
export function generateWeaponInscription(item: ArmoryItem): string[] {
  const res = item.result;
  const dt = res.disciplineTelemetry;
  const alloyText = res.snapshot.secondaryMetal
    ? `a fused alloy of ${res.snapshot.primaryMetal} and ${res.snapshot.secondaryMetal}`
    : `pure hammered ${res.snapshot.primaryMetal}`;

  const line1 =
    item.grade === 'SLAG'
      ? `Pulled broken from the hearth after ${alloyText} succumbed to thermal collapse—yet even slag carries a smith's bitter lesson.`
      : res.outcome === 'KINTSUGI_FORGED'
      ? `Reborn from fracture lines sealed with molten gold across ${alloyText}, holding a stubborn defiance that refuses to shatter.`
      : res.outcome === 'ANOMALY_ALLOY'
      ? `Struck beyond polarity limits from ${alloyText}—a metallurgical anomaly humming with ancient resonance.`
      : `Born from the coals of Khor-Vael through ${alloyText}, quenched cleanly in ${
          res.studioTelemetry?.quenchMediumName ?? 'workshop oil'
        }.`;

  let line2 = `Its weighted spine channels the smith's intent cleanly through every decisive strike.`;
  if (item.grade === 'SLAG') {
    line2 = `Its warped edge cannot hold a cutting line, suited only for the scrap bin or emergency salvage.`;
  } else if (res.runewordName) {
    line2 = `The Runeword circuit [${res.runewordName}] is carved deep into its metallic core, awakening a dormant battlefield tremor.`;
  } else if (dt?.isPureSteelZeroMana && dt.hamonProfile !== 'none') {
    line2 = `A Zero-Mana Pure Steel hamon ripples down its cutting edge—razor-keen without a drop of mana, impervious to nullification wards.`;
  } else if (res.snapshot.organic) {
    line2 = `Bound in a ${res.snapshot.organic} grip tuned for measured balance, uniting hand ergonomics with lethal momentum.`;
  } else if (item.affinity !== 'None') {
    line2 = `Its core pulses with ${item.affinity} resonance (+${item.affinityPower}), poised to shear through fortified armor.`;
  }

  const line3 =
    item.grade === 'SLAG'
      ? `Logged in the Khor-Vael Forge Ledger as ruined slag—reclaim what metal remains and strike truer next time.`
      : item.grade === 'S'
      ? `Stamped as a Grade S Masterwork—its edge and maker's mark will be spoken of across the continent.`
      : `Catalogued in the Khor-Vael Armory as a Grade ${item.grade} ${res.rarity} forging, awaiting trial in combat.`;

  return [line1, line2, line3];
}
