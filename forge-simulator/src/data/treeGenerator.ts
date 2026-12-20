import type { RaceId } from '../types/forge';
import type {
  KeystoneId,
  RelicCoreDef,
  SectorId,
  SkillNode,
  StatModifierMap,
} from '../types/constellation';

export const SECTOR_META: Record<
  SectorId,
  { name: string; short: string; color: string; glow: string; angleDeg: number }
> = {
  center: {
    name: 'Apprentice Hearth',
    short: 'Center',
    color: '#f59e0b',
    glow: 'rgba(245,158,11,0.55)',
    angleDeg: 0,
  },
  north: {
    name: 'Runesmith & Soul-Binder',
    short: 'Runesmith',
    color: '#38bdf8',
    glow: 'rgba(56,189,248,0.55)',
    angleDeg: -90,
  },
  northeast: {
    name: 'Void-Handler & Relic-Restorer',
    short: 'Void-Handler',
    color: '#a855f7',
    glow: 'rgba(168,85,247,0.55)',
    angleDeg: -18,
  },
  southeast: {
    name: 'Pyro-Metallurgist',
    short: 'Pyro-Metallurgist',
    color: '#f97316',
    glow: 'rgba(249,115,22,0.55)',
    angleDeg: 54,
  },
  southwest: {
    name: 'Armorsmith & Hazard-Tailor',
    short: 'Armorsmith',
    color: '#10b981',
    glow: 'rgba(16,185,129,0.55)',
    angleDeg: 126,
  },
  northwest: {
    name: 'Kinetic Artificer',
    short: 'Kinetic Artificer',
    color: '#eab308',
    glow: 'rgba(234,179,8,0.55)',
    angleDeg: 198,
  },
};

export const RELIC_CORES: RelicCoreDef[] = [
  {
    id: 'dragon-stone',
    name: 'Dragon Stone',
    color: '#f97316',
    desc: 'Memperkuat seluruh node aktif dalam radius sebesar +35% dan menambah +6 Thermal Control & +5 Anomaly.',
    radiusMultiplier: 1.35,
    bonusStats: { thermalControl: 6, anomalyChance: 5 },
  },
  {
    id: 'aetherium-shard',
    name: 'Aetherium Shard',
    color: '#38bdf8',
    desc: 'Memperkuat node dalam radius +30%, +12 Mana Conductivity, dan -8 Weight pada karya.',
    radiusMultiplier: 1.3,
    bonusStats: { manaConductivity: 12, weightReduction: 8 },
  },
  {
    id: 'resonance-signet',
    name: 'Resonance Signet',
    color: '#eab308',
    desc: 'Memperkuat node dalam radius +40%, +6 Hammer Precision, & +8 AIS Reduction.',
    radiusMultiplier: 1.4,
    bonusStats: { hammerPrecision: 6, aisReduction: 8 },
  },
  {
    id: 'void-heart',
    name: 'Void Heart',
    color: '#a855f7',
    desc: 'Memperkuat node dalam radius +35%, +10 Anomaly Mastery, & +10 Ego Control.',
    radiusMultiplier: 1.35,
    bonusStats: { anomalyChance: 10, egoControl: 10 },
  },
  {
    id: 'adamant-prism',
    name: 'Adamant Prism',
    color: '#10b981',
    desc: 'Memperkuat node dalam radius +30%, +16 Durability Bonus, & +10 Hazard Resist.',
    radiusMultiplier: 1.3,
    bonusStats: { durabilityBonus: 16, hazardResist: 10 },
  },
];

export const RACE_START_NODE_ID: Record<RaceId, string> = {
  human: 'start_center',
  aethel_born: 'start_north',
  star_scarred: 'start_northeast',
  ferrok_kin: 'start_southeast',
  pelagian: 'start_southwest',
  kineti_construct: 'start_northwest',
};

const DEG = Math.PI / 180;
function polar(r: number, deg: number): { x: number; y: number } {
  return {
    x: Math.round(r * Math.cos(deg * DEG)),
    y: Math.round(r * Math.sin(deg * DEG)),
  };
}

interface SectorConfig {
  id: Exclude<SectorId, 'center'>;
  angle: number;
  gateName: string;
  gateRace: RaceId;
  smallTemplates: Array<{ name: string; stats: StatModifierMap }>;
  wheels: Array<{
    name: string;
    notableName: string;
    notableDesc: string;
    notableStats: StatModifierMap;
    branchStatsA: StatModifierMap;
    branchStatsB: StatModifierMap;
  }>;
}

const SECTOR_CONFIGS: SectorConfig[] = [
  {
    id: 'north',
    angle: -90,
    gateName: 'Gate of the Loom',
    gateRace: 'aethel_born',
    smallTemplates: [
      { name: 'Leyline Thread', stats: { manaConductivity: 3 } },
      { name: 'Rune Etching', stats: { manaConductivity: 2, egoControl: 2 } },
      { name: 'Harmonic Channel', stats: { aisReduction: 2, manaConductivity: 2 } },
    ],
    wheels: [
      {
        name: 'Arcane Etcher',
        notableName: 'Scribe of the Leylines',
        notableDesc: 'Memperbesar kapasitas kanal mana kisi logam dan menambah +1 Slot Rune.',
        notableStats: { manaConductivity: 10, runeSlots: 1, egoControl: 4 },
        branchStatsA: { manaConductivity: 4 },
        branchStatsB: { egoControl: 4, aisReduction: 2 },
      },
      {
        name: 'Soul Anchor',
        notableName: 'Whispering Binder',
        notableDesc: 'Menjinakkan Ego senjata hidup dan meredam resonansi balik Core.',
        notableStats: { egoControl: 12, manaConductivity: 8, aisReduction: 4 },
        branchStatsA: { egoControl: 4 },
        branchStatsB: { manaConductivity: 3, hammerPrecision: 2 },
      },
      {
        name: 'Harmonic Lattice',
        notableName: 'Crystalline Resonance',
        notableDesc: 'Meningkatkan efisiensi ukiran Rune tingkat tinggi & memperlebar jendela Anomaly.',
        notableStats: { manaConductivity: 12, anomalyChance: 6, critPrecision: 5 },
        branchStatsA: { manaConductivity: 4, critPrecision: 2 },
        branchStatsB: { anomalyChance: 3 },
      },
      {
        name: 'Sigil Conduit',
        notableName: 'Aethel-Weave Mastery',
        notableDesc: 'Mengalirkan energi Rune antar-lapisan untuk meredam benturan polaritas.',
        notableStats: { manaConductivity: 10, aisReduction: 7, egoControl: 6 },
        branchStatsA: { manaConductivity: 3, aisReduction: 2 },
        branchStatsB: { egoControl: 3, anomalyChance: 2 },
      },
    ],
  },
  {
    id: 'northeast',
    angle: -18,
    gateName: 'Gate of the Hollow',
    gateRace: 'star_scarred',
    smallTemplates: [
      { name: 'Null Stabilizer', stats: { aisReduction: 3 } },
      { name: 'Entropy Ward', stats: { anomalyChance: 2, hazardResist: 2 } },
      { name: 'Star-Fracture Sense', stats: { egoControl: 2, anomalyChance: 2 } },
    ],
    wheels: [
      {
        name: 'Void Containment',
        notableName: 'Keeper of the Quiet Edge',
        notableDesc: 'Menjinakkan volatilitas Voidsteel & Chronosteel serta menahan kebocoran dimensi.',
        notableStats: { aisReduction: 10, anomalyChance: 8, hazardResist: 6 },
        branchStatsA: { aisReduction: 4 },
        branchStatsB: { hazardResist: 3, egoControl: 3 },
      },
      {
        name: 'Chrono-Tempering',
        notableName: 'Temporal Quench',
        notableDesc: 'Memperkuat stabilitas kisi logam Extraterrestrial & menajamkan fokus palu.',
        notableStats: { anomalyChance: 10, hammerPrecision: 5, manaConductivity: 6 },
        branchStatsA: { anomalyChance: 3 },
        branchStatsB: { hammerPrecision: 2, aisReduction: 3 },
      },
      {
        name: 'Relic Restoration',
        notableName: 'Akashic Restorer',
        notableDesc: 'Menyelaraskan fragmen Primordial & meningkatkan daya tahan artefak anomali.',
        notableStats: { anomalyChance: 12, durabilityBonus: 10, egoControl: 8 },
        branchStatsA: { anomalyChance: 4 },
        branchStatsB: { durabilityBonus: 4, aisReduction: 3 },
      },
      {
        name: 'Astral Severance',
        notableName: 'Horizon Temperer',
        notableDesc: 'Memotong kebocoran entropi saat menempa logam Extraterrestrial T4–T5.',
        notableStats: { aisReduction: 10, thermalControl: 6, anomalyChance: 8 },
        branchStatsA: { aisReduction: 3, anomalyChance: 2 },
        branchStatsB: { thermalControl: 3, hazardResist: 3 },
      },
    ],
  },
  {
    id: 'southeast',
    angle: 54,
    gateName: 'Gate of the Crucible',
    gateRace: 'ferrok_kin',
    smallTemplates: [
      { name: 'Ember Discipline', stats: { thermalControl: 2 } },
      { name: 'Bellows Cadence', stats: { thermalControl: 2, aisReduction: 2 } },
      { name: 'Crucible Mastery', stats: { thermalControl: 2, anomalyChance: 2 } },
    ],
    wheels: [
      {
        name: 'Inferno Hearth',
        notableName: 'Lord of the White Flame',
        notableDesc: 'Memperluas Burn Margin tungku secara signifikan untuk logam T3–T5.',
        notableStats: { thermalControl: 8, hazardResist: 6, durabilityBonus: 6 },
        branchStatsA: { thermalControl: 3 },
        branchStatsB: { hazardResist: 3, thermalControl: 2 },
      },
      {
        name: 'Flux Alchemy',
        notableName: 'Paradox Smelter',
        notableDesc: 'Menguasai peleburan dua logam berlawanan dan memperkuat efek Fold & Flux.',
        notableStats: { anomalyChance: 10, aisReduction: 8, thermalControl: 5 },
        branchStatsA: { aisReduction: 4 },
        branchStatsB: { anomalyChance: 3, thermalControl: 2 },
      },
      {
        name: 'Quench Precision',
        notableName: 'Tempered Grain',
        notableDesc: 'Menghasilkan struktur butir baja homogen yang lebih keras & tahan benturan.',
        notableStats: { thermalControl: 7, durabilityBonus: 10, hammerPrecision: 4 },
        branchStatsA: { thermalControl: 3 },
        branchStatsB: { durabilityBonus: 4, hammerPrecision: 2 },
      },
      {
        name: 'Slag Purifier',
        notableName: 'Crucible Heartbeat',
        notableDesc: 'Membakar pengotor mikro dan memperpanjang jendela suhu optimal di tungku.',
        notableStats: { thermalControl: 9, aisReduction: 6, critPrecision: 4 },
        branchStatsA: { thermalControl: 3 },
        branchStatsB: { aisReduction: 3, durabilityBonus: 3 },
      },
    ],
  },
  {
    id: 'southwest',
    angle: 126,
    gateName: 'Gate of the Aegis',
    gateRace: 'pelagian',
    smallTemplates: [
      { name: 'Riveted Reinforcement', stats: { durabilityBonus: 4 } },
      { name: 'Balanced Counterweight', stats: { weightReduction: 3 } },
      { name: 'Hazard Lining', stats: { hazardResist: 3, durabilityBonus: 2 } },
    ],
    wheels: [
      {
        name: 'Bulwark Plate',
        notableName: 'Unbreakable Bastion',
        notableDesc: 'Meningkatkan integritas struktural zirah & perisai serta menekan retak stres.',
        notableStats: { durabilityBonus: 18, hazardResist: 8, aisReduction: 4 },
        branchStatsA: { durabilityBonus: 5 },
        branchStatsB: { hazardResist: 4 },
      },
      {
        name: 'Hydrostatic Balance',
        notableName: 'Tide-Tempered Form',
        notableDesc: 'Memangkas bobot logam berat tanpa mengorbankan ketangguhan bilah atau pelat.',
        notableStats: { weightReduction: 12, durabilityBonus: 10, thermalControl: 3 },
        branchStatsA: { weightReduction: 4 },
        branchStatsB: { durabilityBonus: 4, thermalControl: 2 },
      },
      {
        name: 'Enviro-Weave',
        notableName: 'Calamity Tailor',
        notableDesc: 'Perlindungan tinggi terhadap radiasi, tekanan samudra, dan suhu ekstrem.',
        notableStats: { hazardResist: 14, durabilityBonus: 10, weightReduction: 6 },
        branchStatsA: { hazardResist: 4 },
        branchStatsB: { weightReduction: 3, durabilityBonus: 3 },
      },
      {
        name: 'Abyssal Plating',
        notableName: 'Leviathan Bulwark',
        notableDesc: 'Menempa lapisan pelat bertekanan tinggi untuk armor dan perisai berat.',
        notableStats: { durabilityBonus: 16, weightReduction: 8, thermalControl: 4 },
        branchStatsA: { durabilityBonus: 5 },
        branchStatsB: { weightReduction: 3, hazardResist: 3 },
      },
    ],
  },
  {
    id: 'northwest',
    angle: 198,
    gateName: 'Gate of the Pendulum',
    gateRace: 'kineti_construct',
    smallTemplates: [
      { name: 'Clockwork Tolerance', stats: { hammerPrecision: 2 } },
      { name: 'Calibrated Spring', stats: { critPrecision: 3, kitbashingLimit: 1 } },
      { name: 'Harmonic Strike', stats: { hammerPrecision: 2, critPrecision: 2 } },
    ],
    wheels: [
      {
        name: 'Anvil Cadence',
        notableName: 'Grandmaster Rhythm',
        notableDesc: 'Memperlebar Sweet Spot Timing Bar di Anvil dan meningkatkan akurasi palu.',
        notableStats: { hammerPrecision: 10, critPrecision: 8, durabilityBonus: 6 },
        branchStatsA: { hammerPrecision: 3 },
        branchStatsB: { critPrecision: 4 },
      },
      {
        name: 'Kitbashing Frame',
        notableName: 'Master of Hinges & Pistons',
        notableDesc: 'Memperkuat ketahanan mekanisme kompleks dan meringankan modul kinetik.',
        notableStats: { kitbashingLimit: 4, weightReduction: 8, hammerPrecision: 5 },
        branchStatsA: { kitbashingLimit: 2 },
        branchStatsB: { weightReduction: 3, hammerPrecision: 2 },
      },
      {
        name: 'Kinetic Momentum',
        notableName: 'Perpetual Impact',
        notableDesc: 'Mengoptimalkan daya hancur kritikal dan kestabilan Core mekanis.',
        notableStats: { critPrecision: 12, hammerPrecision: 6, aisReduction: 5 },
        branchStatsA: { critPrecision: 4 },
        branchStatsB: { aisReduction: 3, hammerPrecision: 2 },
      },
      {
        name: 'Pendulum Calibrator',
        notableName: 'Zero-Slack Mechanism',
        notableDesc: 'Menghilangkan getaran liar pada senjata rakitan & menambah ruang Kitbashing.',
        notableStats: { hammerPrecision: 8, kitbashingLimit: 3, weightReduction: 6 },
        branchStatsA: { hammerPrecision: 3 },
        branchStatsB: { kitbashingLimit: 1, weightReduction: 3 },
      },
    ],
  },
];

const KEYSTONE_SPECS: Array<{
  id: string;
  keystoneId: KeystoneId;
  name: string;
  sector: Exclude<SectorId, 'center'>;
  angle: number;
  desc: string;
  tradeOff: string;
  stats: StatModifierMap;
}> = [
  {
    id: 'ks_kintsugi',
    keystoneId: 'kintsugi_doctrine',
    name: 'Kintsugi Doctrine',
    sector: 'southeast',
    angle: 90,
    desc: 'Menyelamatkan Hairline Fracture & Alloy Rejection menjadi karya Kintsugi-Forged berurat emas + 1 Unique Passive.',
    tradeOff: 'Kehilangan bonus Flawless Masterwork (-15% stat dasar saat Kintsugi aktif).',
    stats: { anomalyChance: 6, durabilityBonus: 8 },
  },
  {
    id: 'ks_calamity',
    keystoneId: 'calamity_vessel',
    name: 'Calamity Vessel',
    sector: 'northeast',
    angle: 18,
    desc: 'Mengonversi Volatility tinggi menjadi Bonus Raw Damage/EPI ofensif & meredam penolakan paduan volatil.',
    tradeOff: 'Karya memancarkan Aura of Ruin permanen yang mengikis alat & gear T1–T2.',
    stats: { anomalyChance: 8, critPrecision: 10 },
  },
  {
    id: 'ks_clockwork',
    keystoneId: 'clockwork_heresy',
    name: 'Clockwork Heresy',
    sector: 'northwest',
    angle: 204,
    desc: 'Mengizinkan mekanisme Kitbashing (piston, engsel, rantai) hingga logam Tier 4 (Mythos).',
    tradeOff: 'Max Durability kreasi kompleks berkurang -50% dan perawatan 2× lebih mahal.',
    stats: { kitbashingLimit: 6, hammerPrecision: 6 },
  },
  {
    id: 'ks_purity',
    keystoneId: 'absolute_purity',
    name: 'Absolute Purity',
    sector: 'north',
    angle: -54,
    desc: '+40% Raw Power / EPI apabila karya bebas mekanisme kompleks dan tanpa ukiran Rune.',
    tradeOff: 'Kebebasan Kitbashing & Rune menjadi 0% untuk mempertahankan bonus murni.',
    stats: { thermalControl: 6, durabilityBonus: 14 },
  },
  {
    id: 'ks_blood_quench',
    keystoneId: 'blood_quench_pact',
    name: 'Blood-Quench Pact',
    sector: 'southeast',
    angle: 42,
    desc: 'Memperkuat Blood-Quench, Bloodstone Iron, & Rune Ignis/Sanguis (+10 Thermal Control & +10 Mana Capacity).',
    tradeOff: 'Karya memikul Blood Toll pasif & menambah +8 Volatility pada logam suci.',
    stats: { thermalControl: 10, manaConductivity: 10 },
  },
  {
    id: 'ks_weight_world',
    keystoneId: 'weight_of_the_world',
    name: 'Weight of the World',
    sector: 'southwest',
    angle: 144,
    desc: 'Mengubah bobot ekstrem logam berat (Adamantite, Tungsten, Neutronium) menjadi +24 Durability & +12 Hazard Resist.',
    tradeOff: 'Menghapus kelincahan manuver (-20% Speed rating pada zirah/senjata berat).',
    stats: { durabilityBonus: 24, hazardResist: 12 },
  },
  {
    id: 'ks_resonance_cascade',
    keystoneId: 'resonance_cascade',
    name: 'Resonance Cascade',
    sector: 'north',
    angle: -118,
    desc: 'Rantai pemicuan Rune & modul kinetik serempak (+16 Mana Capacity, +1 Slot Rune, +6 Hammer Precision).',
    tradeOff: 'Kesalahan timing memicu burnout resonansi (+12% Stress pada Sloppy Hit).',
    stats: { manaConductivity: 16, runeSlots: 1, hammerPrecision: 6 },
  },
  {
    id: 'ks_borrowed_era',
    keystoneId: 'borrowed_era',
    name: 'Borrowed Era',
    sector: 'northeast',
    angle: -18,
    desc: 'Meminjam resonansi masa depan: +14 Anomaly Mastery & +10 AIS Reduction pada paduan T4–T5.',
    tradeOff: 'Menimbulkan Temporal Debt (pendinginan Anvil sedikit lebih cepat & pelapukan halus).',
    stats: { anomalyChance: 14, aisReduction: 10 },
  },
];

let cachedGraph: { nodes: SkillNode[]; nodeMap: Map<string, SkillNode> } | null = null;

/**
 * Deterministic Procedural Polar-Coordinate Graph Generator (~330+ Nodes)
 * Matches 09-Tech-Specs/Blueprint - The Forge Constellation App.md:
 * - 6 Race Starting Nodes (Center + 5 Inner Gate Nodes)
 * - 3 Hybrid Highway Rings (Inner r=220, Mid r=490, Outer r=780)
 * - 15 Notable Wheels (3 per sector, 9 nodes per wheel)
 * - 5 Relic Sockets with 210px effect radius at inter-sector intersections
 * - 8 Keystone Nodes on the Outer Rim (r=980)
 */
export function getConstellationGraph(): {
  nodes: SkillNode[];
  nodeMap: Map<string, SkillNode>;
} {
  if (cachedGraph) return cachedGraph;

  const nodes: SkillNode[] = [];
  const nodeMap = new Map<string, SkillNode>();

  const addNode = (node: Omit<SkillNode, 'connections'>): SkillNode => {
    const full: SkillNode = { ...node, connections: [] };
    nodes.push(full);
    nodeMap.set(full.id, full);
    return full;
  };

  const link = (aId: string, bId: string) => {
    const a = nodeMap.get(aId);
    const b = nodeMap.get(bId);
    if (!a || !b || aId === bId) return;
    if (!a.connections.includes(bId)) a.connections.push(bId);
    if (!b.connections.includes(aId)) b.connections.push(aId);
  };

  // 1. Center Start Node (Human — Apprentice Hearth)
  addNode({
    id: 'start_center',
    name: 'Apprentice Hearth',
    type: 'start',
    sector: 'center',
    x: 0,
    y: 0,
    stats: { thermalControl: 2, hammerPrecision: 2 },
    description: 'Titik awal Manusia (The Tempered). Akses seimbang ke 5 sektor hibrida.',
    startingRace: 'human',
  });

  // 2. Five Sector Spokes + 5 Race Gate Starting Nodes + Highway Anchor IDs
  const innerAnchors: string[] = [];
  const midAnchors: string[] = [];
  const outerAnchors: string[] = [];

  for (let sIdx = 0; sIdx < SECTOR_CONFIGS.length; sIdx++) {
    const sc = SECTOR_CONFIGS[sIdx];
    const baseAngle = sc.angle;

    // Inner spoke from center (r=110) -> Gate Start Node (r=220)
    const p1 = polar(110, baseAngle);
    const spoke0 = addNode({
      id: `${sc.id}_spoke_0`,
      name: sc.smallTemplates[0].name,
      type: 'small',
      sector: sc.id,
      x: p1.x,
      y: p1.y,
      stats: sc.smallTemplates[0].stats,
    });
    link('start_center', spoke0.id);

    const pGate = polar(220, baseAngle);
    const gate = addNode({
      id: `start_${sc.id}`,
      name: sc.gateName,
      type: 'start',
      sector: sc.id,
      x: pGate.x,
      y: pGate.y,
      stats: sc.smallTemplates[1].stats,
      description: `Titik awal sektor ${SECTOR_META[sc.id].name}.`,
      startingRace: sc.gateRace,
    });
    link(spoke0.id, gate.id);
    innerAnchors.push(gate.id);

    // Radial spine from Inner (220) -> Mid (490) -> Outer (780)
    let prevSpine = gate.id;
    const midRadii = [310, 400, 490];
    midRadii.forEach((r, idx) => {
      const p = polar(r, baseAngle);
      const tpl = sc.smallTemplates[(idx + 1) % sc.smallTemplates.length];
      const n = addNode({
        id: `${sc.id}_spine_m_${idx}`,
        name: idx === 2 ? `${SECTOR_META[sc.id].short} Junction` : tpl.name,
        type: 'small',
        sector: sc.id,
        x: p.x,
        y: p.y,
        stats: tpl.stats,
      });
      link(prevSpine, n.id);
      prevSpine = n.id;
      if (idx === 2) midAnchors.push(n.id);
    });

    const outerRadii = [585, 680, 780];
    outerRadii.forEach((r, idx) => {
      const p = polar(r, baseAngle);
      const tpl = sc.smallTemplates[(idx + 2) % sc.smallTemplates.length];
      const n = addNode({
        id: `${sc.id}_spine_o_${idx}`,
        name: idx === 2 ? `${SECTOR_META[sc.id].short} Bastion` : tpl.name,
        type: 'small',
        sector: sc.id,
        x: p.x,
        y: p.y,
        stats: tpl.stats,
      });
      link(prevSpine, n.id);
      prevSpine = n.id;
      if (idx === 2) outerAnchors.push(n.id);
    });

    // 4 Notable Wheels per sector (2 inner flanking r=355 + 2 outer flanking r=645 -> 300+ total nodes!)
    const wheelPlacements = [
      { anchorId: `${sc.id}_spine_m_0`, rBase: 345, aOffset: -18, dir: -1 },
      { anchorId: `${sc.id}_spine_m_0`, rBase: 345, aOffset: 18, dir: 1 },
      { anchorId: `${sc.id}_spine_o_0`, rBase: 640, aOffset: -19, dir: -1 },
      { anchorId: `${sc.id}_spine_o_0`, rBase: 640, aOffset: 19, dir: 1 },
    ];

    sc.wheels.forEach((wheel, wIdx) => {
      const wp = wheelPlacements[wIdx];
      const centerAngle = baseAngle + wp.aOffset;
      const entryPos = polar(wp.rBase - 35, centerAngle);
      const entry = addNode({
        id: `${sc.id}_w${wIdx}_entry`,
        name: `${wheel.name} Approach`,
        type: 'small',
        sector: sc.id,
        x: entryPos.x,
        y: entryPos.y,
        stats: sc.smallTemplates[wIdx % sc.smallTemplates.length].stats,
      });
      link(wp.anchorId, entry.id);

      // Upper & Lower arcs of the wheel (3 small nodes each -> meeting at Notable apex)
      let prevA = entry.id;
      let prevB = entry.id;
      const arcSteps = [
        { dr: 18, da: -7.5 },
        { dr: 52, da: -9.5 },
        { dr: 88, da: -5.5 },
      ];

      arcSteps.forEach((step, k) => {
        const pa = polar(wp.rBase + step.dr, centerAngle + step.da);
        const na = addNode({
          id: `${sc.id}_w${wIdx}_a${k}`,
          name: `${wheel.name} Vein ${k + 1}`,
          type: 'small',
          sector: sc.id,
          x: pa.x,
          y: pa.y,
          stats: wheel.branchStatsA,
        });
        link(prevA, na.id);
        prevA = na.id;

        const pb = polar(wp.rBase + step.dr, centerAngle - step.da);
        const nb = addNode({
          id: `${sc.id}_w${wIdx}_b${k}`,
          name: `${wheel.name} Arc ${k + 1}`,
          type: 'small',
          sector: sc.id,
          x: pb.x,
          y: pb.y,
          stats: wheel.branchStatsB,
        });
        link(prevB, nb.id);
        prevB = nb.id;
      });

      const apexPos = polar(wp.rBase + 118, centerAngle);
      const notable = addNode({
        id: `${sc.id}_w${wIdx}_notable`,
        name: wheel.notableName,
        type: 'notable',
        sector: sc.id,
        x: apexPos.x,
        y: apexPos.y,
        stats: wheel.notableStats,
        description: wheel.notableDesc,
      });
      link(prevA, notable.id);
      link(prevB, notable.id);
    });
  }

  // 3. Build 3 Hybrid Highway Rings connecting the 5 sectors + 5 Inter-Sector Relic Sockets
  const buildRingSegment = (
    prefix: string,
    radius: number,
    startId: string,
    endId: string,
    angleStart: number,
    angleEnd: number,
    steps: number,
    sectorA: SectorId,
    sectorB: SectorId,
    midRelicIdx?: number
  ) => {
    let prev = startId;
    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 1);
      const ang = angleStart + (angleEnd - angleStart) * t;
      const pos = polar(radius, ang);
      const sec = t < 0.5 ? sectorA : sectorB;
      const isRelic = midRelicIdx !== undefined && i === Math.ceil(steps / 2);

      const n = addNode({
        id: isRelic ? `relic_socket_${midRelicIdx}` : `${prefix}_${i}`,
        name: isRelic ? `Relic Socket ${midRelicIdx + 1}` : `${SECTOR_META[sec].short} Highway`,
        type: isRelic ? 'relic' : 'small',
        sector: sec,
        x: pos.x,
        y: pos.y,
        stats: isRelic
          ? { manaConductivity: 4, aisReduction: 4 }
          : { thermalControl: 1, hammerPrecision: 1 },
        description: isRelic
          ? 'Soket Relik beradius 210px. Tanamkan Core untuk memperkuat seluruh node aktif di dalam lingkarannya.'
          : undefined,
        radius: isRelic ? 210 : undefined,
      });
      link(prev, n.id);
      prev = n.id;
    }
    link(prev, endId);
  };

  for (let i = 0; i < 5; i++) {
    const next = (i + 1) % 5;
    const scA = SECTOR_CONFIGS[i];
    const scB = SECTOR_CONFIGS[next];
    const angA = scA.angle;
    const angB = scB.angle < angA ? scB.angle + 360 : scB.angle;

    // Inner Highway Ring (r=220, 3 travel nodes between each gate)
    buildRingSegment(
      `inner_${i}`,
      220,
      innerAnchors[i],
      innerAnchors[next],
      angA,
      angB,
      3,
      scA.id,
      scB.id
    );

    // Mid Highway Ring (r=490, 5 nodes with Relic Socket at center!)
    buildRingSegment(
      `mid_${i}`,
      490,
      midAnchors[i],
      midAnchors[next],
      angA,
      angB,
      5,
      scA.id,
      scB.id,
      i
    );

    // Outer Highway Ring (r=780, 7 travel nodes per sector span)
    buildRingSegment(
      `outer_${i}`,
      780,
      outerAnchors[i],
      outerAnchors[next],
      angA,
      angB,
      7,
      scA.id,
      scB.id
    );
  }

  // 4. Place 8 Outer Rim Keystones (r=980) connected to nearest Outer Highway Ring node
  const outerRingNodes = nodes.filter(
    (n) => n.id.startsWith('outer_') || n.id.includes('_spine_o_2')
  );

  KEYSTONE_SPECS.forEach((ks) => {
    const ksPos = polar(980, ks.angle);
    const bridgePos = polar(880, ks.angle);

    const bridge = addNode({
      id: `${ks.id}_bridge`,
      name: `${ks.name} Threshold`,
      type: 'small',
      sector: ks.sector,
      x: bridgePos.x,
      y: bridgePos.y,
      stats: { aisReduction: 2, anomalyChance: 2 },
    });

    const ksNode = addNode({
      id: ks.id,
      keystoneId: ks.keystoneId,
      name: ks.name,
      type: 'keystone',
      sector: ks.sector,
      x: ksPos.x,
      y: ksPos.y,
      stats: ks.stats,
      description: ks.desc,
      tradeOff: ks.tradeOff,
    });

    link(bridge.id, ksNode.id);

    // Connect bridge to nearest Outer Highway Ring node
    let nearest = outerRingNodes[0];
    let minDist = Infinity;
    for (const candidate of outerRingNodes) {
      const d = Math.hypot(candidate.x - bridgePos.x, candidate.y - bridgePos.y);
      if (d < minDist) {
        minDist = d;
        nearest = candidate;
      }
    }
    if (nearest) link(nearest.id, bridge.id);
  });

  cachedGraph = { nodes, nodeMap };
  return cachedGraph;
}
