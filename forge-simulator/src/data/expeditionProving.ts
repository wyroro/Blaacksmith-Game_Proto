import type { AffinityStoneId, ArmoryItem, DeliverableQuest, ItemGrade } from './economyData';
import { getEffectiveTemperedEPI } from './phase3Data';
import { UI_KIT_CONSTELLATION_ICONS, UI_KIT_SKILLS } from './uiKitManifest';

export type ExpeditionOutcomeKind = 'HEROIC_TRIUMPH' | 'TACTICAL_VICTORY' | 'HARD_RETREAT';

export interface ProvingExpeditionDef {
  id: string;
  order: number;
  title: string;
  region: string;
  faction: string;
  minLevel: number;
  tierBadge: string;
  staminaCost: number;
  recommendedEPI: number;
  problemTag: string;
  counterHint: string;
  brief: string;
  iconUrl: string;
  rewardCoins: number;
  rewardSmithXp: number;
  rewardBattleXp: number;
  rewardRenown: number;
  rewardManaStones?: number;
  rewardOres: Array<{ metalId: string; amount: number; label: string }>;
  rewardStone?: { stoneId: AffinityStoneId; label: string };
}

export interface EngineeringFactorCheck {
  label: string;
  delta: number;
  passed: boolean;
}

export interface ExpeditionEvaluationResult {
  expeditionId: string;
  tacticalScore: number; // 0..100 deterministic
  outcome: ExpeditionOutcomeKind;
  effectiveEPI: number;
  factors: EngineeringFactorCheck[];
  chronicleLines: string[];
}

export interface ExpeditionLogEntry {
  id: string;
  timestamp: string;
  day: number;
  expeditionId: string;
  expeditionTitle: string;
  weaponId: string;
  weaponName: string;
  outcome: ExpeditionOutcomeKind;
  tacticalScore: number;
  lines: string[];
  rewardsSummary: string;
}

const GRADE_BONUS: Record<ItemGrade, number> = {
  SLAG: -50,
  C: 0,
  B: 6,
  A: 12,
  S: 18,
};

const BLUNT_AND_CLEAVE_FORMS = new Set([
  'hatchet',
  'warhammer',
  'iron-pickaxe',
  'steel-pickaxe',
  'mining-drill',
  'forging-hammer',
  'piston-piledriver',
  'greatsword',
]);

const ARMOR_AND_SHIELD_FORMS = new Set([
  'heavy-plate',
  'light-hauberk',
  'tower-shield',
  'kite-shield',
  'parry-buckler',
]);

export const PROVING_EXPEDITIONS: ProvingExpeditionDef[] = [
  {
    id: 'basalt-turtle-nest',
    order: 1,
    title: 'Sarang Basalt-Turtle',
    region: 'Obsidian Foothills',
    faction: 'The Crater Scavengers',
    minLevel: 1,
    tierBadge: 'T1',
    staminaCost: 14,
    recommendedEPI: 36,
    problemTag: 'ARMOR CRACK · BLUNT / TIP-HEAVY',
    counterHint: 'Pakai Hatchet/Warhammer/Pickaxe/Greatsword, titik berat Tip-Heavy (≥65%), atau Hamon Fortress/Razor.',
    brief:
      'Kawanan kura-kura basal memiliki tempurung batu padat yang memantulkan sabetan belati ringan. Uji daya dobrak fisik & momentum titik berat senjatamu!',
    iconUrl: UI_KIT_CONSTELLATION_ICONS[1],
    rewardCoins: 95,
    rewardSmithXp: 45,
    rewardBattleXp: 25,
    rewardRenown: 6,
    rewardOres: [
      { metalId: 'iron', amount: 5, label: '+5 Iron Ore' },
      { metalId: 'titanium', amount: 2, label: '+2 Titanium Ore' },
    ],
  },
  {
    id: 'leyline-wraith-tunnel',
    order: 2,
    title: 'Terowongan Leyline Wraith',
    region: 'The Leyline Hollows',
    faction: 'The Leyline Conclave',
    minLevel: 1,
    tierBadge: 'T1–T2',
    staminaCost: 15,
    recommendedEPI: 56,
    problemTag: 'ETHEREAL · RUNE / ELEMENTAL',
    counterHint: 'Ukir Rune/Runeword di Step 5, pasang Core, pakai logam Silver/Mythril, atau infus Batu Afinitas Elemen.',
    brief:
      'Roh kabut Leyline menembus baja polos tanpa luka berarti. Senjata wajib memiliki aliran elemen, ukiran Rune konduktif, atau kemurnian Silver/Mythril!',
    iconUrl: UI_KIT_CONSTELLATION_ICONS[2],
    rewardCoins: 140,
    rewardSmithXp: 65,
    rewardBattleXp: 35,
    rewardRenown: 9,
    rewardManaStones: 2,
    rewardOres: [
      { metalId: 'silver', amount: 3, label: '+3 Silver Ore' },
      { metalId: 'mythril', amount: 2, label: '+2 Mythril Ore' },
    ],
  },
  {
    id: 'obsidian-caldera-drake',
    order: 3,
    title: 'Kaldera Naga Purba',
    region: 'The Screaming Peaks',
    faction: 'The Sovereign Courts',
    minLevel: 10,
    tierBadge: 'T2–T3',
    staminaCost: 17,
    recommendedEPI: 105,
    problemTag: 'EXTREME HEAT · HILT INSULATION / CRYO',
    counterHint: 'Pasang Gagang Organik tahan panas (Ember-Bark/Ironwood/Dragonbone) di Meja Ergonomi atau pakai Affinity Cryo!',
    brief:
      'Suhu kawah membuat gagang logam telanjang membara dan membakar telapak tangan pemakainya. Uji isolasi ergonomi gagang organik atau pendinginan Cryo!',
    iconUrl: UI_KIT_SKILLS.calamityVessel,
    rewardCoins: 225,
    rewardSmithXp: 95,
    rewardBattleXp: 50,
    rewardRenown: 14,
    rewardStone: { stoneId: 'fire_stone', label: '+1 Fire Stone' },
    rewardOres: [
      { metalId: 'magmaite', amount: 3, label: '+3 Magmaite Ore' },
      { metalId: 'tungsten', amount: 2, label: '+2 Tungsten Ore' },
    ],
  },
  {
    id: 'null-ward-inquisitor',
    order: 4,
    title: 'Benteng Sunyi Anti-Sihir',
    region: 'Val-Karos Null Bastion',
    faction: 'The Ironbound Guild',
    minLevel: 14,
    tierBadge: 'T2–T3',
    staminaCost: 18,
    recommendedEPI: 125,
    problemTag: 'SILENCE FIELD · 0-MANA PURE STEEL',
    counterHint: 'Gunakan senjata ZERO-MANA PURE STEEL + Differential Hamon (tanpa Rune/Core elemen) ATAU Rune Nul / Void!',
    brief:
      'Medan Silence Inkuisitor mematikan sirkuit elemen dan memicu ledakan balik pada Core sihir! Hanya baja murni Zero-Mana ber-Hamon atau bilah Void/Nul yang berjaya.',
    iconUrl: UI_KIT_SKILLS.absolutePurity,
    rewardCoins: 310,
    rewardSmithXp: 125,
    rewardBattleXp: 65,
    rewardRenown: 18,
    rewardManaStones: 2,
    rewardOres: [
      { metalId: 'meteoric-iron', amount: 3, label: '+3 Meteoric Iron Ore' },
      { metalId: 'iridium', amount: 2, label: '+2 Iridium Ore' },
    ],
  },
  {
    id: 'abyssal-trench-leviathan',
    order: 5,
    title: 'Palung Tekanan Leviathan',
    region: 'The Abyssal Forge-Trench',
    faction: 'Atol Maritim Pelagian',
    minLevel: 24,
    tierBadge: 'T3–T4',
    staminaCost: 20,
    recommendedEPI: 195,
    problemTag: 'CRUSHING PRESSURE · HIGH DURABILITY',
    counterHint: 'Tempa dengan Hydrostatic Press / Fortress Spine (Durability ≥85), logam Thalassite/Titanium/Iridium, & bebas Stressed.',
    brief:
      'Tekanan air abisal meremukkan senjata yang memiliki retakan mikro (Stressed) atau punggung bilah rapuh. Uji ketahanan struktur & logam anti-korosi samudra!',
    iconUrl: UI_KIT_CONSTELLATION_ICONS[4],
    rewardCoins: 440,
    rewardSmithXp: 170,
    rewardBattleXp: 85,
    rewardRenown: 24,
    rewardManaStones: 3,
    rewardOres: [
      { metalId: 'thalassite', amount: 3, label: '+3 Thalassite Ore' },
      { metalId: 'fulgurite-gold', amount: 2, label: '+2 Fulgurite-Gold Ore' },
    ],
  },
  {
    id: 'fractured-horizon-rift',
    order: 6,
    title: 'Celah Retakan Dimensi',
    region: 'The Fractured Horizons',
    faction: 'The Astral Wardens',
    minLevel: 36,
    tierBadge: 'T4–T5',
    staminaCost: 22,
    recommendedEPI: 290,
    problemTag: 'APEX ANOMALY · RUNEWORD / HARMONIC CORE',
    counterHint: 'Aktifkan Runeword Circuit 2-3 Rune, Harmonic Core Calibration, Anomaly Alloy, atau Kintsugi/1-of-1 Relic.',
    brief:
      'Distorsi ruang-waktu di perbatasan langit menguji mahakarya tertinggi Khor-Vael. Buktikan sinergi Runeword Circuit, Kalibrasi Core Harmonis, atau Paduan Anomali!',
    iconUrl: UI_KIT_CONSTELLATION_ICONS[5],
    rewardCoins: 690,
    rewardSmithXp: 250,
    rewardBattleXp: 120,
    rewardRenown: 35,
    rewardManaStones: 5,
    rewardOres: [
      { metalId: 'solarite', amount: 2, label: '+2 Solarite Ore' },
      { metalId: 'voidsteel', amount: 2, label: '+2 Voidsteel Ore' },
    ],
  },
];

/**
 * Extracts normalized engineering telemetry from an ArmoryItem,
 * supporting both newly forged items (with `disciplineTelemetry`) and legacy saved items.
 */
function extractEngineeringState(item: ArmoryItem) {
  const dt = item.result.disciplineTelemetry;
  const badges = item.result.disciplineBadges ?? [];
  const runes = item.result.snapshot.runes ?? [];
  const hasCore = Boolean(item.result.snapshot.coreId);
  const hasOrganic = Boolean(item.result.snapshot.organic);

  const hamonProfile =
    dt?.hamonProfile ??
    (badges.some((b) => b.includes('Hydrostatic'))
      ? 'hydrostatic_press'
      : badges.some((b) => b.includes('Fortress'))
      ? 'fortress_spine'
      : badges.some((b) => b.includes('Razor'))
      ? 'razor_edge'
      : badges.some((b) => b.includes('Balanced'))
      ? 'balanced_hamon'
      : 'none');

  const isPureSteelZeroMana =
    dt?.isPureSteelZeroMana ??
    (!hasCore &&
      runes.length === 0 &&
      (item.affinity === 'None' || item.affinity === 'Physical') &&
      !item.affinityStoneUsed);

  const balancePointPct =
    dt?.balancePointPct ??
    (badges.some((b) => b.includes('Tip-Heavy'))
      ? 78
      : badges.some((b) => b.includes('Pommel-Heavy'))
      ? 24
      : 50);

  const hazardSolved = dt?.hazardSolved ?? hasOrganic;
  const coreCalibrationStatus = dt?.coreCalibrationStatus ?? (hasCore ? 'harmonic' : 'none');
  const runewordName = item.result.runewordName ?? null;

  return {
    hamonProfile,
    isPureSteelZeroMana,
    balancePointPct,
    hazardSolved,
    hasOrganic,
    organicName: item.result.snapshot.organic,
    hasCore,
    coreName: item.result.snapshot.core,
    coreCalibrationStatus,
    runes,
    runewordName,
    durability: item.result.stats.durability,
    hardness: item.result.stats.hardness,
    weight: item.result.stats.weight,
  };
}

/**
 * Deterministic Tactical Combat & Material Engineering Proving Evaluator.
 * Every weapon attribute (Hamon, Balance CoG, Zero-Mana Pure Steel, Runeword, Hilt Insulation, Core Valve)
 * produces reproducible tactical scores and a 4-line narrative Combat Chronicle.
 */
export function evaluateProvingExpedition(
  item: ArmoryItem,
  expedition: ProvingExpeditionDef
): ExpeditionEvaluationResult {
  const effectiveEPI = getEffectiveTemperedEPI(item);
  const eng = extractEngineeringState(item);
  const factors: EngineeringFactorCheck[] = [];

  // 1. Base Power Ratio (up to 56 pts) + Grade + Veteran Experience
  const epiRatio = effectiveEPI / Math.max(1, expedition.recommendedEPI);
  const basePowerPts = Math.max(12, Math.min(56, Math.round(epiRatio * 44)));
  factors.push({
    label: `Daya Tempa EPI (${effectiveEPI}/${expedition.recommendedEPI})`,
    delta: basePowerPts,
    passed: epiRatio >= 0.85,
  });

  const gradePts = GRADE_BONUS[item.grade] ?? 0;
  if (gradePts !== 0) {
    factors.push({
      label: `Kualitas Tempa Grade ${item.grade}`,
      delta: gradePts,
      passed: gradePts > 0,
    });
  }

  const wins = item.expeditionWins ?? 0;
  if (wins > 0) {
    const vetPts = Math.min(9, wins * 3);
    factors.push({
      label: `Veteran Medan Tempur (${wins}x Menang)`,
      delta: vetPts,
      passed: true,
    });
  }

  // Global penalty if dispatched while Stressed without Annealing
  if (item.isStressed) {
    factors.push({
      label: 'Retakan Mikro STRESSED (Belum di-Anneal!)',
      delta: -20,
      passed: false,
    });
  }

  let openingLine = `Utusan bengkel membawa [${item.result.name}] (${item.primaryMetalName} · EPI ${effectiveEPI}) menembus ${expedition.title}.`;
  let engineeringLine = '';
  let climaxLine = '';

  // 2. Scenario-Specific Engineering Checks
  switch (expedition.id) {
    case 'basalt-turtle-nest': {
      const isBluntOrHeavy = BLUNT_AND_CLEAVE_FORMS.has(item.formId);
      const isTipHeavy = eng.balancePointPct >= 65;
      const hasStrongHamon =
        eng.hamonProfile === 'fortress_spine' ||
        eng.hamonProfile === 'razor_edge' ||
        eng.hardness >= 58;

      if (isBluntOrHeavy) {
        factors.push({ label: `Form Pendobrak (${item.formName})`, delta: 24, passed: true });
      }
      if (isTipHeavy) {
        factors.push({ label: 'Ergonomi Tip-Heavy Momentum (CoG ≥65%)', delta: 18, passed: true });
      } else if (eng.balancePointPct <= 35 && !isBluntOrHeavy) {
        factors.push({ label: 'Titik Berat Pommel-Heavy Memantul di Karapas', delta: -14, passed: false });
      }
      if (hasStrongHamon) {
        factors.push({ label: 'Kekerasan Mata Bilah / Hamon Tinggi', delta: 14, passed: true });
      }

      if (isBluntOrHeavy || isTipHeavy) {
        engineeringLine = isTipHeavy
          ? `Titik berat Tip-Heavy (${eng.balancePointPct}%) melipatgandakan momentum ayunan dan meretakkan cangkang basal dalam sekali hantam!`
          : `Geometri berat ${item.formName} menyalurkan gelombang kejut tumpul yang menghancurkan perisai batu Basalt-Turtle.`;
      } else if (hasStrongHamon) {
        engineeringLine = `Walau berbilah ringan, pengerasan Hamon & Hardness (${eng.hardness}) sanggup menggigit celah sendi karapas tanpa sumbing.`;
      } else {
        engineeringLine = `Sabetan ringan ${item.formName} berulang kali tergelincir di permukaan cangkang batu karena kurang momentum Tip-Heavy atau bobot pukul.`;
      }
      break;
    }

    case 'leyline-wraith-tunnel': {
      const hasElement =
        item.affinity === 'Fire' ||
        item.affinity === 'Lightning' ||
        item.affinity === 'Cryo' ||
        item.affinity === 'Void';
      const hasRuneOrWord = Boolean(eng.runewordName) || eng.runes.length > 0;
      const isConductiveMetal = ['silver', 'mythril', 'copper', 'starlight-steel', 'lunar-silver'].includes(
        item.primaryMetalId
      );

      if (eng.runewordName) {
        factors.push({ label: `Runeword Circuit [${eng.runewordName}]`, delta: 32, passed: true });
      } else if (eng.runes.length > 0) {
        factors.push({ label: `Ukiran ${eng.runes.length} Rune Aktif`, delta: 22, passed: true });
      }
      if (hasElement) {
        factors.push({
          label: `Resonansi Elemen ${item.affinity} (+${item.affinityPower})`,
          delta: 22,
          passed: true,
        });
      }
      if (isConductiveMetal) {
        factors.push({ label: `Konduktivitas ${item.primaryMetalName}`, delta: 14, passed: true });
      }
      if (!hasElement && !hasRuneOrWord && !isConductiveMetal) {
        factors.push({ label: 'Baja Fana Tanpa Rune/Elemen vs Wraith', delta: -30, passed: false });
      }

      if (eng.runewordName) {
        engineeringLine = `Sirkuit Runeword [${eng.runewordName}] menyala biru-emas di kegelapan terowongan, membakar habis wujud eterik Leyline Wraith!`;
      } else if (hasElement || hasRuneOrWord) {
        engineeringLine = `Aliran ${item.affinity !== 'None' ? item.affinity : 'Rune'} pada bilah mengunci inti mana Wraith sehingga mereka tak bisa menembus baja.`;
      } else if (isConductiveMetal) {
        engineeringLine = `Kemurnian alami ${item.primaryMetalName} memantulkan kabut mana liar dan melukai bayangan Wraith.`;
      } else {
        engineeringLine = `Bilah fisik polos menembus tubuh kabut Wraith seperti membelah asap kosong—hampir tidak ada kerusakan eterik!`;
      }
      break;
    }

    case 'obsidian-caldera-drake': {
      const hasInsulatedHilt = eng.hasOrganic && eng.hazardSolved;
      const hasCryo =
        item.affinity === 'Cryo' ||
        Boolean(item.result.studioTelemetry?.quenchMediumName?.includes('Cryo'));
      const isSolarOrFireProof =
        eng.runewordName === 'Solar Cleave' ||
        ['magmaite', 'tungsten', 'solarite', 'adamantite'].includes(item.primaryMetalId);

      if (hasInsulatedHilt) {
        factors.push({
          label: `Isolasi Gagang Organik (${eng.organicName})`,
          delta: 26,
          passed: true,
        });
      } else if (item.thermalTier >= 3 && !eng.hazardSolved) {
        factors.push({
          label: 'Gagang Membara Tanpa Isolator Organik!',
          delta: -28,
          passed: false,
        });
      } else if (!eng.hasOrganic) {
        factors.push({
          label: 'Gagang Besi Polos Kepanasan di Kaldera',
          delta: -14,
          passed: false,
        });
      }

      if (hasCryo) {
        factors.push({ label: 'Pendinginan Affinity Cryo vs Hawa Naga', delta: 24, passed: true });
      } else if (isSolarOrFireProof) {
        factors.push({ label: 'Ketahanan Termal Logam Kaldera', delta: 14, passed: true });
      }

      if (hasInsulatedHilt && hasCryo) {
        engineeringLine = `Balutan ${eng.organicName} menjaga genggaman tetap dingin sementara aura Cryo membekukan semburan magma Kaldera Drake!`;
      } else if (hasInsulatedHilt) {
        engineeringLine = `Isolasi ${eng.organicName} hasil Meja Ergonomi meredam hawa membara kawah—petarung sanggup mengayun tanpa luka bakar sedikit pun.`;
      } else if (hasCryo) {
        engineeringLine = `Embun es Cryo pada bilah menahan gelombang panas naga, meski gagang logam mulai terasa menyengat.`;
      } else {
        engineeringLine = `Hawa kawah merambat ke gagang tanpa isolator organik—sarung tangan pemakai terbakar hingga ayunan kehilangan kendali!`;
      }
      break;
    }

    case 'null-ward-inquisitor': {
      const isPureHamon = eng.isPureSteelZeroMana && eng.hamonProfile !== 'none';
      const isVoidCounter =
        item.affinity === 'Void' ||
        eng.runes.includes('nul') ||
        eng.runewordName === 'Quiet Severance' ||
        item.primaryMetalId === 'voidsteel';
      const hasSuppressedMagic =
        !isVoidCounter &&
        (eng.runes.length > 0 ||
          eng.hasCore ||
          ['Fire', 'Cryo', 'Lightning'].includes(item.affinity));

      if (isPureHamon) {
        factors.push({
          label: '✦ ZERO-MANA PURE STEEL + HAMON IMMUNITY',
          delta: 38,
          passed: true,
        });
      } else if (eng.isPureSteelZeroMana) {
        factors.push({
          label: 'Zero-Mana Pure Steel (Kebal Silence)',
          delta: 22,
          passed: true,
        });
      }

      if (isVoidCounter) {
        factors.push({
          label: 'Resonansi Hampa / Rune Nul Pemutus Ward',
          delta: 32,
          passed: true,
        });
      }

      if (hasSuppressedMagic) {
        factors.push({
          label: 'Sirkuit Sihir/Elemen Padam & Backfire di Zona Silence!',
          delta: -34,
          passed: false,
        });
      }

      if (isPureHamon) {
        engineeringLine = `Medan Anti-Sihir Inkuisitor tak menemukan setetes pun mana untuk dipadamkan—garis Hamon Zero-Mana Pure Steel membelah perisai mereka!`;
      } else if (isVoidCounter) {
        engineeringLine = `Frekuensi Void/Nul melahap balik kubah Silence Inkuisitor dan meruntuhkan formasi pelindung mereka.`;
      } else if (hasSuppressedMagic) {
        engineeringLine = `Begitu memasuki kubah Silence, ukiran sihir & elemen pada bilah mati mendadak dan memicu sengatan Mana Backfire!`;
      } else {
        engineeringLine = `Baja tanpa sihir tetap berfungsi di dalam kubah Silence, namun butuh teknik Hamon lebih tajam untuk menembus zirah Inkuisitor.`;
      }
      break;
    }

    case 'abyssal-trench-leviathan': {
      const isHydroOrFortress =
        eng.hamonProfile === 'hydrostatic_press' || eng.hamonProfile === 'fortress_spine';
      const isOceanicMetal = [
        'thalassite',
        'pelagium',
        'iridium',
        'titanium',
        'fulgurite-gold',
      ].includes(item.primaryMetalId);
      const isHighDurability = eng.durability >= 82 || ARMOR_AND_SHIELD_FORMS.has(item.formId);

      if (isHydroOrFortress) {
        factors.push({
          label:
            eng.hamonProfile === 'hydrostatic_press'
              ? 'Hydrostatic Pressure Tempering (Pelagian)'
              : 'Fortress Spine Clay-Coating',
          delta: 28,
          passed: true,
        });
      }
      if (isOceanicMetal) {
        factors.push({
          label: `Logam Tahan Tekanan/Korosi (${item.primaryMetalName})`,
          delta: 24,
          passed: true,
        });
      }
      if (isHighDurability) {
        factors.push({
          label: `Struktur Tahan Remuk (DUR ${eng.durability})`,
          delta: 16,
          passed: true,
        });
      } else if (eng.durability < 60 || item.isWarped) {
        factors.push({
          label: `Durability Rendah (${eng.durability}) Rawan Remuk di Palung`,
          delta: -26,
          passed: false,
        });
      }

      if (isHydroOrFortress || isOceanicMetal) {
        engineeringLine = `Kisi logam padat ${item.primaryMetalName} menahan tekanan ribuan depa laut dalam tanpa retak maupun korosi garam abisal!`;
      } else if (isHighDurability) {
        engineeringLine = `Ketebalan struktur (DUR ${eng.durability}) sanggup meredam hempasan gelombang kejut ekor Leviathan muda.`;
      } else {
        engineeringLine = `Tekanan hidrostatik palung mendesak pori-pori logam yang tipis hingga bilah berderit nyaris patah!`;
      }
      break;
    }

    case 'fractured-horizon-rift': {
      const hasRuneword = Boolean(eng.runewordName);
      const hasHarmonicCore = eng.coreCalibrationStatus === 'harmonic';
      const isAnomalyOrRelic =
        item.result.outcome === 'ANOMALY_ALLOY' ||
        item.result.outcome === 'KINTSUGI_FORGED' ||
        Boolean(item.isKintsugiMended) ||
        item.result.isUnique1of1 ||
        Boolean(item.secondaryMetalId);

      if (hasRuneword) {
        factors.push({ label: `Runeword Circuit [${eng.runewordName}]`, delta: 28, passed: true });
      }
      if (hasHarmonicCore) {
        factors.push({
          label: `Harmonic Core Calibration (${eng.coreName ?? 'Core'})`,
          delta: 26,
          passed: true,
        });
      } else if (eng.coreCalibrationStatus === 'fracture') {
        factors.push({ label: 'Core Backpressure Fracture di Gravitasi Ekstrem', delta: -28, passed: false });
      }
      if (isAnomalyOrRelic) {
        factors.push({ label: 'Struktur Paduan / Kintsugi / Singularity', delta: 22, passed: true });
      }
      if (!hasRuneword && !hasHarmonicCore && !isAnomalyOrRelic) {
        factors.push({ label: 'Senjata Konvensional Tanpa Rekayasa Tingkat Master', delta: -26, passed: false });
      }

      if (hasRuneword || hasHarmonicCore) {
        engineeringLine = `Harmoni ${eng.runewordName ? `Runeword [${eng.runewordName}]` : `katup Core ${eng.coreName}`} menstabilkan bilah di tengah robekan gravitasi langit!`;
      } else if (isAnomalyOrRelic) {
        engineeringLine = `Jejak anomali & sambungan emas pada logam beresonansi selaras dengan frekuensi Celah Dimensi.`;
      } else {
        engineeringLine = `Tanpa stabilisasi Runeword atau Harmonic Core, distorsi ruang membelokkan lintasan tebasan di setiap ayunan!`;
      }
      break;
    }
  }

  const rawScore = factors.reduce((acc, f) => acc + f.delta, 0);
  const tacticalScore = Math.max(5, Math.min(100, rawScore));

  let outcome: ExpeditionOutcomeKind = 'HARD_RETREAT';
  if (tacticalScore >= 80) {
    outcome = 'HEROIC_TRIUMPH';
    climaxLine = `KEMENANGAN HEROIK (Skor Taktis ${tacticalScore}/100)! Musuh tumbang telak—senjata kembali utuh dengan reputasi legendaris & hasil jarahan bijih langka penuh!`;
  } else if (tacticalScore >= 52) {
    outcome = 'TACTICAL_VICTORY';
    climaxLine = `KEMENANGAN TAKTIS (Skor Taktis ${tacticalScore}/100)! Ekspedisi berhasil mengamankan bijih langka meski bilah menerima sedikit kelelahan tempur.`;
  } else {
    outcome = 'HARD_RETREAT';
    climaxLine = `MUNDUR DARURAT (Skor Taktis ${tacticalScore}/100)! Senjata berhasil dibawa pulang namun berstatus STRESSED (butuh Annealing). Tip Rekayasa: ${expedition.counterHint}`;
  }

  const summaryLine =
    outcome === 'HARD_RETREAT'
      ? `Catatan Bengkel: +12 Sketch Insight dipetik dari kegagalan lapangan untuk merancang senjata penangkal berikutnya.`
      : `Catatan Bengkel: Senjata menyerap +${
          outcome === 'HEROIC_TRIUMPH'
            ? Math.round(expedition.rewardBattleXp * 1.25)
            : expedition.rewardBattleXp
        } Battle-Tested XP (syarat masa depan Singularity +91–+99).`;

  return {
    expeditionId: expedition.id,
    tacticalScore,
    outcome,
    effectiveEPI,
    factors,
    chronicleLines: [openingLine, engineeringLine, climaxLine, summaryLine],
  };
}

/**
 * Generates a short 2–3 line Living Client Feedback report when delivering a regular Guild Contract.
 */
export function generateContractBattleFeedback(
  item: ArmoryItem,
  quest: DeliverableQuest
): string[] {
  const eng = extractEngineeringState(item);
  const effectiveEPI = getEffectiveTemperedEPI(item);

  const line1 = `${quest.clientName} (${quest.faction}) menguji [${item.result.name}] (Grade ${item.grade} · EPI ${effectiveEPI}) langsung di medan tugas.`;

  let line2 = `Keseimbangan tempaan ${item.primaryMetalName} melampaui standar pasokan mereka.`;
  if (eng.runewordName) {
    line2 = `"Demi Valkor—sirkuit Runeword [${eng.runewordName}] yang kau pahat pada bilah ini menyapu rintangan dalam sekejap!"`;
  } else if (eng.isPureSteelZeroMana && eng.hamonProfile !== 'none') {
    line2 = `"Garis Hamon baja murni ini luar biasa tajam dan sama sekali tak terpengaruh jebakan peredam mana!"`;
  } else if (eng.hasOrganic && eng.hazardSolved) {
    line2 = `"Gagang ${eng.organicName} ini terasa menyatu di genggaman—nyaman diayun sepanjang patroli panjang!"`;
  } else if (item.affinity !== 'None') {
    line2 = `"Aliran elemen ${item.affinity} (+${item.affinityPower}) merespons sempurna tepat seperti yang kubutuhkan di kontrak!"`;
  }

  return [line1, line2];
}
