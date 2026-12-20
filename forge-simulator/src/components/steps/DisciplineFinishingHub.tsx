import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Cpu,
  Flame,
  Gem,
  Leaf,
  Lock,
  ShieldCheck,
  Sparkles,
  Waves,
  Zap,
} from 'lucide-react';
import {
  computeDisciplineFinishingBonus,
  detectRunewordCircuit,
  evaluateAllBenchAccess,
  evaluateCoreCalibration,
  evaluateOrganicErgonomics,
  getHamonProfileForEdgeBias,
  RUNEWORD_CIRCUITS,
  type DisciplineFinishingState,
  type FinishingBenchId,
} from '../../data/finishingBenches';
import type {
  BlacksmithConfig,
  CoreEntry,
  LiveMetallurgyPreview,
  MetalEntry,
  OrganicEntry,
  RuneEntry,
  StudioForgeSession,
  WorkbenchSelection,
} from '../../types/forge';
import { getCoreIconUrl, getOrganicIconUrl, getRuneIconUrl } from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import { getQuenchMediumById } from '../../utils/metallurgyMath';
import {
  RuneterraButton,
  RuneterraKeywordPill,
  RuneterraPanel,
} from '../ui/RuneterraPrimitives';

interface DisciplineFinishingHubProps {
  smith: BlacksmithConfig;
  allocatedNodeIds: string[];
  sandboxUnlockAll: boolean;
  coins: number;
  manaStones: number;
  primaryMetal: MetalEntry;
  cores: CoreEntry[];
  organics: OrganicEntry[];
  runes: RuneEntry[];
  selection: WorkbenchSelection;
  preview: LiveMetallurgyPreview;
  session: StudioForgeSession;
  discipline: DisciplineFinishingState;
  onChangeSelection: (next: WorkbenchSelection) => void;
  onChangeDiscipline: (next: DisciplineFinishingState) => void;
  onHireRelayBench: (benchId: FinishingBenchId, coinCost: number, manaCost: number, guildName: string) => void;
}

const BENCH_ORDER: FinishingBenchId[] = [
  'tempering',
  'rune_carving',
  'organic_hilt',
  'core_calibration',
];

const BENCH_ICONS: Record<FinishingBenchId, React.ReactNode> = {
  tempering: <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />,
  rune_carving: <Zap className="w-3.5 h-3.5 text-[#0AC8B9]" />,
  organic_hilt: <Leaf className="w-3.5 h-3.5 text-[#C8AA6E]" />,
  core_calibration: <Cpu className="w-3.5 h-3.5 text-[#EF4444]" />,
};

export const DisciplineFinishingHub: React.FC<DisciplineFinishingHubProps> = ({
  smith,
  allocatedNodeIds,
  sandboxUnlockAll,
  coins,
  manaStones,
  primaryMetal,
  cores,
  organics,
  runes,
  selection,
  preview,
  session,
  discipline,
  onChangeSelection,
  onChangeDiscipline,
  onHireRelayBench,
}) => {
  const accessMap = useMemo(
    () =>
      evaluateAllBenchAccess({
        race: smith.race,
        allocatedNodeIds,
        sandboxUnlockAll,
      }),
    [smith.race, allocatedNodeIds, sandboxUnlockAll]
  );

  // Default to the player's first NATIVE bench so their initial build identity shines immediately!
  const firstNativeBench = useMemo<FinishingBenchId>(() => {
    const found = BENCH_ORDER.find((id) => accessMap[id].nativeUnlocked);
    return found ?? 'tempering';
  }, [accessMap]);

  const [activeBench, setActiveBench] = useState<FinishingBenchId>(firstNativeBench);
  const [useHydrostatic, setUseHydrostatic] = useState<boolean>(smith.race === 'pelagian');

  // Chisel Precision Etching Mini-Game State (Rune Carving Bench)
  const [chiselPos, setChiselPos] = useState<number>(50);
  const [etchScores, setEtchScores] = useState<number[]>([]);
  const chiselPhaseRef = useRef<number>(0);

  useEffect(() => {
    if (activeBench !== 'rune_carving') return;
    let rafId = 0;
    let last = performance.now();
    const speed = smith.race === 'aethel_born' ? 2.1 : 2.95;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      chiselPhaseRef.current += dt * speed;
      setChiselPos(50 + Math.sin(chiselPhaseRef.current) * 44);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeBench, smith.race]);

  const quenchMedium = getQuenchMediumById(session.quenchMediumId);
  const effectiveManaCap = preview.metrics.metalManaCapacity + quenchMedium.manaCapBonus;
  const selectedCore = selection.coreId
    ? cores.find((c) => c.id === selection.coreId) ?? null
    : null;
  const selectedOrganic = selection.organicId
    ? organics.find((o) => o.id === selection.organicId) ?? null
    : null;

  const bonusSummary = useMemo(
    () =>
      computeDisciplineFinishingBonus({
        discipline,
        smith,
        primaryMetal,
        core: selectedCore,
        organic: selectedOrganic,
        runeIds: selection.runeIds,
        metalManaCap: effectiveManaCap,
      }),
    [discipline, smith, primaryMetal, selectedCore, selectedOrganic, selection.runeIds, effectiveManaCap]
  );

  const activeInfo = accessMap[activeBench];
  const isBenchUnlocked =
    activeInfo.nativeUnlocked || discipline.relayUnlockedBenches.includes(activeBench);

  const isBenchDone = (id: FinishingBenchId): boolean => {
    if (id === 'tempering') return discipline.hamonProfile !== 'none';
    if (id === 'rune_carving') return selection.runeIds.length > 0;
    if (id === 'organic_hilt') return Boolean(selection.organicId) || discipline.balancePointPct !== 50;
    return Boolean(selection.coreId);
  };

  // Bench 1: Differential Tempering handlers
  const previewHamon = getHamonProfileForEdgeBias(
    discipline.edgeBiasPct,
    smith.race === 'pelagian' && useHydrostatic
  );

  const handleApplyHamon = () => {
    forgeAudio.playQuenchHiss('clean');
    onChangeDiscipline({
      ...discipline,
      hamonProfile: previewHamon.id,
    });
  };

  // Bench 2: Rune Carving Chisel Strike
  const handleChiselStrike = () => {
    const targetCenters = [28, 50, 72];
    const idx = etchScores.length % 3;
    const dist = Math.abs(chiselPos - targetCenters[idx]);
    const raceBonus = smith.race === 'aethel_born' ? 12 : 0;
    const nodeScore = Math.max(25, Math.min(100, Math.round(100 - dist * 2.1 + raceBonus)));
    const nextScores = etchScores.length >= 3 ? [nodeScore] : [...etchScores, nodeScore];
    setEtchScores(nextScores);

    const avgPrecision = Math.round(
      nextScores.reduce((acc, v) => acc + v, 0) / nextScores.length
    );
    const backlash = avgPrecision < 48;
    forgeAudio.playAnvilStrike(
      nodeScore >= 82 ? 'perfect' : nodeScore >= 58 ? 'solid' : 'sloppy',
      'precision'
    );
    onChangeDiscipline({
      ...discipline,
      runeEtchPrecision: avgPrecision,
      runeEtchAttempts: discipline.runeEtchAttempts + 1,
      runeBacklash: backlash,
    });
  };

  const toggleRuneInCircuit = (runeId: string) => {
    forgeAudio.playUiFoley('tick');
    const exists = selection.runeIds.includes(runeId);
    const maxAllowed = Math.max(
      smith.race === 'aethel_born' ? 2 : 1,
      preview.maxRuneSlots + (smith.race === 'aethel_born' ? 1 : 0)
    );
    const next = exists
      ? selection.runeIds.filter((r) => r !== runeId)
      : [...selection.runeIds, runeId].slice(0, Math.min(3, maxAllowed));
    onChangeSelection({ ...selection, runeIds: next });
  };

  const activeRuneword = detectRunewordCircuit(selection.runeIds);
  const organicEval = evaluateOrganicErgonomics(
    primaryMetal,
    selectedOrganic,
    discipline.balancePointPct,
    smith.race
  );
  const coreEval = evaluateCoreCalibration(
    selectedCore,
    effectiveManaCap,
    discipline.coreValvePct,
    smith.race
  );

  return (
    <div className="w-full max-w-4xl mx-auto animate-step-enter space-y-2.5">
      {/* TOP BAR: BUILD IDENTITY & LIVE FINISHING SUMMARY */}
      <RuneterraPanel accent={bonusSummary.runeword ? 'teal' : 'gold'}>
        <div className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <RuneterraKeywordPill tone="gold">
              DISIPLIN FINISHING · {smith.race.replace('_', ' ').toUpperCase()}
            </RuneterraKeywordPill>
            {bonusSummary.isPureSteelZeroMana && (
              <RuneterraKeywordPill tone="amber">
                <ShieldCheck className="w-3 h-3" /> PURE STEEL (0-MANA IMMUNE)
              </RuneterraKeywordPill>
            )}
            {bonusSummary.runeword && (
              <RuneterraKeywordPill tone="teal">
                <Sparkles className="w-3 h-3" /> RUNEWORD: {bonusSummary.runeword.name.toUpperCase()}
              </RuneterraKeywordPill>
            )}
          </div>
          <div className="flex items-center gap-2 font-mono-num text-[10px]">
            <span className="text-[#A09B8C]">
              EPI <strong className="text-[#F0E6D2]">×{bonusSummary.epiMultiplier.toFixed(2)}</strong>
            </span>
            <span className="text-[#A09B8C]">
              VALUE <strong className="text-[#C8AA6E]">×{bonusSummary.sellMultiplier.toFixed(2)}</strong>
            </span>
          </div>
        </div>
      </RuneterraPanel>

      {/* 4 SEPARATE SPECIALIZED FINISHING BENCHES (SELECTOR STRIP) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {BENCH_ORDER.map((bid) => {
          const info = accessMap[bid];
          const unlocked = info.nativeUnlocked || discipline.relayUnlockedBenches.includes(bid);
          const selected = activeBench === bid;
          const done = isBenchDone(bid);
          return (
            <button
              key={bid}
              type="button"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                setActiveBench(bid);
              }}
              className={`rt-chamfer-4 p-2.5 text-left border transition relative ${
                selected
                  ? 'bg-[#1c1812]/95 border-[#C8AA6E] shadow-[0_0_16px_rgba(200,170,110,0.28)]'
                  : 'bg-[#090f18]/90 border-[#C8AA6E]/25 hover:border-[#C8AA6E]/65'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  {BENCH_ICONS[bid]}
                  <span className="font-display text-[10px] font-bold tracking-wider text-[#F0E6D2] truncate">
                    {info.shortName}
                  </span>
                </div>
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0AC8B9] shrink-0" />
                ) : !unlocked ? (
                  <Lock className="w-3 h-3 text-[#F59E0B] shrink-0" />
                ) : null}
              </div>
              <div className="mt-1 font-mono-num text-[9px] uppercase tracking-wider">
                {info.nativeUnlocked ? (
                  <span className="text-[#0AC8B9]">★ NATIVE MASTERY</span>
                ) : unlocked ? (
                  <span className="text-[#C8AA6E]">✦ RELAY AKTIF</span>
                ) : (
                  <span className="text-[#F59E0B]">
                    RELAY · {info.relayCoinCost}c
                    {info.relayManaCost > 0 ? ` +${info.relayManaCost}M` : ''}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* ACTIVE SPECIALIZED BENCH STAGE */}
      <RuneterraPanel
        title={activeInfo.name.toUpperCase()}
        subtitle={
          activeInfo.nativeUnlocked
            ? activeInfo.nativeReason.toUpperCase()
            : `MULTI-SMITH RELAY · ${activeInfo.guildName.toUpperCase()}`
        }
        titleIcon={BENCH_ICONS[activeBench]}
        accent={activeInfo.accent}
      >
        {!isBenchUnlocked ? (
          /* LOCKED BENCH -> MULTI-SMITH RELAY FORGING INVITATION */
          <div className="p-5 flex flex-col items-center text-center gap-3">
            <div className="w-11 h-11 rounded-full border border-[#F59E0B]/60 bg-[#1a130b] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#F59E0B]" />
            </div>
            <div className="max-w-lg space-y-1">
              <div className="font-display text-sm font-bold text-[#F0E6D2]">
                Disiplin Di Luar Keahlian Awal ({activeInfo.domain})
              </div>
              <p className="text-[11px] text-[#c7c0b0] leading-relaxed">
                {activeInfo.tagline}. Karaktermu tidak membuka meja ini secara alami — kamu dapat{' '}
                <strong className="text-[#C8AA6E]">membuka cabang hibrida di Constellation</strong>,
                membiarkan bilah ini murni (<strong className="text-[#0AC8B9]">Pure Steel</strong>),
                atau menyewa jasa <strong className="text-[#F59E0B]">{activeInfo.guildName}</strong>{' '}
                (Multi-Smith Relay Forging) untuk proyek ini!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <RuneterraButton
                variant="gold"
                size="md"
                disabled={
                  !sandboxUnlockAll &&
                  (coins < activeInfo.relayCoinCost || manaStones < activeInfo.relayManaCost)
                }
                onClick={() =>
                  onHireRelayBench(
                    activeBench,
                    activeInfo.relayCoinCost,
                    activeInfo.relayManaCost,
                    activeInfo.guildName
                  )
                }
              >
                <Coins className="w-3.5 h-3.5" /> SEWA RELAY ({activeInfo.relayCoinCost}c
                {activeInfo.relayManaCost > 0 ? ` + ${activeInfo.relayManaCost} Mana` : ''})
              </RuneterraButton>
              {activeInfo.relayManaCost > 0 && (
                <RuneterraKeywordPill tone="teal">
                  <Gem className="w-3 h-3" /> Mana: {manaStones}
                </RuneterraKeywordPill>
              )}
            </div>
          </div>
        ) : activeBench === 'tempering' ? (
          /* ================================================================
             BENCH 1: DIFFERENTIAL TEMPERING & HAMON (CLAY-COATING RITUAL)
             ================================================================ */
          <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-7 space-y-3">
              {/* Visual SVG Blade Hamon Pattern */}
              <div className="p-3 bg-[#070b12] border border-[#C8AA6E]/35 rounded">
                <div className="flex items-center justify-between text-[10px] font-mono-num text-[#A09B8C] mb-1.5">
                  <span>SPINE (CLAY COAT {100 - discipline.edgeBiasPct}%)</span>
                  <span className="text-[#F59E0B] font-bold">{previewHamon.patternLabel}</span>
                  <span>EDGE (EXPOSED {discipline.edgeBiasPct}%)</span>
                </div>
                <svg viewBox="0 0 320 64" className="w-full h-16">
                  <defs>
                    <linearGradient id="hamonEdge" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={useHydrostatic && smith.race === 'pelagian' ? '#0AC8B9' : '#F59E0B'} />
                      <stop offset="100%" stopColor="#FFF7E6" />
                    </linearGradient>
                  </defs>
                  {/* Blade Body */}
                  <path d="M 18 18 L 265 18 L 306 32 L 265 46 L 18 46 Z" fill="#1b2434" stroke="#C8AA6E" strokeWidth="1.5" />
                  {/* Clay Spine Coat */}
                  <path
                    d={`M 18 18 L 265 18 L 285 ${18 + Math.round((100 - discipline.edgeBiasPct) * 0.24)} L 18 ${18 + Math.round((100 - discipline.edgeBiasPct) * 0.24)} Z`}
                    fill="#3a332a"
                    opacity="0.88"
                  />
                  {/* Glowing Hamon Wave */}
                  <path
                    d={`M 22 ${20 + Math.round((100 - discipline.edgeBiasPct) * 0.22)} Q 65 ${16 + Math.round((100 - discipline.edgeBiasPct) * 0.18)}, 105 ${22 + Math.round((100 - discipline.edgeBiasPct) * 0.22)} T 190 ${22 + Math.round((100 - discipline.edgeBiasPct) * 0.22)} T 275 32`}
                    fill="none"
                    stroke="url(#hamonEdge)"
                    strokeWidth="3.2"
                  />
                </svg>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-display text-[#F0E6D2]">
                  <span>RASIO CLAY-COATING (SPINE ↔ EDGE)</span>
                  <span className="font-mono-num text-[#C8AA6E]">{discipline.edgeBiasPct}% EDGE</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={discipline.edgeBiasPct}
                  onChange={(e) =>
                    onChangeDiscipline({
                      ...discipline,
                      edgeBiasPct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#F59E0B] cursor-pointer"
                />
              </div>

              {smith.race === 'pelagian' && (
                <button
                  type="button"
                  onClick={() => setUseHydrostatic((v) => !v)}
                  className={`rt-chamfer-4 w-full px-3 py-1.5 border text-[11px] font-display flex items-center justify-center gap-2 transition ${
                    useHydrostatic
                      ? 'bg-[#0b272c] border-[#0AC8B9] text-[#0AC8B9]'
                      : 'bg-[#0a101a] border-[#C8AA6E]/30 text-[#A09B8C]'
                  }`}
                >
                  <Waves className="w-3.5 h-3.5" />
                  MODE EKSLUSIF PELAGIAN: HYDROSTATIC PRESSURE CHAMBER ({useHydrostatic ? 'AKTIF' : 'OFF'})
                </button>
              )}
            </div>

            <div className="md:col-span-5 space-y-2.5 border-l border-[#C8AA6E]/20 pl-3">
              <div className="font-display text-xs font-bold text-[#F59E0B] uppercase">
                {previewHamon.name}
              </div>
              <p className="text-[11px] text-[#c7c0b0] leading-snug">{previewHamon.desc}</p>
              <div className="flex flex-wrap gap-1.5">
                <RuneterraKeywordPill tone="gold">+{previewHamon.epiBonusPct}% RAW EPI</RuneterraKeywordPill>
                <RuneterraKeywordPill tone={previewHamon.durabilityDelta >= 0 ? 'teal' : 'amber'}>
                  {previewHamon.durabilityDelta >= 0 ? '+' : ''}
                  {previewHamon.durabilityDelta} DURABILITY
                </RuneterraKeywordPill>
              </div>
              <div className="p-2 bg-[#0b131d] border border-[#0AC8B9]/30 text-[10px] text-[#0AC8B9] leading-snug">
                <strong>Keunggulan Pure Steel:</strong> Bila bilah dibiarkan <em>tanpa Rune & Core</em>,
                kamu menerima bonus <strong>+15% EPI & Zero-Mana Immunity</strong> (kebal Silence & Anti-Magic)!
              </div>
              <RuneterraButton variant="gold" size="sm" className="w-full" onClick={handleApplyHamon}>
                <Flame className="w-3.5 h-3.5" />{' '}
                {discipline.hamonProfile === previewHamon.id
                  ? '✓ POLA HAMON TERKUNCI'
                  : 'TERAPKAN DIFFERENTIAL TEMPER'}
              </RuneterraButton>
            </div>
          </div>
        ) : activeBench === 'rune_carving' ? (
          /* ================================================================
             BENCH 2: RUNE CARVING & LEY-CIRCUIT (CHISEL PRECISION + RUNEWORDS)
             ================================================================ */
          <div className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Left: Precision Chisel Etching + Active Runeword Circuit */}
            <div className="md:col-span-6 space-y-2.5">
              <div className="p-2.5 bg-[#070b12] border border-[#0AC8B9]/40 rounded space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono-num">
                  <span className="text-[#0AC8B9] font-bold">
                    PAHAT SIRKUIT LEYLINE ({etchScores.length}/3 SIMPUL)
                  </span>
                  <span
                    className={`font-bold ${
                      discipline.runeBacklash
                        ? 'text-[#EF4444]'
                        : discipline.runeEtchPrecision >= 80
                        ? 'text-[#0AC8B9]'
                        : 'text-[#C8AA6E]'
                    }`}
                  >
                    PRESISI: {discipline.runeEtchPrecision}%
                  </span>
                </div>

                {/* Live Moving Chisel Bar over 3 Leyline Nodes */}
                <div className="relative h-8 bg-[#0e1624] border border-[#C8AA6E]/35 overflow-hidden">
                  {[28, 50, 72].map((center, idx) => (
                    <div
                      key={center}
                      style={{ left: `${center - 6}%`, width: '12%' }}
                      className={`absolute top-0 bottom-0 border-x ${
                        etchScores[idx] !== undefined
                          ? 'bg-[#0AC8B9]/35 border-[#0AC8B9]'
                          : idx === etchScores.length % 3
                          ? 'bg-[#F59E0B]/30 border-[#F59E0B]'
                          : 'bg-[#C8AA6E]/10 border-[#C8AA6E]/25'
                      }`}
                    />
                  ))}
                  <div
                    style={{ left: `${chiselPos}%` }}
                    className="absolute top-0 bottom-0 w-1 -ml-0.5 bg-[#FFF7E6] shadow-[0_0_12px_#0AC8B9]"
                  />
                </div>

                <RuneterraButton variant="gold" size="sm" className="w-full" onClick={handleChiselStrike}>
                  <Zap className="w-3.5 h-3.5" /> PAHAT SIMPUL LEYLINE (TAP PAS ZONA EMAS!)
                </RuneterraButton>
                {discipline.runeBacklash && (
                  <RuneterraKeywordPill tone="danger" fullWidth>
                    <AlertTriangle className="w-3 h-3" /> RUNE BACKLASH: Presisi rendah (-18 DUR) — pahat ulang!
                  </RuneterraKeywordPill>
                )}
              </div>

              {/* Active Circuit Sequence & Runeword Detection */}
              <div className="p-2.5 bg-[#090f18] border border-[#C8AA6E]/35 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono-num text-[#A09B8C]">
                  <span>URUTAN RUNE CIRCUIT:</span>
                  <span>
                    {selection.runeIds.length}/
                    {Math.max(
                      smith.race === 'aethel_born' ? 2 : 1,
                      preview.maxRuneSlots + (smith.race === 'aethel_born' ? 1 : 0)
                    )}{' '}
                    SLOTS
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {selection.runeIds.length === 0 ? (
                    <span className="text-[10px] text-[#8c8577]">
                      Select 2 runes in sequence on the right to awaken a Runeword circuit!
                    </span>
                  ) : (
                    selection.runeIds.map((rid, idx) => (
                      <React.Fragment key={rid}>
                        {idx > 0 && <span className="text-[#C8AA6E] font-bold">→</span>}
                        <RuneterraKeywordPill tone="teal">
                          <img
                            src={getRuneIconUrl(rid)}
                            alt={rid}
                            className="w-4 h-4 object-contain"
                          />
                          {rid.toUpperCase()}
                        </RuneterraKeywordPill>
                      </React.Fragment>
                    ))
                  )}
                </div>
                {activeRuneword ? (
                  <div className="p-2 bg-[#092126] border border-[#0AC8B9] text-[10px] space-y-0.5">
                    <div className="font-display font-bold text-[#0AC8B9]">
                      ✦ RUNEWORD AKTIF: {activeRuneword.name.toUpperCase()} (+{activeRuneword.epiBonusPct}% EPI · ×{activeRuneword.valueMultiplier} VALUE)
                    </div>
                    <div className="text-[#F0E6D2]">{activeRuneword.effectDesc}</div>
                  </div>
                ) : (
                  <div className="text-[9px] font-mono-num text-[#A09B8C] leading-relaxed">
                    Resep Runeword: {RUNEWORD_CIRCUITS.slice(0, 4).map((rw) => `${rw.sequence[0].toUpperCase()}→${rw.sequence[1].toUpperCase()} (${rw.name})`).join(' · ')}
                  </div>
                )}
              </div>
            </div>

            {/* Right: 10 Canonical Runes Selector */}
            <div className="md:col-span-6 space-y-1.5">
              <div className="text-[10px] font-mono-num text-[#A09B8C] flex justify-between">
                <span>10 CANONICAL RUNES (CLICK IN SEQUENCE)</span>
                {primaryMetal.id === 'voidsteel' && (
                  <span className="text-[#EF4444]">VOIDSTEEL: NUL RUNE ONLY!</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-[34vh] overflow-y-auto rt-scroll pr-1">
                {runes.map((r) => {
                  const idx = selection.runeIds.indexOf(r.id);
                  const active = idx >= 0;
                  const voidBlocked = primaryMetal.id === 'voidsteel' && !r.isNullRune;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      disabled={voidBlocked}
                      onClick={() => toggleRuneInCircuit(r.id)}
                      title={`${r.name} (${r.meaning}) — ${r.effect}`}
                      className={`rt-chamfer-4 px-2 py-1.5 text-left border transition flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#0f252c] border-[#0AC8B9] text-[#F0E6D2]'
                          : voidBlocked
                          ? 'bg-[#090d14]/50 border-[#EF4444]/25 text-[#5c5850] cursor-not-allowed'
                          : 'bg-[#0a101a] border-[#C8AA6E]/25 hover:border-[#C8AA6E]/70 text-[#c7c0b0]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={getRuneIconUrl(r.id)}
                          alt={r.name}
                          className={`w-7 h-7 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] ${
                            voidBlocked ? 'grayscale opacity-45' : ''
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="font-display text-[10px] font-bold truncate">
                            {active ? `#${idx + 1} ` : ''}
                            {r.name}
                          </div>
                          <div className="text-[8.5px] text-[#8c8577] truncate">{r.meaning}</div>
                        </div>
                      </div>
                      <span className="font-mono-num text-[9px] text-[#C8AA6E] shrink-0">
                        {r.minManaLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : activeBench === 'organic_hilt' ? (
          /* ================================================================
             BENCH 3: ORGANIC HILT, CENTER OF GRAVITY & HAZARD INSULATION
             ================================================================ */
          <div className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 space-y-2.5">
              <div className="p-2.5 bg-[#070b12] border border-[#C8AA6E]/35 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono-num text-[#A09B8C]">
                  <span>POMMEL (SPEED)</span>
                  <span className="text-[#C8AA6E] font-bold">{organicEval.balanceLabel}</span>
                  <span>TIP (CLEAVE)</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={discipline.balancePointPct}
                  onChange={(e) =>
                    onChangeDiscipline({
                      ...discipline,
                      balancePointPct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#C8AA6E] cursor-pointer"
                />
                <div className="text-[10px] text-[#0AC8B9] font-mono-num">
                  Ergonomi: {organicEval.speedBonusNote}
                </div>
              </div>

              {selectedOrganic && (
                <div className="flex items-center gap-3 p-2 bg-[#070b12]/90 border border-[#C8AA6E]/30">
                  <img
                    src={getOrganicIconUrl(selectedOrganic.id)}
                    alt={selectedOrganic.name}
                    className="w-12 h-12 object-contain shrink-0 drop-shadow-[0_0_12px_rgba(200,170,110,0.4)]"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold text-[#F0E6D2] truncate">
                      {selectedOrganic.name}
                    </div>
                    <div className="font-mono-num text-[9.5px] text-[#C8AA6E]">
                      {selectedOrganic.category} · {selectedOrganic.rarity} · Max H≤T{selectedOrganic.maxHeatTier}
                    </div>
                  </div>
                </div>
              )}

              <RuneterraKeywordPill
                fullWidth
                tone={organicEval.hazardSolved ? 'teal' : 'danger'}
              >
                {organicEval.hazardNote}
              </RuneterraKeywordPill>

              <div className="flex flex-wrap gap-1.5">
                <RuneterraKeywordPill tone="gold">
                  {organicEval.epiBonusPct >= 0 ? '+' : ''}
                  {organicEval.epiBonusPct}% EPI
                </RuneterraKeywordPill>
                <RuneterraKeywordPill tone="teal">
                  {organicEval.durabilityDelta >= 0 ? '+' : ''}
                  {organicEval.durabilityDelta} DURABILITY
                </RuneterraKeywordPill>
              </div>
            </div>

            <div className="md:col-span-6 space-y-1.5 max-h-[34vh] overflow-y-auto rt-scroll pr-1">
              <button
                type="button"
                onClick={() => onChangeSelection({ ...selection, organicId: null })}
                className={`rt-chamfer-4 w-full px-2.5 py-1.5 text-left font-mono-num text-[10px] border transition ${
                  !selection.organicId
                    ? 'bg-[#251f14] border-[#C8AA6E] text-[#F0E6D2]'
                    : 'bg-[#0a101a] border-[#C8AA6E]/25 text-[#8c8577]'
                }`}
              >
                — BARE METAL HILT (NO INSULATION) —
              </button>
              {organics.map((o) => {
                const active = selection.organicId === o.id;
                const willBurn = primaryMetal.thermalTier > o.maxHeatTier;
                const voidWither = primaryMetal.id === 'voidsteel' && o.isManaDependent;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      onChangeSelection({ ...selection, organicId: o.id });
                    }}
                    className={`rt-chamfer-4 w-full px-2.5 py-1.5 text-left border transition flex items-center justify-between gap-2.5 ${
                      active
                        ? 'bg-[#251f14] border-[#C8AA6E] text-[#F0E6D2]'
                        : 'bg-[#0a101a] border-[#C8AA6E]/25 hover:border-[#C8AA6E]/70 text-[#c7c0b0]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={getOrganicIconUrl(o.id)}
                        alt={o.name}
                        className="w-8 h-8 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                      />
                      <div className="min-w-0">
                        <div className="font-display text-[10px] font-bold truncate">
                          {o.name}{' '}
                          {o.category === 'Human-Taboo' && (
                            <span className="text-[#EF4444]">[TABOO]</span>
                          )}
                        </div>
                        <div className="text-[9px] text-[#8c8577] truncate">{o.effect}</div>
                      </div>
                    </div>
                    <span
                      className={`font-mono-num text-[9px] font-bold shrink-0 ${
                        willBurn || voidWither ? 'text-[#EF4444]' : 'text-[#0AC8B9]'
                      }`}
                    >
                      {voidWither ? 'VOID!' : `H≤T${o.maxHeatTier}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* ================================================================
             BENCH 4: CORE & KINETIC CALIBRATION (VALVE BACKPRESSURE)
             ================================================================ */
          <div className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 space-y-2.5">
              <div className="p-2.5 bg-[#070b12] border border-[#EF4444]/35 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono-num">
                  <span className="text-[#A09B8C]">KATUP VENTILASI BACKPRESSURE</span>
                  <span className="text-[#0AC8B9] font-bold">
                    ZONA HARMONI: {coreEval.sweetMin}%–{coreEval.sweetMax}%
                  </span>
                </div>
                <div className="relative h-4 bg-[#0e1624] border border-[#C8AA6E]/30 overflow-hidden">
                  <div
                    style={{
                      left: `${coreEval.sweetMin}%`,
                      width: `${Math.max(6, coreEval.sweetMax - coreEval.sweetMin)}%`,
                    }}
                    className="absolute top-0 bottom-0 bg-[#0AC8B9]/40 border-x border-[#0AC8B9]"
                  />
                  <div
                    style={{ left: `${discipline.coreValvePct}%` }}
                    className="absolute top-0 bottom-0 w-1.5 -ml-0.5 bg-[#F0E6D2]"
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={discipline.coreValvePct}
                  onChange={(e) =>
                    onChangeDiscipline({
                      ...discipline,
                      coreValvePct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#0AC8B9] cursor-pointer"
                />
              </div>

              {selectedCore && (
                <div className="flex items-center gap-3 p-2 bg-[#070b12]/90 border border-[#0AC8B9]/35">
                  <img
                    src={getCoreIconUrl(selectedCore.id)}
                    alt={selectedCore.name}
                    className="w-12 h-12 object-contain shrink-0 drop-shadow-[0_0_12px_rgba(10,200,185,0.45)]"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold text-[#F0E6D2] truncate">
                      {selectedCore.name}
                    </div>
                    <div className="font-mono-num text-[9.5px] text-[#0AC8B9]">
                      {selectedCore.rarity} · {selectedCore.affinity} · OUT {selectedCore.energyOutput}
                    </div>
                  </div>
                </div>
              )}

              <RuneterraKeywordPill
                fullWidth
                tone={
                  coreEval.status === 'harmonic'
                    ? 'teal'
                    : coreEval.status === 'fracture'
                    ? 'danger'
                    : coreEval.status === 'overclocked'
                    ? 'amber'
                    : 'gold'
                }
              >
                {coreEval.label}
              </RuneterraKeywordPill>
              <p className="text-[10px] text-[#c7c0b0] leading-snug">{coreEval.detail}</p>
            </div>

            <div className="md:col-span-6 space-y-1.5 max-h-[34vh] overflow-y-auto rt-scroll pr-1">
              <button
                type="button"
                onClick={() => onChangeSelection({ ...selection, coreId: null })}
                className={`rt-chamfer-4 w-full px-2.5 py-1.5 text-left font-mono-num text-[10px] border transition ${
                  !selection.coreId
                    ? 'bg-[#251f14] border-[#C8AA6E] text-[#F0E6D2]'
                    : 'bg-[#0a101a] border-[#C8AA6E]/25 text-[#8c8577]'
                }`}
              >
                — NO POWER CORE (ZERO-MANA) —
              </button>
              {cores.map((c) => {
                const active = selection.coreId === c.id;
                const diffBp = c.energyOutput - effectiveManaCap;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      onChangeSelection({ ...selection, coreId: c.id });
                    }}
                    className={`rt-chamfer-4 w-full px-2.5 py-1.5 text-left border transition flex items-center justify-between gap-2.5 ${
                      active
                        ? 'bg-[#251f14] border-[#C8AA6E] text-[#F0E6D2]'
                        : 'bg-[#0a101a] border-[#C8AA6E]/25 hover:border-[#C8AA6E]/70 text-[#c7c0b0]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={getCoreIconUrl(c.id)}
                        alt={c.name}
                        className="w-8 h-8 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                      />
                      <div className="min-w-0">
                        <div className="font-display text-[10px] font-bold truncate">{c.name}</div>
                        <div className="text-[8.5px] text-[#8c8577] truncate">
                          {c.rarity} · {c.affinity}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`font-mono-num text-[9px] font-bold shrink-0 ${
                        diffBp > 20
                          ? 'text-[#EF4444]'
                          : diffBp > 0
                          ? 'text-[#F59E0B]'
                          : 'text-[#0AC8B9]'
                      }`}
                    >
                      OUT {c.energyOutput} / CAP {effectiveManaCap}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </RuneterraPanel>
    </div>
  );
};
