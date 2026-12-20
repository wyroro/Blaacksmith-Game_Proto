import type { WorldEventId } from './worldEvents';
import type { BlacksmithConfig, MetalEntry } from '../types/forge';

// ============================================================================
// 1. PER-METAL SMELTING DIFFICULTY GATE (T1 - T5)
// ============================================================================
export type SmeltDifficultyTierLabel =
  | 'EASY (T1)'
  | 'CONTROLLED (T1)'
  | 'MODERATE (T2)'
  | 'HARD (T3)'
  | 'EXTREME (T4)'
  | 'SINGULARITY (T5)';

export interface SmeltDifficultyRule {
  metalId: string;
  thermalTier: number;
  minLevel: number;
  minThermalControl: number;
  secPerIngot: number;
  manaFluxCost: number;
  difficultyLabel: SmeltDifficultyTierLabel;
  tone: 'teal' | 'gold' | 'amber' | 'danger';
  natureNote: string;
}

const METAL_NATURE_OVERRIDES: Record<
  string,
  Partial<
    Pick<
      SmeltDifficultyRule,
      'minLevel' | 'minThermalControl' | 'secPerIngot' | 'difficultyLabel' | 'tone' | 'natureNote'
    >
  >
> = {
  copper: {
    minLevel: 1,
    minThermalControl: 35,
    secPerIngot: 2.5,
    difficultyLabel: 'EASY (T1)',
    tone: 'teal',
    natureNote: 'Low melting point and forgiving — ideal for apprentice clay crucibles.',
  },
  iron: {
    minLevel: 1,
    minThermalControl: 40,
    secPerIngot: 3.0,
    difficultyLabel: 'EASY (T1)',
    tone: 'teal',
    natureNote: 'Standard Khor-Vael iron — smelts cleanly over ordinary charcoal heat.',
  },
  silver: {
    minLevel: 4,
    minThermalControl: 46,
    secPerIngot: 3.5,
    difficultyLabel: 'CONTROLLED (T1)',
    tone: 'gold',
    natureNote: 'Oxygen-sensitive noble metal — requires steady heat to prevent oxidation.',
  },
  gold: {
    minLevel: 5,
    minThermalControl: 48,
    secPerIngot: 3.6,
    difficultyLabel: 'CONTROLLED (T1)',
    tone: 'gold',
    natureNote: 'Pure mana conductor — needs calm fire to preserve full purity.',
  },
  'dark-iron': {
    minLevel: 12,
    minThermalControl: 54,
    secPerIngot: 4.6,
    natureNote: 'Dense volcanic iron — retains heat tightly and demands strong draft.',
  },
  titanium: {
    minLevel: 14,
    minThermalControl: 56,
    secPerIngot: 4.8,
    natureNote: 'Highly reactive at high heat — requires Journeyman Thermal Control.',
  },
  froststeel: {
    minLevel: 16,
    minThermalControl: 58,
    secPerIngot: 5.2,
    natureNote: 'Cryo-infused ore resists ordinary fire — demands precision heat balance.',
  },
  'meteoric-iron': {
    minLevel: 16,
    minThermalControl: 58,
    secPerIngot: 5.0,
    natureNote: 'Dense starfall nickel-iron — stubborn to liquefy in standard crucibles.',
  },
  mythril: {
    minLevel: 18,
    minThermalControl: 60,
    secPerIngot: 5.4,
    natureNote: 'High Leyline resonance — demands disciplined crucible control.',
  },
  adamantite: {
    minLevel: 32,
    minThermalControl: 72,
    secPerIngot: 7.4,
    natureNote: 'Point of No Return — once cast into an ingot, it can never be re-melted.',
  },
  magmaite: {
    minLevel: 30,
    minThermalControl: 70,
    secPerIngot: 6.8,
    natureNote: 'Self-heating caldera ore — requires 1 Mana Flux to stabilize.',
  },
  voidsteel: {
    minLevel: 68,
    minThermalControl: 90,
    secPerIngot: 10.5,
    natureNote: 'Light-devouring void metal — consumes normal flame without 3 Mana Flux.',
  },
  neutronium: {
    minLevel: 70,
    minThermalControl: 92,
    secPerIngot: 11.0,
    natureNote: 'Collapsed neutron-star density — only Forge-Ascendant crucibles endure it.',
  },
};

export function getMetalSmeltRule(metal: MetalEntry): SmeltDifficultyRule {
  const tier = Math.max(1, Math.min(5, metal.thermalTier));
  const override = METAL_NATURE_OVERRIDES[metal.id];

  let base: SmeltDifficultyRule;
  if (tier <= 1) {
    base = {
      metalId: metal.id,
      thermalTier: 1,
      minLevel: 1,
      minThermalControl: 40,
      secPerIngot: 3.0,
      manaFluxCost: 0,
      difficultyLabel: 'EASY (T1)',
      tone: 'teal',
      natureNote: 'Basic T1 ore — ready for apprentice crucibles.',
    };
  } else if (tier === 2) {
    base = {
      metalId: metal.id,
      thermalTier: 2,
      minLevel: Math.min(18, Math.max(12, Math.round(metal.forgingLevel * 0.45))),
      minThermalControl: 55,
      secPerIngot: 4.8,
      manaFluxCost: 0,
      difficultyLabel: 'MODERATE (T2)',
      tone: 'gold',
      natureNote: 'Tier 2 metal requiring Journeyman furnace endurance & Thermal Control.',
    };
  } else if (tier === 3) {
    base = {
      metalId: metal.id,
      thermalTier: 3,
      minLevel: Math.min(34, Math.max(26, Math.round(metal.forgingLevel * 0.52))),
      minThermalControl: 68,
      secPerIngot: 6.6,
      manaFluxCost: 1,
      difficultyLabel: 'HARD (T3)',
      tone: 'amber',
      natureNote: 'High-melting T3 ore — demands Master Furnace & 1 Mana Flux per pour.',
    };
  } else if (tier === 4) {
    base = {
      metalId: metal.id,
      thermalTier: 4,
      minLevel: Math.min(52, Math.max(46, Math.round(metal.forgingLevel * 0.6))),
      minThermalControl: 80,
      secPerIngot: 8.6,
      manaFluxCost: 2,
      difficultyLabel: 'EXTREME (T4)',
      tone: 'danger',
      natureNote: 'Anomalous T4 ore — melts ordinary crucibles without high TC & 2 Mana Flux.',
    };
  } else {
    base = {
      metalId: metal.id,
      thermalTier: 5,
      minLevel: 68,
      minThermalControl: 90,
      secPerIngot: 10.5,
      manaFluxCost: 3,
      difficultyLabel: 'SINGULARITY (T5)',
      tone: 'danger',
      natureNote: 'Cosmic/Primordial T5 metal — requires Forge-Ascendant mastery & 3 Mana Flux.',
    };
  }

  return {
    ...base,
    ...(override ?? {}),
  };
}

export function canSmithSmeltMetal(
  metal: MetalEntry,
  smith: BlacksmithConfig,
  manaStones: number,
  sandboxUnlockAll: boolean
): {
  ok: boolean;
  levelOk: boolean;
  tcOk: boolean;
  fluxOk: boolean;
  reason?: string;
  rule: SmeltDifficultyRule;
} {
  const rule = getMetalSmeltRule(metal);
  if (sandboxUnlockAll) {
    return { ok: true, levelOk: true, tcOk: true, fluxOk: true, rule };
  }

  const levelOk = smith.level >= rule.minLevel;
  const tcOk = smith.thermalControl >= rule.minThermalControl;
  const fluxOk = manaStones >= rule.manaFluxCost;

  if (!levelOk) {
    return {
      ok: false,
      levelOk,
      tcOk,
      fluxOk,
      rule,
      reason: `Level too low to smelt ${metal.name} (Need Lvl ${rule.minLevel}+). Buy refined ingots via Black Market or Event Caravan.`,
    };
  }
  if (!tcOk) {
    return {
      ok: false,
      levelOk,
      tcOk,
      fluxOk,
      rule,
      reason: `Thermal Control too low (${smith.thermalControl}/${rule.minThermalControl}) to smelt ${metal.name}. Train TC in Shop or use Black Market / Caravan.`,
    };
  }
  if (!fluxOk) {
    return {
      ok: false,
      levelOk,
      tcOk,
      fluxOk,
      rule,
      reason: `Need ${rule.manaFluxCost} Mana Stones as smelting flux for ${metal.name} (owned ${manaStones}).`,
    };
  }

  return { ok: true, levelOk, tcOk, fluxOk, rule };
}

// ============================================================================
// 2. BLACK MARKET (REFINED INGOT BYPASS — +HEAT)
// ============================================================================
export interface BlackMarketOffer {
  id: string;
  title: string;
  brokerName: string;
  tier: 1 | 2 | 3 | 4;
  coinCost: number;
  manaCost: number;
  heatGain: number;
  dailyLimit: number;
  primaryMetalId: string;
  lore: string;
  ingotsGranted: Array<{ metalId: string; amount: number; label: string }>;
}

export const BLACK_MARKET_OFFERS: BlackMarketOffer[] = [
  {
    id: 'bm-noble-ingots',
    title: 'Noble Contraband T1',
    brokerName: 'Vex the Weighmaster',
    tier: 1,
    coinCost: 115,
    manaCost: 0,
    heatGain: 12,
    dailyLimit: 2,
    primaryMetalId: 'silver',
    lore: 'Dockside refined Silver & Gold bars — skip delicate noble-metal crucible control.',
    ingotsGranted: [
      { metalId: 'silver', amount: 3, label: '+3 Silver Ingot' },
      { metalId: 'gold', amount: 2, label: '+2 Gold Ingot' },
    ],
  },
  {
    id: 'bm-industrial-t2',
    title: 'Industrial Crate T2',
    brokerName: 'Ferrum Slag Syndicate',
    tier: 2,
    coinCost: 220,
    manaCost: 0,
    heatGain: 18,
    dailyLimit: 2,
    primaryMetalId: 'titanium',
    lore: 'Ready-forged Titanium & Dark Iron ingots when your furnace cannot yet smelt T2 ore.',
    ingotsGranted: [
      { metalId: 'titanium', amount: 4, label: '+4 Titanium Ingot' },
      { metalId: 'dark-iron', amount: 3, label: '+3 Dark Iron Ingot' },
    ],
  },
  {
    id: 'bm-arcane-t2',
    title: 'Leyline & Frost Cargo T2',
    brokerName: 'Faceless Courier',
    tier: 2,
    coinCost: 285,
    manaCost: 2,
    heatGain: 22,
    dailyLimit: 1,
    primaryMetalId: 'mythril',
    lore: 'Pre-stabilized Mythril & Froststeel ingots bypassing early thermal fracture risk.',
    ingotsGranted: [
      { metalId: 'mythril', amount: 4, label: '+4 Mythril Ingot' },
      { metalId: 'froststeel', amount: 3, label: '+3 Froststeel Ingot' },
    ],
  },
  {
    id: 'bm-caldera-t3',
    title: 'Caldera Smuggle T3',
    brokerName: 'Black Crater Fence',
    tier: 3,
    coinCost: 420,
    manaCost: 4,
    heatGain: 28,
    dailyLimit: 1,
    primaryMetalId: 'magmaite',
    lore: 'Underground-refined Magmaite & Tungsten — expensive, but bypasses Lvl 30 smelting.',
    ingotsGranted: [
      { metalId: 'magmaite', amount: 4, label: '+4 Magmaite Ingot' },
      { metalId: 'tungsten', amount: 3, label: '+3 Tungsten Ingot' },
    ],
  },
  {
    id: 'bm-forbidden-t3',
    title: 'Forbidden Bars T3',
    brokerName: 'Silent Council Broker',
    tier: 3,
    coinCost: 540,
    manaCost: 6,
    heatGain: 34,
    dailyLimit: 1,
    primaryMetalId: 'adamantite',
    lore: 'Pre-cast Adamantite & Iridium bars — watch your Heat to avoid Treasury raids.',
    ingotsGranted: [
      { metalId: 'adamantite', amount: 3, label: '+3 Adamantite Ingot' },
      { metalId: 'iridium', amount: 3, label: '+3 Iridium Ingot' },
    ],
  },
  {
    id: 'bm-abyssal-t4',
    title: 'Abyssal & Solar Chest T4',
    brokerName: 'Shroud Smuggler Captain',
    tier: 4,
    coinCost: 760,
    manaCost: 9,
    heatGain: 40,
    dailyLimit: 1,
    primaryMetalId: 'thalassite',
    lore: 'Rare Thalassite & Solarite ingots smuggled from uncharted waters for Mythic forging.',
    ingotsGranted: [
      { metalId: 'thalassite', amount: 3, label: '+3 Thalassite Ingot' },
      { metalId: 'solarite', amount: 2, label: '+2 Solarite Ingot' },
    ],
  },
];

// ============================================================================
// 3. WORLD EVENT MASTER SMELTER CARAVAN (0% HEAT · ROTATES BY WORLD EVENT)
// ============================================================================
export interface EventCaravanDeal {
  id: string;
  kind: 'ingot_pack' | 'master_smelt_service';
  title: string;
  caravanName: string;
  tier: 1 | 2 | 3 | 4 | 5;
  coinCost: number;
  manaCost: number;
  dailyLimit: number;
  primaryMetalId: string;
  lore: string;
  ingotsGranted?: Array<{ metalId: string; amount: number; label: string }>;
  serviceMinTier?: number;
  serviceMaxTier?: number;
  serviceOreCost?: number;
  serviceIngotYield?: number;
}

export const WORLD_EVENT_CARAVAN_DEALS: Record<WorldEventId, EventCaravanDeal[]> = {
  'calm-skies': [
    {
      id: 'ev-calm-ferrum-pack',
      kind: 'ingot_pack',
      title: 'Ferrum Guild Caravan',
      caravanName: 'Ironbound Trade Convoy',
      tier: 2,
      coinCost: 165,
      manaCost: 0,
      dailyLimit: 2,
      primaryMetalId: 'titanium',
      lore: 'Clear skies open guild trade lanes: acquire certified Titanium & Silver ingots with 0% Heat.',
      ingotsGranted: [
        { metalId: 'titanium', amount: 3, label: '+3 Titanium Ingot' },
        { metalId: 'silver', amount: 2, label: '+2 Silver Ingot' },
      ],
    },
    {
      id: 'ev-calm-master-service',
      kind: 'master_smelt_service',
      title: 'Master Smelter Hire',
      caravanName: 'Travelling Crucible Master',
      tier: 3,
      coinCost: 55,
      manaCost: 0,
      dailyLimit: 3,
      primaryMetalId: 'dark-iron',
      lore: 'Hire a guild smelter to refine 4 T2–T3 Ores into +2 Ingots instantly (bypasses Level & TC).',
      serviceMinTier: 2,
      serviceMaxTier: 3,
      serviceOreCost: 4,
      serviceIngotYield: 2,
    },
  ],
  'meteor-shower': [
    {
      id: 'ev-meteor-auction',
      kind: 'ingot_pack',
      title: 'Starfall Crater Auction',
      caravanName: 'Starfall Expedition',
      tier: 2,
      coinCost: 230,
      manaCost: 1,
      dailyLimit: 2,
      primaryMetalId: 'meteoric-iron',
      lore: 'Freshly refined meteor shards auctioned legally with 0% Heat.',
      ingotsGranted: [
        { metalId: 'meteoric-iron', amount: 4, label: '+4 Meteoric Iron Ingot' },
        { metalId: 'starlight-steel', amount: 2, label: '+2 Starlight Steel Ingot' },
      ],
    },
    {
      id: 'ev-meteor-smelter',
      kind: 'master_smelt_service',
      title: 'Meteoric Crucible Hire',
      caravanName: 'Starfall Crucible Crew',
      tier: 4,
      coinCost: 85,
      manaCost: 1,
      dailyLimit: 3,
      primaryMetalId: 'starlight-steel',
      lore: 'Use a meteor-lined crucible to refine 4 T2–T4 Ores into +2 Ingots instantly.',
      serviceMinTier: 2,
      serviceMaxTier: 4,
      serviceOreCost: 4,
      serviceIngotYield: 2,
    },
  ],
  'total-eclipse': [
    {
      id: 'ev-eclipse-pack',
      kind: 'ingot_pack',
      title: 'Eclipse Duality Lot',
      caravanName: 'Solar Order Envoys',
      tier: 3,
      coinCost: 340,
      manaCost: 2,
      dailyLimit: 2,
      primaryMetalId: 'magmaite',
      lore: 'Eclipse equilibrium lets envoys cast opposing Magmaite & Froststeel safely.',
      ingotsGranted: [
        { metalId: 'magmaite', amount: 3, label: '+3 Magmaite Ingot' },
        { metalId: 'froststeel', amount: 3, label: '+3 Froststeel Ingot' },
      ],
    },
    {
      id: 'ev-eclipse-smelter',
      kind: 'master_smelt_service',
      title: 'Eclipse Balance Smelter',
      caravanName: 'Twin-Flame Priests',
      tier: 4,
      coinCost: 80,
      manaCost: 1,
      dailyLimit: 3,
      primaryMetalId: 'lunar-silver',
      lore: 'Purify 4 T2–T4 Ores into +2 refined Ingots beneath eclipse shadow.',
      serviceMinTier: 2,
      serviceMaxTier: 4,
      serviceOreCost: 4,
      serviceIngotYield: 2,
    },
  ],
  'leyline-surge': [
    {
      id: 'ev-leyline-pack',
      kind: 'ingot_pack',
      title: 'Aethel Conclave Cargo',
      caravanName: 'Leyline Spire Couriers',
      tier: 3,
      coinCost: 310,
      manaCost: 1,
      dailyLimit: 2,
      primaryMetalId: 'orichalcum',
      lore: 'Surging Leylines slash refinement costs for Mythril & Orichalcum bars.',
      ingotsGranted: [
        { metalId: 'mythril', amount: 4, label: '+4 Mythril Ingot' },
        { metalId: 'orichalcum', amount: 3, label: '+3 Orichalcum Ingot' },
      ],
    },
    {
      id: 'ev-leyline-smelter',
      kind: 'master_smelt_service',
      title: 'Leyline Induction Smelt',
      caravanName: 'Conclave Runesmiths',
      tier: 4,
      coinCost: 70,
      manaCost: 0,
      dailyLimit: 3,
      primaryMetalId: 'aetherium-shard',
      lore: 'Ambient Leyline surge replaces Mana Flux — refine 4 T2–T4 Ores into +2 Ingots.',
      serviceMinTier: 2,
      serviceMaxTier: 4,
      serviceOreCost: 4,
      serviceIngotYield: 2,
    },
  ],
  'calamity-drift': [
    {
      id: 'ev-calamity-pack',
      kind: 'ingot_pack',
      title: 'Black Crater Convoy',
      caravanName: 'Licensed Scavengers',
      tier: 3,
      coinCost: 390,
      manaCost: 3,
      dailyLimit: 2,
      primaryMetalId: 'adamantite',
      lore: 'Calamity fog drives crater hunters to liquidate Iridium & Adamantite bars openly.',
      ingotsGranted: [
        { metalId: 'iridium', amount: 3, label: '+3 Iridium Ingot' },
        { metalId: 'adamantite', amount: 3, label: '+3 Adamantite Ingot' },
      ],
    },
    {
      id: 'ev-calamity-smelter',
      kind: 'master_smelt_service',
      title: 'Crater Pressure Crucible',
      caravanName: 'Kinetic Artificers',
      tier: 5,
      coinCost: 110,
      manaCost: 2,
      dailyLimit: 2,
      primaryMetalId: 'calamity-ore',
      lore: 'Lead-shielded pressure crucible refines 4 T2–T5 Ores into +2 Ingots.',
      serviceMinTier: 2,
      serviceMaxTier: 5,
      serviceOreCost: 4,
      serviceIngotYield: 2,
    },
  ],
  'dimensional-fracture': [
    {
      id: 'ev-fracture-pack',
      kind: 'ingot_pack',
      title: 'Astral Fracture Auction',
      caravanName: 'Astral Citadel Envoys',
      tier: 4,
      coinCost: 560,
      manaCost: 5,
      dailyLimit: 1,
      primaryMetalId: 'aetherium-shard',
      lore: 'Rare sanctioned auction of Aetherium Shard & Thalassite ingots with 0% Heat.',
      ingotsGranted: [
        { metalId: 'aetherium-shard', amount: 3, label: '+3 Aetherium Ingot' },
        { metalId: 'thalassite', amount: 3, label: '+3 Thalassite Ingot' },
      ],
    },
    {
      id: 'ev-fracture-smelter',
      kind: 'master_smelt_service',
      title: 'Singularity Crucible Hire',
      caravanName: 'Astral Rift Wardens',
      tier: 5,
      coinCost: 130,
      manaCost: 2,
      dailyLimit: 2,
      primaryMetalId: 'voidsteel',
      lore: 'Refine any 4 T2–T5 Ores (including Voidsteel & Neutronium) into +2 Ingots.',
      serviceMinTier: 2,
      serviceMaxTier: 5,
      serviceOreCost: 4,
      serviceIngotYield: 2,
    },
  ],
};
