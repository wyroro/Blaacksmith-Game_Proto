import type { RaceId } from './forge';

export type NodeType = 'start' | 'small' | 'notable' | 'keystone' | 'relic';

export type SectorId =
  | 'center'
  | 'north'      // Runesmith & Soul-Binder (Cyan/Blue)
  | 'northeast'  // Void-Handler & Relic-Restorer (Purple/Void)
  | 'southeast'  // Pyro-Metallurgist (Orange/Red)
  | 'southwest'  // Armorsmith & Hazard-Tailor (Green/Emerald)
  | 'northwest'; // Kinetic Artificer (Yellow/Gold)

export interface StatModifierMap {
  thermalControl?: number;
  hammerPrecision?: number;
  manaConductivity?: number;
  anomalyChance?: number;
  kitbashingLimit?: number;
  durabilityBonus?: number;
  weightReduction?: number;
  hazardResist?: number;
  runeSlots?: number;
  egoControl?: number;
  aisReduction?: number;
  critPrecision?: number;
}

export type KeystoneId =
  | 'kintsugi_doctrine'
  | 'calamity_vessel'
  | 'clockwork_heresy'
  | 'absolute_purity'
  | 'blood_quench_pact'
  | 'weight_of_the_world'
  | 'resonance_cascade'
  | 'borrowed_era';

export interface SkillNode {
  id: string;
  name: string;
  type: NodeType;
  sector: SectorId;
  x: number;
  y: number;
  connections: string[];
  stats: StatModifierMap;
  description?: string;
  tradeOff?: string;
  radius?: number;
  startingRace?: RaceId;
  keystoneId?: KeystoneId;
}

export interface RelicCoreDef {
  id: string;
  name: string;
  color: string;
  desc: string;
  radiusMultiplier: number; // e.g., 1.35 amplifies stats of allocated nodes in radius by +35%
  bonusStats: StatModifierMap;
}

export interface ConstellationBuildState {
  allocatedNodeIds: string[];
  socketedRelics: Record<string, string>; // { [relicNodeId]: relicCoreId }
}

export interface BuildExportJSON {
  engine: 'Blacksmith-Crafting-Engine';
  version: string;
  race: RaceId;
  maxForgePoints: number;
  allocatedNodeIds: string[];
  socketedRelics: Record<string, string>;
  activeKeystones: string[];
  computedStats: StatModifierMap;
}
