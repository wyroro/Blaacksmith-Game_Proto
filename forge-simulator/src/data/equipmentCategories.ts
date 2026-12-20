export type EquipmentCategoryId = 'weapons' | 'offhand' | 'armor' | 'accessories' | 'tools';

export type EquipmentCategoryFilter = 'all' | EquipmentCategoryId;

export interface EquipmentCategoryMeta {
  id: EquipmentCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

/**
 * Single source of truth for Khor-Vael Equipment Classification across
 * Forge Blueprints, Home Drafting Desk, 60-Item Pyramid Codex, and Shop Armory.
 */
export const EQUIPMENT_CATEGORIES: EquipmentCategoryMeta[] = [
  {
    id: 'weapons',
    label: 'Weapons',
    shortLabel: 'WEAP',
    description: 'Main-hand blades, axes, polearms, warhammers, and exotic armaments.',
  },
  {
    id: 'offhand',
    label: 'Off-Hand',
    shortLabel: 'OFF',
    description: 'Bucklers, kite shields, tower shields, armored parasols, and lanterns.',
  },
  {
    id: 'armor',
    label: 'Armor',
    shortLabel: 'ARMOR',
    description: 'Hauberks, plates, brigandines, helms, masks, gauntlets, greaves, and mantles.',
  },
  {
    id: 'accessories',
    label: 'Accessories',
    shortLabel: 'ACC',
    description: 'Signet rings, gravity belts, and sovereign crowns.',
  },
  {
    id: 'tools',
    label: 'Tools',
    shortLabel: 'TOOLS',
    description: 'Mining pickaxes, mantle drills, forging hammers, tongs, and rune engravers.',
  },
];

export const EQUIPMENT_FILTER_PILLS: Array<{
  id: EquipmentCategoryFilter;
  label: string;
  title: string;
}> = [
  { id: 'all', label: 'ALL', title: 'All Equipment Categories' },
  ...EQUIPMENT_CATEGORIES.map((c) => ({
    id: c.id as EquipmentCategoryFilter,
    label: c.shortLabel,
    title: `${c.label} — ${c.description}`,
  })),
];

const FORM_TO_EQUIP_CATEGORY: Record<string, EquipmentCategoryId> = {
  // Weapons (12)
  dagger: 'weapons',
  hatchet: 'weapons',
  shortsword: 'weapons',
  longsword: 'weapons',
  katana: 'weapons',
  greatsword: 'weapons',
  warhammer: 'weapons',
  spear: 'weapons',
  'piston-piledriver': 'weapons',
  'switch-glaive': 'weapons',
  'resonance-violin': 'weapons',
  'prosthetic-arm': 'weapons',
  // Off-Hand (4)
  'parry-buckler': 'offhand',
  'kite-shield': 'offhand',
  'tower-shield': 'offhand',
  'armored-umbrella': 'offhand',
  // Armor (2)
  'light-hauberk': 'armor',
  'heavy-plate': 'armor',
  // Accessories (2)
  'signet-ring': 'accessories',
  'gravity-belt': 'accessories',
  // Tools (4)
  'iron-pickaxe': 'tools',
  'steel-pickaxe': 'tools',
  'forging-hammer': 'tools',
  'mining-drill': 'tools',
};

export function getEquipmentCategoryForFormId(formId: string): EquipmentCategoryId {
  return FORM_TO_EQUIP_CATEGORY[formId] ?? 'weapons';
}

export function getEquipmentCategoryLabel(id: EquipmentCategoryId): string {
  return EQUIPMENT_CATEGORIES.find((c) => c.id === id)?.label ?? 'Weapons';
}
