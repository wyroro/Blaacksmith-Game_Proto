import type { ItemFormPreset } from '../data/itemForms';
import type { CoreEntry, MetalEntry, RarityTier } from '../types/forge';

export interface NameGeneratorParams {
  form: ItemFormPreset;
  primaryMetal: MetalEntry;
  secondaryMetal?: MetalEntry | null;
  core?: CoreEntry | null;
  isAnomaly: boolean;
  isKintsugi: boolean;
  isSlag?: boolean;
  rarityTier: RarityTier;
  isUnique1of1?: boolean;
  previousName?: string;
}

const AFFINITY_PREFIXES: Record<string, string[]> = {
  Fire: ['Searing', 'Cinder-Forged', 'Ember-Tempered', 'Sun-Kindled'],
  Magma: ['Molten', 'Caldera-Born', 'Volcanic', 'Searing'],
  Solar: ['Radiant', 'Corona-Forged', 'Helios', 'Dawn-Struck'],
  Frost: ['Cryo-Forged', 'Permafrost', 'Glacier-Tempered', 'Hoarfrost'],
  Water: ['Tide-Forged', 'Abyssal', 'Crushing-Tide', 'Trench-Tempered'],
  Pressure: ['Hydrostatic', 'Deep-Crushing', 'Abyss-Pressed'],
  Storm: ['Tempest-Forged', 'Cyclone', 'Liquid-Storm', 'Gale-Severing'],
  Fluid: ['Mercurial', 'Flowing', 'Wave-Cut'],
  Lightning: ['Storm-Arc', 'Fulgurite', 'Thunder-Bound', 'Volt-Etched'],
  Aether: ['Ley-Infused', 'Aetheric', 'Resonant', 'Astral-Woven'],
  Air: ['Zephyr', 'Wind-Singer', 'Feather-Honed', 'Sky-Tempered'],
  Light: ['Sanctified', 'Gilded', 'Silver-Pure', 'Luminous'],
  Lunar: ['Moonlit', 'Crescent', 'Mirror-Forged', 'Nocturnal'],
  Starlight: ['Star-Forged', 'Constellation', 'Astral', 'Celestial'],
  Shadow: ['Umbral', 'Dusk-Forged', 'Grudge-Bound', 'Night-Drinker'],
  Blood: ['Sanguine', 'Crimson-Quenched', 'Blood-Oath', 'Vein-Fed'],
  Soul: ['Soul-Linked', 'Ego-Awakened', 'Ancestral'],
  Void: ['Void-Touched', 'Null-Forged', 'Silent', 'Lightless'],
  Entropy: ['Ruin-Marked', 'Entropy-Born', 'Decay-Tempered'],
  Calamity: ['Cataclysmic', 'Omen-Forged', 'Doom-Struck', 'Ruin-Bound'],
  Gravity: ['Star-Dense', 'Gravity-Bound', 'Singularity', 'World-Heavy'],
  Space: ['Phase-Shifted', 'Rift-Forged', 'Dimensional', 'Horizon'],
  Nebula: ['Nebula-Woven', 'Starcloud', 'Polychromatic', 'Cosmic-Mist'],
  Time: ['Chrono-Tempered', 'Timeless', 'Epoch-Forged', 'Delayed-Echo'],
  Creation: ['Primordial', 'First-Light', 'Genesis', 'Law-Forged'],
  Metal: ['Tempered', 'Anvil-Honed', 'Master-Folded', 'Ironbound'],
  Earth: ['Mantle-Pressed', 'Bastion', 'Unbreakable', 'Lithic'],
};

const KINTSUGI_PREFIXES = [
  'Gold-Mended',
  'Kintsugi',
  'Gilded-Scar',
  'Seam-Bound',
  'Fracture-Crowned',
];

const EPIC_SUFFIXES_BY_AFFINITY: Record<string, string[]> = {
  Void: ['of the Quiet End', 'of the Abyss', 'of Unspoken Silence'],
  Water: ['of the Abyssal Trench', 'of the Crushing Tide', 'of the Shroud'],
  Storm: ['of the Uncharted Shroud', 'of the Endless Tempest', 'of the Glass Spire'],
  Lightning: ['of the Glass Spire', 'of the Storm-Caller', 'of Skyfire'],
  Solar: ['of First Dawn', 'of the Solar Corona', 'of the Undying Sun'],
  Lunar: ['of the Mirror Sea', 'of the Pale Eclipse', 'of Crescent Illusions'],
  Frost: ['of Frozen Time', 'of the Pale Wastes', 'of Winter\'s Silence'],
  Fire: ['of the Obsidian Caldera', 'of Sleeping Dragons', 'of Eternal Embers'],
  Magma: ['of the Inverted Caldera', 'of Molten Wrath', 'of the Red Maw'],
  Blood: ['of the Crimson Altar', 'of the Hungering Vein', 'of the Blood-Oath'],
  Calamity: ['of the Cataclysm Crater', 'of Broken Worlds', 'of the Final Omen'],
  Gravity: ['of the Collapsed Star', 'of Immovable Mass', 'of Atlas'],
  Time: ['of Borrowed Eras', 'of the Chrono-Rift', 'of Delayed Fate'],
  Creation: ['of Valkor\'s Spark', 'of the Akashic Anvil', 'of First Creation'],
  Starlight: ['of the Fallen Star', 'of the Forge Constellation', 'of Midnight Skies'],
  Aether: ['of the Leyline Conclave', 'of Harmonic Resonance', 'of the Rift'],
  Default: ['of Khor-Vael', 'of the Ironbound', 'of the Eternal Quench', 'of the Grandmaster'],
};

const APEX_EPITHETS = [
  '— The Quiet End',
  '— The World-Sinker',
  '— Heir of Valkor\'s Spark',
  '— Sovereign of the Akashic Anvil',
  '— Breaker of Polarities',
  '— Crown of First Fire',
  '— Witness of the Fractured Sky',
  '— Law Unbroken',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getAnomalyPrefix(m1: MetalEntry, m2?: MetalEntry | null): string {
  const pair = `${m1.primaryAffinity} ${m2?.primaryAffinity ?? ''}`.toLowerCase();
  if ((pair.includes('solar') && pair.includes('lunar')) || (pair.includes('light') && pair.includes('shadow'))) {
    return pick(['Eclipse', 'Twilight-Paradox', 'Dawn-Dusk', 'Solar-Lunar']);
  }
  if ((pair.includes('magma') || pair.includes('fire')) && (pair.includes('frost') || pair.includes('water'))) {
    return pick(['Frostburn', 'Thermal-Shock', 'Cryo-Magma', 'Steam-Glass']);
  }
  if (pair.includes('creation') && (pair.includes('void') || pair.includes('calamity') || pair.includes('entropy'))) {
    return pick(['Genesis-Null', 'Origin-Ruin', 'Paradox-Born', 'First-End']);
  }
  if (pair.includes('time') && pair.includes('void')) {
    return pick(['Timeless-Null', 'Silent-Epoch', 'Unspoken-Chrono']);
  }
  if (pair.includes('gravity') && (pair.includes('aether') || pair.includes('air'))) {
    return pick(['Zero-G', 'Weightless-Star', 'Horizon-Shift']);
  }
  return pick(['Paradox', 'Anomaly', 'Fractured', 'Rift-Twisted', 'Dissonant']);
}

const HIGH_RARITIES: RarityTier[] = ['Epic', 'Legendary', 'Mythos', 'Godly', 'Cosmic'];
const APEX_RARITIES: RarityTier[] = ['Mythos', 'Godly', 'Cosmic'];

export function generateItemName(params: NameGeneratorParams): string {
  const {
    form,
    primaryMetal,
    secondaryMetal,
    core,
    isAnomaly,
    isKintsugi,
    isSlag,
    rarityTier,
    isUnique1of1,
    previousName,
  } = params;

  if (isSlag) {
    const slagAdjs = ['Shattered', 'Ruined', 'Collapsed', 'Burned', 'Fractured'];
    return `${pick(slagAdjs)} ${primaryMetal.name}${secondaryMetal ? `-${secondaryMetal.name}` : ''} Slag`;
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    const baseNoun = pick(form.synonyms);
    let prefix: string;

    if (isKintsugi) {
      prefix = pick(KINTSUGI_PREFIXES);
    } else if (isAnomaly) {
      prefix = getAnomalyPrefix(primaryMetal, secondaryMetal);
    } else {
      const affPool = AFFINITY_PREFIXES[primaryMetal.primaryAffinity] ?? AFFINITY_PREFIXES.Metal;
      prefix = pick(affPool);
    }

    // Metal tag (keep concise & punchy)
    const metalShort = primaryMetal.name.split(' ')[0];
    const secondShort = secondaryMetal ? secondaryMetal.name.split(' ')[0] : null;
    const includeMetal = Math.random() > 0.25;

    let coreNamePart = '';
    if (includeMetal) {
      if (secondShort && secondShort !== metalShort && Math.random() > 0.5) {
        coreNamePart = `${metalShort}-${secondShort} `;
      } else {
        coreNamePart = `${metalShort} `;
      }
    } else if (core && Math.random() > 0.4) {
      coreNamePart = `${core.name.split(' ')[0]}-Bound `;
    }

    let fullName = `${prefix} ${coreNamePart}${baseNoun}`.replace(/\s+/g, ' ').trim();

    // Add epic suffix or apex epithet for Epic+ / 1-of-1
    if (isUnique1of1 || (APEX_RARITIES.includes(rarityTier) && Math.random() > 0.35)) {
      if (Math.random() > 0.45) {
        fullName = `${fullName} ${pick(APEX_EPITHETS)}`;
      } else {
        const suffixPool =
          EPIC_SUFFIXES_BY_AFFINITY[primaryMetal.primaryAffinity] ??
          EPIC_SUFFIXES_BY_AFFINITY.Default;
        fullName = `${fullName} ${pick(suffixPool)}`;
      }
    } else if (HIGH_RARITIES.includes(rarityTier)) {
      const suffixPool =
        EPIC_SUFFIXES_BY_AFFINITY[primaryMetal.primaryAffinity] ??
        EPIC_SUFFIXES_BY_AFFINITY[secondaryMetal?.primaryAffinity ?? ''] ??
        EPIC_SUFFIXES_BY_AFFINITY.Default;
      fullName = `${fullName} ${pick(suffixPool)}`;
    }

    if (!previousName || fullName !== previousName) {
      return fullName;
    }
  }

  return `${primaryMetal.name} ${pick(form.synonyms)}`;
}
