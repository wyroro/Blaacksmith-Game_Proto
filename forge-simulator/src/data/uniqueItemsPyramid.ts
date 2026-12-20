import type { RarityTier } from '../types/forge';
import type { EquipmentCategoryId } from './equipmentCategories';

export type UniqueItemCategory = 'weapon' | 'armor' | 'shield' | 'tool' | 'ring' | 'gear';

export interface UniquePyramidItem {
  id: string;
  name: string;
  tier: 1 | 2 | 3 | 4 | 5;
  rarity: RarityTier;
  category: UniqueItemCategory;
  /** Playable blueprint formId that can forge/discover this unique */
  formId: string;
  /** Primary metal id from world_database.json */
  primaryMetalId: string;
  /** Optional secondary alloy metal id */
  secondaryMetalId?: string;
  /** Optional organic material or core synergy */
  signatureAccent?: string;
  /** Sprite sheet reference (P1..P5 or Wiki Sheets A..D) */
  sheetRef: string;
  /** Collection origin: 60 Pyramid Uniques vs 45 Canonical Wiki Artifacts */
  collection?: 'pyramid' | 'wiki_canon';
  /** Optional explicit 5-slot equipment classification override */
  explicitEquipSlot?: EquipmentCategoryId;
  /** Optional explicit sub-type label override */
  explicitSubType?: string;
  /** True for 1-of-1 Singularity / Cosmic / Godly Lore Artifacts */
  isUnique1of1?: boolean;
  /** Target frameless transparent PNG path */
  iconUrl: string;
  /** Optional looping animated transparent WebP (30-frame live aura for Tier 4 & Tier 5 relics!) */
  animatedIconUrl?: string;
  /** Signature passive flavor bonus */
  passiveTitle: string;
  passiveDesc: string;
  lore: string;
}

/**
 * Pyramid Distribution Metadata (60 Unique Items across T1 -> T5):
 *   T1: 20 (33.3%) -> T2: 16 (26.7%) -> T3: 12 (20.0%) -> T4: 8 (13.3%) -> T5: 4 (6.7%)
 */
export const PYRAMID_TIER_SUMMARY: Array<{
  tier: 1 | 2 | 3 | 4 | 5;
  label: string;
  count: number;
  levelRange: string;
  rarities: string;
}> = [
  { tier: 1, label: 'Apprentice / Frontier', count: 20, levelRange: 'Lvl 1–15', rarities: 'Normal – Uncommon' },
  { tier: 2, label: 'Journeyman / Expedition', count: 16, levelRange: 'Lvl 16–35', rarities: 'Uncommon – Rare' },
  { tier: 3, label: 'Master Artisan / Caldera', count: 12, levelRange: 'Lvl 36–55', rarities: 'Rare – Epic' },
  { tier: 4, label: 'Grandmaster / Abyssal', count: 8, levelRange: 'Lvl 56–75', rarities: 'Epic – Legendary' },
  { tier: 5, label: 'Apex / Singularity', count: 4, levelRange: 'Lvl 76–100', rarities: 'Mythos – Cosmic' },
];

export const UNIQUE_PYRAMID_ITEMS: UniquePyramidItem[] = [
  // =========================================================================
  // TIER 1 — APPRENTICE / FRONTIER BASE (20 ITEMS: P1-1..12, P2-1..8)
  // =========================================================================
  {
    id: 'copper-spark-stiletto',
    name: 'Copper-Spark Stiletto',
    tier: 1,
    rarity: 'Uncommon',
    category: 'weapon',
    formId: 'dagger',
    primaryMetalId: 'copper',
    signatureAccent: 'ironwood',
    sheetRef: 'P1-1',
    iconUrl: '/assets/uniques/copper-spark-stiletto.png',
    passiveTitle: 'Static Prick',
    passiveDesc: '+8% Crit Rate and minor arc spark on rapid thrusts.',
    lore: 'Forged along Thunder Ridge where copper naturally drinks stray storm-charge.',
  },
  {
    id: 'ferrum-trench-knife',
    name: 'Ferrum Trench-Knife',
    tier: 1,
    rarity: 'Normal',
    category: 'weapon',
    formId: 'dagger',
    primaryMetalId: 'iron',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P1-2',
    iconUrl: '/assets/uniques/ferrum-trench-knife.png',
    passiveTitle: 'Tunnel Brawler',
    passiveDesc: '+10 Durability and steady knuckle-guard parry control.',
    lore: 'Standard belt-blade of Ferrum shaft scouts who cannot afford a dropped knife.',
  },
  {
    id: 'hearthguard-cleaver',
    name: 'Hearthguard Cleaver',
    tier: 1,
    rarity: 'Normal',
    category: 'weapon',
    formId: 'hatchet',
    primaryMetalId: 'iron',
    signatureAccent: 'ironwood',
    sheetRef: 'P1-3',
    iconUrl: '/assets/uniques/hearthguard-cleaver.png',
    passiveTitle: 'Bearded Bite',
    passiveDesc: '+12% Cleave damage against wooden shields and timber.',
    lore: 'Splits hearth-logs by dawn and raiders’ bucklers by dusk.',
  },
  {
    id: 'storm-copper-tomahawk',
    name: 'Storm-Copper Tomahawk',
    tier: 1,
    rarity: 'Uncommon',
    category: 'weapon',
    formId: 'hatchet',
    primaryMetalId: 'copper',
    signatureAccent: 'pine-resin-oil',
    sheetRef: 'P1-4',
    iconUrl: '/assets/uniques/storm-copper-tomahawk.png',
    passiveTitle: 'Balanced Throw',
    passiveDesc: '+10 Attack Speed and reduced weight penalty.',
    lore: 'Inlaid with a bright copper spine that sings when spun through mountain mist.',
  },
  {
    id: 'watchmans-shortsword',
    name: "Watchman's Shortsword",
    tier: 1,
    rarity: 'Normal',
    category: 'weapon',
    formId: 'shortsword',
    primaryMetalId: 'iron',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P1-5',
    iconUrl: '/assets/uniques/watchmans-shortsword.png',
    passiveTitle: 'Gatekeeper Poise',
    passiveDesc: '+6% Balanced Edge precision and reliable durability.',
    lore: 'Issued to every Anvil Heartlands patrol officer who survives their first winter.',
  },
  {
    id: 'silvered-fang-gladius',
    name: 'Silvered Fang Gladius',
    tier: 1,
    rarity: 'Uncommon',
    category: 'weapon',
    formId: 'shortsword',
    primaryMetalId: 'silver',
    signatureAccent: 'ironwood',
    sheetRef: 'P1-6',
    iconUrl: '/assets/uniques/silvered-fang-gladius.png',
    passiveTitle: 'Warden’s Edge',
    passiveDesc: '+14% Damage against cursed and undead tunnel stalkers.',
    lore: 'A narrow gleaming silver leaf-blade prized by Ferrum crypt-wardens.',
  },
  {
    id: 'gilded-squire-blade',
    name: 'Gilded Squire-Blade',
    tier: 1,
    rarity: 'Uncommon',
    category: 'weapon',
    formId: 'longsword',
    primaryMetalId: 'iron',
    secondaryMetalId: 'gold',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P1-7',
    iconUrl: '/assets/uniques/gilded-squire-blade.png',
    passiveTitle: 'Ceremonial Flair',
    passiveDesc: '+20% Market Resale Value and +6% Parry stability.',
    lore: 'Honest iron at the core, dressed in hammered gold-leaf for guild graduations.',
  },
  {
    id: 'miners-boar-spear',
    name: "Miner's Boar-Spear",
    tier: 1,
    rarity: 'Normal',
    category: 'weapon',
    formId: 'spear',
    primaryMetalId: 'iron',
    signatureAccent: 'ironwood',
    sheetRef: 'P1-8',
    iconUrl: '/assets/uniques/miners-boar-spear.png',
    passiveTitle: 'Cross-Lug Stop',
    passiveDesc: '+10% Armor Pierce and stops charging subterranean beasts.',
    lore: 'Iron lugs below the spearhead keep wounded dire-boars at arm’s length.',
  },
  {
    id: 'cobble-crusher-mace',
    name: 'Cobble-Crusher Mace',
    tier: 1,
    rarity: 'Normal',
    category: 'weapon',
    formId: 'warhammer',
    primaryMetalId: 'iron',
    signatureAccent: 'ironwood',
    sheetRef: 'P1-9',
    iconUrl: '/assets/uniques/cobble-crusher-mace.png',
    passiveTitle: 'Six-Flange Crunch',
    passiveDesc: '+12% Blunt Armor Break against plated targets.',
    lore: 'Six brutal flanges forged thick enough to crack limestone boulders.',
  },
  {
    id: 'apprentice-slag-breaker',
    name: 'Apprentice Slag-Breaker',
    tier: 1,
    rarity: 'Uncommon',
    category: 'weapon',
    formId: 'warhammer',
    primaryMetalId: 'iron',
    secondaryMetalId: 'copper',
    sheetRef: 'P1-10',
    iconUrl: '/assets/uniques/apprentice-slag-breaker.png',
    passiveTitle: 'Crucible Heft',
    passiveDesc: '+15 Durability and bonus impact against rocky carapaces.',
    lore: 'Originally hammered to smash furnace clinker; equally persuasive in a tavern brawl.',
  },
  {
    id: 'riveted-iron-buckler',
    name: 'Riveted Iron Buckler',
    tier: 1,
    rarity: 'Normal',
    category: 'shield',
    formId: 'parry-buckler',
    primaryMetalId: 'iron',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P1-11',
    iconUrl: '/assets/uniques/riveted-iron-buckler.png',
    passiveTitle: 'Deflecting Boss',
    passiveDesc: '+8% Deflect speed and +10% Shield Durability.',
    lore: 'Compact, loud, and scarred by a hundred apprentice sparring matches.',
  },
  {
    id: 'copper-rimmed-targe',
    name: 'Copper-Rimmed Targe',
    tier: 1,
    rarity: 'Uncommon',
    category: 'shield',
    formId: 'parry-buckler',
    primaryMetalId: 'copper',
    signatureAccent: 'ironwood',
    sheetRef: 'P1-12',
    iconUrl: '/assets/uniques/copper-rimmed-targe.png',
    passiveTitle: 'Grounding Rim',
    passiveDesc: '+12% Lightning resistance and lightweight handling.',
    lore: 'Dense ironwood bound tight in hammered copper to shrug off ridge sparks.',
  },
  {
    id: 'ferrum-heater-shield',
    name: 'Ferrum Heater Shield',
    tier: 1,
    rarity: 'Normal',
    category: 'shield',
    formId: 'kite-shield',
    primaryMetalId: 'iron',
    signatureAccent: 'pine-resin-oil',
    sheetRef: 'P2-1',
    iconUrl: '/assets/uniques/ferrum-heater-shield.png',
    passiveTitle: 'Anvil Chevron',
    passiveDesc: '+10% Base Defense and +15 Durability.',
    lore: 'Embossed with the Ferrum Guild chevron so allies spot the line through smoke.',
  },
  {
    id: 'boarhide-smith-jerkin',
    name: 'Boarhide Smith-Jerkin',
    tier: 1,
    rarity: 'Normal',
    category: 'armor',
    formId: 'light-hauberk',
    primaryMetalId: 'iron',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P2-2',
    iconUrl: '/assets/uniques/boarhide-smith-jerkin.png',
    passiveTitle: 'Spark-Proof Hide',
    passiveDesc: '+8% Fire/Ember comfort and high mobility.',
    lore: 'Oiled thick with resin so stray anvil sparks bounce harmlessly away.',
  },
  {
    id: 'iron-ring-byrnie',
    name: 'Iron-Ring Byrnie',
    tier: 1,
    rarity: 'Uncommon',
    category: 'armor',
    formId: 'light-hauberk',
    primaryMetalId: 'iron',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P2-3',
    iconUrl: '/assets/uniques/iron-ring-byrnie.png',
    passiveTitle: 'Riveted Weave',
    passiveDesc: '+12% Slash Mitigation with minimal speed loss.',
    lore: 'Four-in-one riveted rings hammered patiently by dawn watchmen.',
  },
  {
    id: 'copper-plate-gauntlets',
    name: 'Copper-Plate Gauntlets',
    tier: 1,
    rarity: 'Uncommon',
    category: 'armor',
    formId: 'light-hauberk',
    primaryMetalId: 'copper',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P2-4',
    iconUrl: '/assets/uniques/copper-plate-gauntlets.png',
    passiveTitle: 'Conductive Grip',
    passiveDesc: '+6% Hammer Control & +10% Shock absorption.',
    lore: 'Warm copper knuckles shaped to protect a smith’s hands from hot tongs.',
  },
  {
    id: 'vein-seeker-pick',
    name: 'Vein-Seeker Pick',
    tier: 1,
    rarity: 'Uncommon',
    category: 'tool',
    formId: 'iron-pickaxe',
    primaryMetalId: 'iron',
    secondaryMetalId: 'copper',
    signatureAccent: 'ironwood',
    sheetRef: 'P2-5',
    iconUrl: '/assets/uniques/vein-seeker-pick.png',
    passiveTitle: 'Resonant Tap',
    passiveDesc: '+15% Ore yield feedback on T1–T2 seams.',
    lore: 'Its copper collar hums slightly higher whenever iron strikes rich ore.',
  },
  {
    id: 'soot-tempered-tongs',
    name: 'Soot-Tempered Tongs',
    tier: 1,
    rarity: 'Normal',
    category: 'tool',
    formId: 'forging-hammer',
    primaryMetalId: 'iron',
    signatureAccent: 'pine-resin-oil',
    sheetRef: 'P2-6',
    iconUrl: '/assets/uniques/soot-tempered-tongs.png',
    passiveTitle: 'Wolf-Jaw Bite',
    passiveDesc: '+8% Handling stability during reheating cycles.',
    lore: 'Blackened in pine oil so they never rust beside the quench barrel.',
  },
  {
    id: 'copper-grounding-band',
    name: 'Copper Grounding Band',
    tier: 1,
    rarity: 'Normal',
    category: 'ring',
    formId: 'signet-ring',
    primaryMetalId: 'copper',
    sheetRef: 'P2-7',
    iconUrl: '/assets/uniques/copper-grounding-band.png',
    passiveTitle: 'Static Bleed',
    passiveDesc: '-5 Volatility when forging conductive copper/storm alloys.',
    lore: 'Every Thunder Ridge apprentice twists one before their first storm shift.',
  },
  {
    id: 'hearth-ember-lantern',
    name: 'Hearth-Ember Lantern',
    tier: 1,
    rarity: 'Uncommon',
    category: 'gear',
    formId: 'signet-ring',
    primaryMetalId: 'copper',
    secondaryMetalId: 'iron',
    sheetRef: 'P2-8',
    iconUrl: '/assets/uniques/hearth-ember-lantern.png',
    passiveTitle: 'Steady Wick',
    passiveDesc: 'Illuminates dark shafts and reduces expedition fatigue.',
    lore: 'Its caged brass flame stays lit even in the wettest Ferrum drafts.',
  },

  // =========================================================================
  // TIER 2 — JOURNEYMAN / EXPEDITION LAYER (16 ITEMS: P2-9..12, P3-1..12)
  // =========================================================================
  {
    id: 'dark-iron-misericorde',
    name: 'Dark-Iron Misericorde',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'dagger',
    primaryMetalId: 'dark-iron',
    signatureAccent: 'giant-spider-silk',
    sheetRef: 'P2-9',
    iconUrl: '/assets/uniques/dark-iron-misericorde.png',
    passiveTitle: 'Joint Piercer',
    passiveDesc: '+18% Armor Pierce and +10% Crit Rate against heavy plate.',
    lore: 'Thin as a tailor’s bodkin and dark enough to vanish between visor slits.',
  },
  {
    id: 'bloodstone-kukri',
    name: 'Bloodstone Kukri',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'dagger',
    primaryMetalId: 'bloodstone-iron',
    signatureAccent: 'craftsmans-blood',
    sheetRef: 'P2-10',
    iconUrl: '/assets/uniques/bloodstone-kukri.png',
    passiveTitle: 'Crimson Draw',
    passiveDesc: '+12% Bleed Resonance and subtle self-mending edge.',
    lore: 'Its crimson veins warm whenever the blade bites flesh or hot iron.',
  },
  {
    id: 'froststeel-tanto',
    name: 'Froststeel Tanto',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'shortsword',
    primaryMetalId: 'froststeel',
    signatureAccent: 'frost-willow',
    sheetRef: 'P2-11',
    iconUrl: '/assets/uniques/froststeel-tanto.png',
    passiveTitle: 'Rime Draw',
    passiveDesc: '+15 Cryo Power and +8% draw speed.',
    lore: 'Leaves pale rime across its scabbard even inside a roaring forge hall.',
  },
  {
    id: 'meteoric-bastard-sword',
    name: 'Meteoric Bastard Sword',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'longsword',
    primaryMetalId: 'meteoric-iron',
    signatureAccent: 'wyvern-sinew',
    sheetRef: 'P2-12',
    iconUrl: '/assets/uniques/meteoric-bastard-sword.png',
    passiveTitle: 'Star-Pitted Balance',
    passiveDesc: '+12% EPI and +10% Critical Strike consistency.',
    lore: 'Folded from cold crater sky-iron that rings like a clear winter bell.',
  },
  {
    id: 'mythril-moon-katana',
    name: 'Mythril Moon-Katana',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'katana',
    primaryMetalId: 'mythril',
    signatureAccent: 'ley-silk-vine',
    sheetRef: 'P3-1',
    iconUrl: '/assets/uniques/mythril-moon-katana.png',
    passiveTitle: 'Silver Flow',
    passiveDesc: '+14 Attack Speed and +12 Metal Mana Capacity.',
    lore: 'So light it feels drawn by moonlight rather than muscle.',
  },
  {
    id: 'tungsten-halberd',
    name: 'Tungsten Halberd',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'spear',
    primaryMetalId: 'tungsten',
    signatureAccent: 'ember-bark',
    sheetRef: 'P3-2',
    iconUrl: '/assets/uniques/tungsten-halberd.png',
    passiveTitle: 'Unstoppable Momentum',
    passiveDesc: '+22% Armor Pierce and massive cleave weight.',
    lore: 'Dense tungsten head mounted on scorch-proof ember-bark to survive heavy clashes.',
  },
  {
    id: 'dark-iron-executioner',
    name: 'Dark-Iron Executioner',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'greatsword',
    primaryMetalId: 'dark-iron',
    signatureAccent: 'wyvern-sinew',
    sheetRef: 'P3-3',
    iconUrl: '/assets/uniques/dark-iron-executioner.png',
    passiveTitle: 'Final Verdict',
    passiveDesc: '+18% Raw Damage and high tip-heavy cleave bonus.',
    lore: 'No point for dueling—only a broad blackened edge meant to end verdicts cleanly.',
  },
  {
    id: 'titanium-wind-chakram',
    name: 'Titanium Wind-Chakram',
    tier: 2,
    rarity: 'Rare',
    category: 'weapon',
    formId: 'switch-glaive',
    primaryMetalId: 'titanium',
    signatureAccent: 'wind-crystal',
    sheetRef: 'P3-4',
    iconUrl: '/assets/uniques/titanium-wind-chakram.png',
    passiveTitle: 'Gale Whistle',
    passiveDesc: '+18 Attack Speed and +10% Crit Rate.',
    lore: 'Machined razor-thin from brushed titanium around a singing wind-crystal ring.',
  },
  {
    id: 'froststeel-pavise',
    name: 'Froststeel Pavise',
    tier: 2,
    rarity: 'Rare',
    category: 'shield',
    formId: 'kite-shield',
    primaryMetalId: 'froststeel',
    signatureAccent: 'frost-willow',
    sheetRef: 'P3-5',
    iconUrl: '/assets/uniques/froststeel-pavise.png',
    passiveTitle: 'Glacial Wall',
    passiveDesc: '+18% Fire/Magma ward and chills melee attackers.',
    lore: 'Planted into tundra snow, it forms a frost-rimmed barricade against volley fire.',
  },
  {
    id: 'dark-iron-kite-ward',
    name: 'Dark-Iron Kite Ward',
    tier: 2,
    rarity: 'Uncommon',
    category: 'shield',
    formId: 'kite-shield',
    primaryMetalId: 'dark-iron',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P3-6',
    iconUrl: '/assets/uniques/dark-iron-kite-ward.png',
    passiveTitle: 'Basalt Brace',
    passiveDesc: '+14% Base Defense and +20 Durability.',
    lore: 'Heavy matte-black plate braced with brass cross-straps for deep-gorge expeditions.',
  },
  {
    id: 'spider-silk-brigandine',
    name: 'Spider-Silk Brigandine',
    tier: 2,
    rarity: 'Rare',
    category: 'armor',
    formId: 'light-hauberk',
    primaryMetalId: 'titanium',
    signatureAccent: 'giant-spider-silk',
    sheetRef: 'P3-7',
    iconUrl: '/assets/uniques/spider-silk-brigandine.png',
    passiveTitle: 'Silent Lamellae',
    passiveDesc: '+16% Slash resistance with featherweight agility.',
    lore: 'Concealed titanium plates sewn beneath cavern spider-silk weave.',
  },
  {
    id: 'bloodstone-vambraces',
    name: 'Bloodstone Vambraces',
    tier: 2,
    rarity: 'Rare',
    category: 'armor',
    formId: 'light-hauberk',
    primaryMetalId: 'bloodstone-iron',
    signatureAccent: 'wyvern-sinew',
    sheetRef: 'P3-8',
    iconUrl: '/assets/uniques/bloodstone-vambraces.png',
    passiveTitle: 'Pulse Clasp',
    passiveDesc: '+10% Strike Power and +8% Lifesteal synergy.',
    lore: 'Crimson iron channels heat directly down the forearms during fierce swings.',
  },
  {
    id: 'mythril-visored-sallet',
    name: 'Mythril Visored Sallet',
    tier: 2,
    rarity: 'Rare',
    category: 'armor',
    formId: 'light-hauberk',
    primaryMetalId: 'mythril',
    signatureAccent: 'ley-silk-vine',
    sheetRef: 'P3-9',
    iconUrl: '/assets/uniques/mythril-visored-sallet.png',
    passiveTitle: 'Clarity Slit',
    passiveDesc: '+10% Arcane Ward and unobstructed battlefield focus.',
    lore: 'Bright silver-blue mythril hammered thin without sacrificing crown strength.',
  },
  {
    id: 'basalt-core-pickaxe',
    name: 'Basalt-Core Pickaxe',
    tier: 2,
    rarity: 'Rare',
    category: 'tool',
    formId: 'steel-pickaxe',
    primaryMetalId: 'dark-iron',
    secondaryMetalId: 'titanium',
    signatureAccent: 'ember-bark',
    sheetRef: 'P3-10',
    iconUrl: '/assets/uniques/basalt-core-pickaxe.png',
    passiveTitle: 'Column Splitter',
    passiveDesc: '+20% Mining precision in T2–T3 basalt and crater seams.',
    lore: 'Hexagonal head engineered specifically to cleave Basalt Gorge pillars.',
  },
  {
    id: 'kinetic-caliper-gauntlet',
    name: 'Kinetic Caliper Gauntlet',
    tier: 2,
    rarity: 'Rare',
    category: 'gear',
    formId: 'prosthetic-arm',
    primaryMetalId: 'titanium',
    signatureAccent: 'kinetic-spring',
    sheetRef: 'P3-11',
    iconUrl: '/assets/uniques/kinetic-caliper-gauntlet.png',
    passiveTitle: 'Micron Gauge',
    passiveDesc: '+10% Precision Tap symmetry & lower stress buildup.',
    lore: 'Brass tension calipers click audibly whenever a blade reaches true taper.',
  },
  {
    id: 'leyline-compass-signet',
    name: 'Leyline Compass Signet',
    tier: 2,
    rarity: 'Rare',
    category: 'ring',
    formId: 'signet-ring',
    primaryMetalId: 'mythril',
    signatureAccent: 'astral-crystal',
    sheetRef: 'P3-12',
    iconUrl: '/assets/uniques/leyline-compass-signet.png',
    passiveTitle: 'Vein Whisper',
    passiveDesc: '+10% Rare Affinity Stone drop awareness & +8 Mana Capacity.',
    lore: 'Its tiny indigo sliver trembles whenever a subterranean mana river runs below.',
  },

  // =========================================================================
  // TIER 3 — MASTER ARTISAN / CALDERA LAYER (12 ITEMS: P4-1..12)
  // =========================================================================
  {
    id: 'magmaite-flamberge',
    name: 'Magmaite Flamberge',
    tier: 3,
    rarity: 'Epic',
    category: 'weapon',
    formId: 'greatsword',
    primaryMetalId: 'magmaite',
    signatureAccent: 'basalt-turtle-carapace',
    sheetRef: 'P4-1',
    iconUrl: '/assets/uniques/magmaite-flamberge.png',
    passiveTitle: 'Molten Serration',
    passiveDesc: '+28 Fire Power and +15% Armor Melt on undulating strikes.',
    lore: 'Every wave along its blackened blade retains a lingering ember-glow from the caldera.',
  },
  {
    id: 'orichalcum-sun-halberd',
    name: 'Orichalcum Sun-Halberd',
    tier: 3,
    rarity: 'Epic',
    category: 'weapon',
    formId: 'spear',
    primaryMetalId: 'orichalcum',
    signatureAccent: 'ancient-dragonbone',
    sheetRef: 'P4-2',
    iconUrl: '/assets/uniques/orichalcum-sun-halberd.png',
    passiveTitle: 'Solar Reach',
    passiveDesc: '+18% EPI and +15% Mana Resonance efficiency.',
    lore: 'Bronze-gold orichalcum mounted atop carved dragonbone—revered by Sunken Temple guardians.',
  },
  {
    id: 'adamantite-world-cleaver',
    name: 'Adamantite World-Cleaver',
    tier: 3,
    rarity: 'Epic',
    category: 'weapon',
    formId: 'warhammer',
    primaryMetalId: 'adamantite',
    signatureAccent: 'ancient-dragonbone',
    sheetRef: 'P4-3',
    iconUrl: '/assets/uniques/adamantite-world-cleaver.png',
    passiveTitle: 'Point of No Return',
    passiveDesc: '+35 Durability and +25% Heavy Impact shatter force.',
    lore: 'Once set in the quench, adamantite never bends—and neither does its bearer.',
  },
  {
    id: 'iridium-clockwork-sabre',
    name: 'Iridium Clockwork Sabre',
    tier: 3,
    rarity: 'Epic',
    category: 'weapon',
    formId: 'longsword',
    primaryMetalId: 'iridium',
    signatureAccent: 'aether-turbine',
    sheetRef: 'P4-4',
    iconUrl: '/assets/uniques/iridium-clockwork-sabre.png',
    passiveTitle: 'Harmonic Edge',
    passiveDesc: '+18% Crit Rate and +14% high-frequency armor slice.',
    lore: 'A miniature brass turbine in the guard vibrates the mirror-silver edge into a singing blur.',
  },
  {
    id: 'caldera-piston-lance',
    name: 'Caldera Piston-Lance',
    tier: 3,
    rarity: 'Epic',
    category: 'weapon',
    formId: 'piston-piledriver',
    primaryMetalId: 'magmaite',
    secondaryMetalId: 'tungsten',
    signatureAccent: 'kinetic-spring',
    sheetRef: 'P4-5',
    iconUrl: '/assets/uniques/caldera-piston-lance.png',
    passiveTitle: 'Thermal Detonation',
    passiveDesc: '+26% Armor Pierce & explosive pneumatic impact burst.',
    lore: 'Compresses molten caldera pressure into a single bone-jarring thrust.',
  },
  {
    id: 'dragonbone-greatbow',
    name: 'Dragonbone Greatbow',
    tier: 3,
    rarity: 'Epic',
    category: 'weapon',
    formId: 'resonance-violin',
    primaryMetalId: 'orichalcum',
    signatureAccent: 'ancient-dragonbone',
    sheetRef: 'P4-6',
    iconUrl: '/assets/uniques/dragonbone-greatbow.png',
    passiveTitle: 'Wyrm-Tension Draw',
    passiveDesc: '+22% Piercing Power and terrifying draw resonance.',
    lore: 'Curved from an ancient wyrm’s rib and tipped in gilded orichalcum horn-caps.',
  },
  {
    id: 'basalt-caldera-aegis',
    name: 'Basalt Caldera Aegis',
    tier: 3,
    rarity: 'Epic',
    category: 'shield',
    formId: 'tower-shield',
    primaryMetalId: 'adamantite',
    signatureAccent: 'basalt-turtle-carapace',
    sheetRef: 'P4-7',
    iconUrl: '/assets/uniques/basalt-caldera-aegis.png',
    passiveTitle: 'Magma Bulwark',
    passiveDesc: '+28% Thermal Insulation and fortress-class block rating.',
    lore: 'Hexagonal volcanic plates interlocked with adamantite ribs shrug off lava surges.',
  },
  {
    id: 'orichalcum-centurion-plate',
    name: 'Orichalcum Centurion Plate',
    tier: 3,
    rarity: 'Epic',
    category: 'armor',
    formId: 'heavy-plate',
    primaryMetalId: 'orichalcum',
    signatureAccent: 'ember-bark',
    sheetRef: 'P4-8',
    iconUrl: '/assets/uniques/orichalcum-centurion-plate.png',
    passiveTitle: 'Ignis Filigree',
    passiveDesc: '+24% Base Defense and +15% Rune Conductance.',
    lore: 'Burnished bronze-gold breastplate chased with living flame wards.',
  },
  {
    id: 'iridium-hazard-mask',
    name: 'Iridium Hazard Mask',
    tier: 3,
    rarity: 'Epic',
    category: 'armor',
    formId: 'heavy-plate',
    primaryMetalId: 'iridium',
    signatureAccent: 'anti-rad-core',
    sheetRef: 'P4-9',
    iconUrl: '/assets/uniques/iridium-hazard-mask.png',
    passiveTitle: 'Caldera Filter',
    passiveDesc: 'Nullifies toxic sulfur fumes and reduces Volatility by -10.',
    lore: 'Riveted dark-silver visor worn by master smelters working above open magma vents.',
  },
  {
    id: 'adamantite-bulwark-greaves',
    name: 'Adamantite Bulwark Greaves',
    tier: 3,
    rarity: 'Epic',
    category: 'armor',
    formId: 'heavy-plate',
    primaryMetalId: 'adamantite',
    signatureAccent: 'dire-boar-leather',
    sheetRef: 'P4-10',
    iconUrl: '/assets/uniques/adamantite-bulwark-greaves.png',
    passiveTitle: 'Unmoved Anchor',
    passiveDesc: '+20% Knockback Immunity and +30 Durability.',
    lore: 'Forged to anchor shield-wall veterans against charging siege beasts.',
  },
  {
    id: 'orichalcum-crucible-tongs',
    name: 'Orichalcum Crucible Tongs',
    tier: 3,
    rarity: 'Epic',
    category: 'tool',
    formId: 'forging-hammer',
    primaryMetalId: 'orichalcum',
    secondaryMetalId: 'iridium',
    signatureAccent: 'basalt-turtle-carapace',
    sheetRef: 'P4-11',
    iconUrl: '/assets/uniques/orichalcum-crucible-tongs.png',
    passiveTitle: 'White-Heat Grip',
    passiveDesc: '+10 Burn Margin safety on T3–T4 ingots.',
    lore: 'Double-insulated jaws allow master smiths to turn blinding-white alloys effortlessly.',
  },
  {
    id: 'ember-heart-signet',
    name: 'Ember-Heart Signet',
    tier: 3,
    rarity: 'Epic',
    category: 'ring',
    formId: 'signet-ring',
    primaryMetalId: 'magmaite',
    secondaryMetalId: 'gold',
    sheetRef: 'P4-12',
    iconUrl: '/assets/uniques/ember-heart-signet.png',
    passiveTitle: 'Living Coal',
    passiveDesc: '+15% Fire Affinity Synergy and warm forge-heat pulse.',
    lore: 'A single trapped drop of caldera magmaite cradled in sculpted guild gold.',
  },

  // =========================================================================
  // TIER 4 — GRANDMASTER / ABYSSAL & ASTRAL LAYER (8 ITEMS: P5-1..8)
  // =========================================================================
  {
    id: 'thalassite-trench-trident',
    name: 'Thalassite Trench-Trident',
    tier: 4,
    rarity: 'Legendary',
    category: 'weapon',
    formId: 'spear',
    primaryMetalId: 'thalassite',
    signatureAccent: 'abyssal-leviathan-scale',
    sheetRef: 'P5-1',
    iconUrl: '/assets/uniques/thalassite-trench-trident.png',
    animatedIconUrl: '/assets/uniques/thalassite-trench-trident.webp',
    passiveTitle: 'Abyssal Pressure',
    passiveDesc: '+32 Cryo/Hydro Power and ignores hydrostatic drag.',
    lore: 'Tempered three miles beneath the waves where steel turns luminous turquoise.',
  },
  {
    id: 'fulgurite-arc-rapier',
    name: 'Fulgurite Arc-Rapier',
    tier: 4,
    rarity: 'Legendary',
    category: 'weapon',
    formId: 'longsword',
    primaryMetalId: 'fulgurite-gold',
    secondaryMetalId: 'starlight-steel',
    signatureAccent: 'storm-heart',
    sheetRef: 'P5-2',
    iconUrl: '/assets/uniques/fulgurite-arc-rapier.png',
    animatedIconUrl: '/assets/uniques/fulgurite-arc-rapier.webp',
    passiveTitle: 'Lightning Vein',
    passiveDesc: '+34 Volt Power & +22% Crit Rate with Zeth chain-arc burst.',
    lore: 'Fused lightning-glass braided around starlight steel—a storm frozen mid-strike.',
  },
  {
    id: 'starlight-astral-nodachi',
    name: 'Starlight Astral Nodachi',
    tier: 4,
    rarity: 'Legendary',
    category: 'weapon',
    formId: 'katana',
    primaryMetalId: 'starlight-steel',
    signatureAccent: 'world-tree-heartwood',
    sheetRef: 'P5-3',
    iconUrl: '/assets/uniques/starlight-astral-nodachi.png',
    animatedIconUrl: '/assets/uniques/starlight-astral-nodachi.webp',
    passiveTitle: 'Constellation Cut',
    passiveDesc: '+25% EPI, +20 Mana Capacity, and luminous astral slash trail.',
    lore: 'Tiny silver constellations drift across its midnight fuller whenever unsheathed.',
  },
  {
    id: 'aetherium-resonance-maul',
    name: 'Aetherium Resonance Maul',
    tier: 4,
    rarity: 'Legendary',
    category: 'weapon',
    formId: 'warhammer',
    primaryMetalId: 'aetherium-shard',
    secondaryMetalId: 'adamantite',
    signatureAccent: 'dual-polarity-core',
    sheetRef: 'P5-4',
    iconUrl: '/assets/uniques/aetherium-resonance-maul.png',
    animatedIconUrl: '/assets/uniques/aetherium-resonance-maul.webp',
    passiveTitle: 'Harmonic Shatter',
    passiveDesc: '+30% Barrier Break and reduces Weight via Aetherium rings.',
    lore: 'Hovering cyan crystal halos hum before impact, turning barriers to dust.',
  },
  {
    id: 'leviathan-abyss-cuirass',
    name: 'Leviathan Abyss-Cuirass',
    tier: 4,
    rarity: 'Legendary',
    category: 'armor',
    formId: 'heavy-plate',
    primaryMetalId: 'thalassite',
    signatureAccent: 'abyssal-leviathan-scale',
    sheetRef: 'P5-5',
    iconUrl: '/assets/uniques/leviathan-abyss-cuirass.png',
    animatedIconUrl: '/assets/uniques/leviathan-abyss-cuirass.webp',
    passiveTitle: 'Trench Sovereign',
    passiveDesc: '+35% Base Defense & absorbs elemental water/frost surges.',
    lore: 'Overlapping iridescent leviathan scales riveted with deep-sea thalassite ribs.',
  },
  {
    id: 'glass-spire-prism-buckler',
    name: 'Glass-Spire Prism Buckler',
    tier: 4,
    rarity: 'Legendary',
    category: 'shield',
    formId: 'parry-buckler',
    primaryMetalId: 'starlight-steel',
    secondaryMetalId: 'aetherium-shard',
    sheetRef: 'P5-6',
    iconUrl: '/assets/uniques/glass-spire-prism-buckler.png',
    animatedIconUrl: '/assets/uniques/glass-spire-prism-buckler.webp',
    passiveTitle: 'Refracted Ward',
    passiveDesc: 'Reflects arcane beams and grants +25% Spell Parry.',
    lore: 'Cut from a fallen Glass Spire facet and bound in gleaming astral steel.',
  },
  {
    id: 'storm-glass-rune-engraver',
    name: 'Storm-Glass Rune Engraver',
    tier: 4,
    rarity: 'Legendary',
    category: 'tool',
    formId: 'mining-drill',
    primaryMetalId: 'fulgurite-gold',
    signatureAccent: 'astral-crystal',
    sheetRef: 'P5-7',
    iconUrl: '/assets/uniques/storm-glass-rune-engraver.png',
    animatedIconUrl: '/assets/uniques/storm-glass-rune-engraver.webp',
    passiveTitle: 'EX-Rank Scribe',
    passiveDesc: '+15% Rune Etch Precision and unlocks delicate S/EX circuits.',
    lore: 'An astral-tipped golden stylus favored by Lyraen’s inner circle at the Spire.',
  },
  {
    id: 'star-warden-astral-band',
    name: 'Star-Warden Astral Band',
    tier: 4,
    rarity: 'Legendary',
    category: 'ring',
    formId: 'signet-ring',
    primaryMetalId: 'starlight-steel',
    signatureAccent: 'saints-mage-hair',
    sheetRef: 'P5-8',
    iconUrl: '/assets/uniques/star-warden-astral-band.png',
    animatedIconUrl: '/assets/uniques/star-warden-astral-band.webp',
    passiveTitle: 'Celestial Conduit',
    passiveDesc: '+20 Metal Mana Capacity and calms Core Backpressure.',
    lore: 'Braided with sacred golden filaments that sing softly beneath starlight.',
  },

  // =========================================================================
  // TIER 5 — APEX / SINGULARITY LAYER (4 ITEMS: P5-9..12)
  // =========================================================================
  {
    id: 'solarite-dawnbreaker',
    name: 'Solarite Dawnbreaker',
    tier: 5,
    rarity: 'Mythos',
    category: 'weapon',
    formId: 'greatsword',
    primaryMetalId: 'solarite',
    secondaryMetalId: 'orichalcum',
    signatureAccent: 'dragon-stone',
    sheetRef: 'P5-9',
    iconUrl: '/assets/uniques/solarite-dawnbreaker.png',
    animatedIconUrl: '/assets/uniques/solarite-dawnbreaker.webp',
    passiveTitle: 'Living Corona',
    passiveDesc: '+50 Solar Fire Power and melts all T1–T4 mundane defenses.',
    lore: 'Forged at the very edge of burn collapse—a captive sunrise bound in gold.',
  },
  {
    id: 'chronosteel-time-scythe',
    name: 'Chronosteel Time-Scythe',
    tier: 5,
    rarity: 'Godly',
    category: 'weapon',
    formId: 'switch-glaive',
    primaryMetalId: 'chronosteel',
    signatureAccent: 'dual-polarity-core',
    sheetRef: 'P5-10',
    iconUrl: '/assets/uniques/chronosteel-time-scythe.png',
    animatedIconUrl: '/assets/uniques/chronosteel-time-scythe.webp',
    passiveTitle: 'Borrowed Instant',
    passiveDesc: 'Every strike echoes a half-second later with full Kronos resonance.',
    lore: 'Its gilded hourglass pivot ticks backward whenever the scythe cleaves air.',
  },
  {
    id: 'voidsteel-eclipse-mantle',
    name: 'Voidsteel Eclipse Mantle',
    tier: 5,
    rarity: 'Mythos',
    category: 'armor',
    formId: 'heavy-plate',
    primaryMetalId: 'voidsteel',
    secondaryMetalId: 'nebulite',
    signatureAccent: 'void-heart',
    sheetRef: 'P5-11',
    iconUrl: '/assets/uniques/voidsteel-eclipse-mantle.png',
    animatedIconUrl: '/assets/uniques/voidsteel-eclipse-mantle.webp',
    passiveTitle: 'Event Horizon',
    passiveDesc: 'Nullifies hostile mana wards and shrouds the wearer in silence.',
    lore: 'Light bends around its pitch-black voidsteel pauldrons like starlight near an abyss.',
  },
  {
    id: 'crown-of-the-first-anvil',
    name: 'Crown of the First Anvil',
    tier: 5,
    rarity: 'Cosmic',
    category: 'gear',
    formId: 'gravity-belt',
    primaryMetalId: 'primordial-ore',
    secondaryMetalId: 'neutronium',
    signatureAccent: 'primordial-ash',
    sheetRef: 'P5-12',
    iconUrl: '/assets/uniques/crown-of-the-first-anvil.png',
    animatedIconUrl: '/assets/uniques/crown-of-the-first-anvil.webp',
    passiveTitle: 'Sovereign of Metallurgy',
    passiveDesc: 'Unifies all 5 Thermal Tiers—the mythic apex relic of Khor-Vael.',
    lore: 'Floating dark-star spikes fused by liquid primordial gold—forged only once an era.',
  },
];

export function getUniqueDisplayIconUrl(item: UniquePyramidItem): string {
  return item.animatedIconUrl ?? item.iconUrl;
}

/**
 * Maps any of the 60 Unique Pyramid Items cleanly onto the unified 5-slot RPG
 * Equipment Taxonomy: Weapons | Off-Hand | Armor | Accessories | Tools.
 */
export function getUniqueEquipSlot(item: UniquePyramidItem): EquipmentCategoryId {
  if (item.explicitEquipSlot) return item.explicitEquipSlot;
  if (item.category === 'weapon') return 'weapons';
  if (item.category === 'shield' || item.id === 'hearth-ember-lantern') return 'offhand';
  if (item.category === 'armor' || item.id === 'kinetic-caliper-gauntlet') return 'armor';
  if (item.category === 'ring' || item.id === 'crown-of-the-first-anvil') return 'accessories';
  if (item.category === 'tool') return 'tools';
  return 'accessories';
}

export function getUniqueSubTypeLabel(item: UniquePyramidItem): string {
  if (item.explicitSubType) return item.explicitSubType;
  if (item.id === 'hearth-ember-lantern') return 'Lantern';
  if (item.id === 'kinetic-caliper-gauntlet') return 'Gauntlet';
  if (item.id === 'crown-of-the-first-anvil') return 'Crown Relic';
  if (item.id.includes('helm') || item.id.includes('sallet')) return 'Helm';
  if (item.id.includes('mask')) return 'Mask';
  if (item.id.includes('gauntlet') || item.id.includes('vambrace')) return 'Gauntlets';
  if (item.id.includes('greaves')) return 'Greaves';
  if (item.id.includes('mantle')) return 'Mantle';
  if (item.id.includes('tongs')) return 'Tongs';
  if (item.id.includes('engraver')) return 'Rune Engraver';
  if (item.id.includes('pick')) return 'Pickaxe';
  if (item.category === 'shield') return 'Shield';
  if (item.category === 'ring') return 'Signet Ring';
  if (item.category === 'armor') return 'Body Armor';
  return item.formId
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Checks whether a forged item matches one of the 60 Signature Pyramid Uniques.
 */
export function findMatchingPyramidUnique(
  formId: string,
  primaryMetalId: string,
  secondaryMetalId: string | null
): UniquePyramidItem | null {
  // Prefer exact alloy match first
  if (secondaryMetalId) {
    const exactAlloy = UNIQUE_PYRAMID_ITEMS.find(
      (u) =>
        u.formId === formId &&
        ((u.primaryMetalId === primaryMetalId && u.secondaryMetalId === secondaryMetalId) ||
          (u.primaryMetalId === secondaryMetalId && u.secondaryMetalId === primaryMetalId))
    );
    if (exactAlloy) return exactAlloy;
  }
  return (
    UNIQUE_PYRAMID_ITEMS.find(
      (u) => u.formId === formId && u.primaryMetalId === primaryMetalId && !u.secondaryMetalId
    ) ?? null
  );
}

/**
 * Resolves the best display artwork (Signature Unique animated WebP / PNG if matched,
 * otherwise standard form PNG or shattered slag PNG).
 */
export function resolveForgedItemArtwork(params: {
  formId: string;
  primaryMetalId: string;
  secondaryMetalId?: string | null;
  isSlag?: boolean;
}): { iconUrl: string; matchedUnique: UniquePyramidItem | null; isAnimated: boolean } {
  if (params.isSlag) {
    return {
      iconUrl: '/assets/forms/shattered-slag.png',
      matchedUnique: null,
      isAnimated: false,
    };
  }
  const matched = findMatchingPyramidUnique(
    params.formId,
    params.primaryMetalId,
    params.secondaryMetalId ?? null
  );
  if (matched) {
    return {
      iconUrl: getUniqueDisplayIconUrl(matched),
      matchedUnique: matched,
      isAnimated: Boolean(matched.animatedIconUrl),
    };
  }
  return {
    iconUrl: `/assets/forms/${params.formId}.png`,
    matchedUnique: null,
    isAnimated: false,
  };
}
