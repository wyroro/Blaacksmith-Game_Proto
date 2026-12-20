import { UI_KIT_CONSTELLATION_ICONS, UI_KIT_SKILLS } from '../data/uiKitManifest';
import type { SkillNode } from '../types/constellation';

const KEYSTONE_AND_START_MAP: Record<string, string> = {
  start_center: UI_KIT_CONSTELLATION_ICONS[0],
  start_southeast: UI_KIT_CONSTELLATION_ICONS[1],
  start_north: UI_KIT_CONSTELLATION_ICONS[2],
  start_northwest: UI_KIT_CONSTELLATION_ICONS[3],
  start_southwest: UI_KIT_CONSTELLATION_ICONS[4],
  start_northeast: UI_KIT_CONSTELLATION_ICONS[5],
  ks_kintsugi: UI_KIT_SKILLS.kintsugiDoctrine,
  kintsugi_doctrine: UI_KIT_SKILLS.kintsugiDoctrine,
  ks_clockwork: UI_KIT_SKILLS.clockworkHeresy,
  clockwork_heresy: UI_KIT_SKILLS.clockworkHeresy,
  ks_purity: UI_KIT_SKILLS.absolutePurity,
  absolute_purity: UI_KIT_SKILLS.absolutePurity,
  ks_calamity: UI_KIT_SKILLS.calamityVessel,
  calamity_vessel: UI_KIT_SKILLS.calamityVessel,
  ks_blood_quench: UI_KIT_CONSTELLATION_ICONS[6],
  blood_quench_pact: UI_KIT_CONSTELLATION_ICONS[6],
  ks_weight_world: UI_KIT_CONSTELLATION_ICONS[14],
  weight_of_the_world: UI_KIT_CONSTELLATION_ICONS[14],
  ks_resonance_cascade: UI_KIT_CONSTELLATION_ICONS[10],
  resonance_cascade: UI_KIT_CONSTELLATION_ICONS[10],
  ks_borrowed_era: UI_KIT_CONSTELLATION_ICONS[11],
  borrowed_era: UI_KIT_CONSTELLATION_ICONS[11],
};

const RELIC_CORE_MAP: Record<string, string> = {
  'dragon-stone': '/assets/cores/dragon-stone.png',
  'aetherium-shard': '/assets/metals/aetherium-shard.png',
  'resonance-signet': '/assets/forms/signet-ring.png',
  'void-heart': '/assets/cores/void-heart.png',
  'adamant-prism': '/assets/cores/astral-crystal.png',
};

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getRelicCoreIconUrl(coreId: string): string {
  return RELIC_CORE_MAP[coreId] ?? UI_KIT_CONSTELLATION_ICONS[15];
}

/**
 * Resolves EVERY SkillNode in the 308+ node Constellation to an existing UI-Kit PNG URL
 * (zero 404 requests!).
 */
export function getSkillIconUrl(node: SkillNode, socketedRelicId?: string): string {
  if (node.type === 'relic') {
    return socketedRelicId
      ? getRelicCoreIconUrl(socketedRelicId)
      : UI_KIT_CONSTELLATION_ICONS[22];
  }

  if (KEYSTONE_AND_START_MAP[node.id]) {
    return KEYSTONE_AND_START_MAP[node.id];
  }

  const sectorOffset: Record<SkillNode['sector'], number> = {
    center: 0,
    north: 0,
    northeast: 5,
    southeast: 10,
    southwest: 15,
    northwest: 19,
  };
  const offset = sectorOffset[node.sector] ?? 0;
  const idx = (offset + (hashString(node.id) % 5)) % UI_KIT_CONSTELLATION_ICONS.length;
  return UI_KIT_CONSTELLATION_ICONS[idx];
}

// ============================================================================
// 60 FPS Canvas Image Preloader & Cache
// ============================================================================
const imageCache = new Map<string, HTMLImageElement>();
let preloaded = false;

function warmUrl(url: string): void {
  if (imageCache.has(url)) return;
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  imageCache.set(url, img);
}

export function preloadAllSkillIcons(): void {
  if (preloaded || typeof window === 'undefined') return;
  preloaded = true;

  for (const url of Object.values(UI_KIT_SKILLS)) {
    warmUrl(url);
  }
  for (const url of UI_KIT_CONSTELLATION_ICONS) {
    warmUrl(url);
  }
}

export function getCachedSkillImage(url: string): HTMLImageElement | null {
  let img = imageCache.get(url);
  if (!img && typeof window !== 'undefined') {
    img = new Image();
    img.decoding = 'async';
    img.src = url;
    imageCache.set(url, img);
  }
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}
