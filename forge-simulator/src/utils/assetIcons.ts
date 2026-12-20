import type { RaceId } from '../types/forge';

export function getMetalIconUrl(metalId: string): string {
  return `/assets/metals/${metalId}.png`;
}

export function getFormIconUrl(formId: string, isSlag = false): string {
  if (isSlag) return '/assets/forms/shattered-slag.png';
  return `/assets/forms/${formId}.png`;
}

export function getFluxIconUrl(catalystId: string): string {
  return `/assets/flux/${catalystId}.png`;
}

export function getOrganicIconUrl(organicId: string): string {
  return `/assets/organics/${organicId}.png`;
}

export function getCoreIconUrl(coreId: string): string {
  return `/assets/cores/${coreId}.png`;
}

export function getRuneIconUrl(runeId: string): string {
  // Windows reserves bare "nul.*" filenames in git checkouts.
  const fileName = runeId === 'nul' ? 'rune-nul' : runeId;
  return `/assets/runes/${fileName}.png`;
}

export function getAffinityStoneIconUrl(stoneId: string): string {
  return `/assets/stones/${stoneId}.png`;
}

export function getQuenchIconUrl(quenchId: string): string {
  switch (quenchId) {
    case 'water':
      return '/assets/quench/water.png';
    case 'pine-oil':
      return '/assets/flux/pine-resin-oil.png';
    case 'cryo-brine':
      return '/assets/flux/cryo-brine-solution.png';
    case 'liquid-mana':
      return '/assets/quench/liquid-mana.png';
    case 'blood-quench':
      return '/assets/flux/wyvern-blood-quench.png';
    default:
      return '/assets/quench/water.png';
  }
}

export function getCraftComponentIconUrl(componentId: string): string {
  switch (componentId) {
    case 'ironwood':
      return '/assets/organics/ironwood.png';
    case 'boar_leather':
      return '/assets/organics/dire-boar-leather.png';
    case 'pine_oil':
      return '/assets/flux/pine-resin-oil.png';
    case 'ember_bark':
      return '/assets/organics/ember-bark.png';
    case 'wyvern_sinew':
      return '/assets/organics/wyvern-sinew.png';
    case 'dragonbone':
      return '/assets/organics/ancient-dragonbone.png';
    default:
      return '/assets/organics/ironwood.png';
  }
}

export const SUPPLY_ICONS = {
  scrap: '/assets/stones/scrap.png',
  coal: '/assets/stones/coal-coke.png',
  recipeScroll: '/assets/stones/recipe-scroll.png',
  manaStone: '/assets/stones/mana-stone.png',
} as const;

export const EXPEDITION_MAP_URL = '/assets/zones/khor-vael-expedition-map.jpg';
export const COMPASS_ICON_URL = '/assets/zones/icon-compass.png';

export function getMiningZoneIconUrl(zoneId: string): string {
  return `/assets/zones/icon-${zoneId}.png`;
}

export function getMiningZoneBgUrl(zoneId: string): string {
  return `/assets/zones/bg-${zoneId}.jpg`;
}

export type ActorPoseScene = 'home' | 'mining' | 'smelting' | 'forging' | 'shop';

export function getBlacksmithPoseUrl(race: RaceId, scene: ActorPoseScene): string {
  const poseFile =
    scene === 'home'
      ? 'char-home.png'
      : scene === 'mining'
      ? 'char-mining.png'
      : scene === 'shop'
      ? 'char-shop.png'
      : 'char-forge.png';

  if (race === 'human') {
    return `/assets/ui-kit/02_characters/${poseFile}`;
  }
  return `/assets/chars/${race}/${poseFile}`;
}

export function getRacePortraitUrl(race: RaceId): string {
  return getBlacksmithPoseUrl(race, 'forging');
}

export function getNpcPortraitUrl(npcId: string): string {
  return `/assets/npcs/${npcId}.png`;
}

export const CARAVAN_MASTER_PORTRAIT_URL = '/assets/npcs/caravan-master.png';

export const WORKSHOP_RELIC_ICONS = {
  kintsugiSeal: '/assets/wiki-weapons/kintsugi-masterwork-seal.png',
  masterAnvil: '/assets/wiki-gear/obsidian-master-anvil.png',
  guildCrest: '/assets/wiki-gear/guild-charter-crest.png',
} as const;

export function getWikiWeaponIconUrl(id: string): string {
  return `/assets/wiki-weapons/${id}.png`;
}

export function getWikiGearIconUrl(id: string): string {
  return `/assets/wiki-gear/${id}.png`;
}
