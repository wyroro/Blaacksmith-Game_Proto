/**
 * Typed Single-Source-of-Truth Asset Manifest
 * Mirrors public/assets/ui-kit/ui-assets-manifest.json
 */
export const UI_KIT_BASE = '/assets/ui-kit';

export const UI_KIT_SCENES = {
  home: `${UI_KIT_BASE}/01_scenes/scene-home-hearth.jpg`,
  forging: `${UI_KIT_BASE}/01_scenes/scene-forging-outdoor.jpg`,
  smelting: `${UI_KIT_BASE}/01_scenes/scene-forging-outdoor.jpg`,
  mining: `${UI_KIT_BASE}/01_scenes/scene-mining-cave.jpg`,
  shop: `${UI_KIT_BASE}/01_scenes/scene-weapon-shop.jpg`,
} as const;

export const UI_KIT_CHARACTERS = {
  home: `${UI_KIT_BASE}/02_characters/char-home.png`,
  mining: `${UI_KIT_BASE}/02_characters/char-mining.png`,
  forging: `${UI_KIT_BASE}/02_characters/char-forge.png`,
  smelting: `${UI_KIT_BASE}/02_characters/char-forge.png`,
  shop: `${UI_KIT_BASE}/02_characters/char-shop.png`,
} as const;

export const UI_KIT_SVG = {
  dividerGoldDiamond: `${UI_KIT_BASE}/03_ui_primitives_svg/panels/divider-gold-diamond.svg`,
  headerRibbonTop: `${UI_KIT_BASE}/03_ui_primitives_svg/panels/header-ribbon-top.svg`,
  dialAmber: `${UI_KIT_BASE}/03_ui_primitives_svg/controls/dial-button-amber.svg`,
  dialTeal: `${UI_KIT_BASE}/03_ui_primitives_svg/controls/dial-button-teal.svg`,
  timingGaugeBar: `${UI_KIT_BASE}/03_ui_primitives_svg/controls/timing-gauge-bar.svg`,
  tierGem: {
    1: `${UI_KIT_BASE}/03_ui_primitives_svg/badges/gem-t1-emerald.svg`,
    2: `${UI_KIT_BASE}/03_ui_primitives_svg/badges/gem-t2-sapphire.svg`,
    3: `${UI_KIT_BASE}/03_ui_primitives_svg/badges/gem-t3-amethyst.svg`,
    4: `${UI_KIT_BASE}/03_ui_primitives_svg/badges/gem-t4-crimson.svg`,
    5: `${UI_KIT_BASE}/03_ui_primitives_svg/badges/gem-t5-cosmic.svg`,
  } as Record<1 | 2 | 3 | 4 | 5, string>,
} as const;

export const UI_KIT_SKILLS = {
  pumpBellows: `${UI_KIT_BASE}/04_icons_skills/action_01_pump_bellows.png`,
  heavyStrike: `${UI_KIT_BASE}/04_icons_skills/action_02_heavy_strike.png`,
  precisionTap: `${UI_KIT_BASE}/04_icons_skills/action_03_precision_tap.png`,
  foldFlux: `${UI_KIT_BASE}/04_icons_skills/action_04_fold_flux.png`,
  kintsugiDoctrine: `${UI_KIT_BASE}/04_icons_skills/keystone_01_kintsugi_doctrine.png`,
  clockworkHeresy: `${UI_KIT_BASE}/04_icons_skills/keystone_02_clockwork_heresy.png`,
  absolutePurity: `${UI_KIT_BASE}/04_icons_skills/keystone_03_absolute_purity.png`,
  calamityVessel: `${UI_KIT_BASE}/04_icons_skills/keystone_04_calamity_vessel.png`,
} as const;

export const UI_KIT_CONSTELLATION_ICONS: string[] = [
  `${UI_KIT_BASE}/05_icons_constellation/constellation_01_r1c1.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_02_r1c2.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_03_r1c3.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_04_r1c4.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_05_r1c5.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_06_r1c6.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_07_r2c1.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_08_r2c2.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_09_r2c3.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_10_r2c4.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_11_r2c5.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_12_r2c6.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_13_r3c1.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_14_r3c2.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_15_r3c3.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_16_r3c4.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_17_r3c5.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_18_r3c6.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_19_r4c1.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_20_r4c2.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_21_r4c3.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_22_r4c4.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_23_r4c5.png`,
  `${UI_KIT_BASE}/05_icons_constellation/constellation_24_r4c6.png`,
];
