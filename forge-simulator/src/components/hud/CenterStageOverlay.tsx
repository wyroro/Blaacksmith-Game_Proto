import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  DisciplineFinishingState,
  FinishingBenchId,
} from '../../data/finishingBenches';
import type {
  BlacksmithConfig,
  CoreEntry,
  LiveMetallurgyPreview,
  MetalEntry,
  OrganicEntry,
  RuneEntry,
  StudioForgeSession,
  StudioStep,
  WorkbenchSelection,
} from '../../types/forge';
import { getFormIconUrl } from '../../utils/assetIcons';
import { evaluateQuenchSubmersion, getQuenchMediumById } from '../../utils/metallurgyMath';
import type { AnvilStrikeEvent } from '../../types/forge';
import { AnvilStrikeStage } from '../steps/AnvilStrikeStage';
import { DisciplineFinishingHub } from '../steps/DisciplineFinishingHub';
import { RuneterraKeywordPill, RuneterraPanel } from '../ui/RuneterraPrimitives';

interface CenterStageOverlayProps {
  currentStep: StudioStep;
  smith: BlacksmithConfig;
  allocatedNodeIds: string[];
  sandboxUnlockAll: boolean;
  coins: number;
  manaStones: number;
  primaryMetal: MetalEntry;
  secondaryMetal: MetalEntry | null;
  cores: CoreEntry[];
  organics: OrganicEntry[];
  runes: RuneEntry[];
  selection: WorkbenchSelection;
  preview: LiveMetallurgyPreview;
  session: StudioForgeSession;
  strikeEvent?: AnvilStrikeEvent | null;
  discipline: DisciplineFinishingState;
  onChangeSelection: (next: WorkbenchSelection) => void;
  onChangeDiscipline: (next: DisciplineFinishingState) => void;
  onHireRelayBench: (
    benchId: FinishingBenchId,
    coinCost: number,
    manaCost: number,
    guildName: string
  ) => void;
}

/**
 * Center Stage Overlay for Forge Steps 4 (Quench Result) & 5 (4 Separate Specialized Finishing Benches).
 * Steps 1–3 leave center stage 100% open for the Hero BlacksmithActor & Anvil Close-Up!
 */
export const CenterStageOverlay: React.FC<CenterStageOverlayProps> = ({
  currentStep,
  smith,
  allocatedNodeIds,
  sandboxUnlockAll,
  coins,
  manaStones,
  primaryMetal,
  secondaryMetal,
  cores,
  organics,
  runes,
  selection,
  preview,
  session,
  strikeEvent = null,
  discipline,
  onChangeSelection,
  onChangeDiscipline,
  onHireRelayBench,
}) => {
  if (currentStep === 1) {
    return null;
  }

  // STEP 2: ANIMATED FURNACE HEATING STAGE (Billet Glow + Rising Ember Particles!)
  if (currentStep === 2) {
    const heatPct = Math.max(0, Math.min(100, Math.round(session.heat)));
    const heatColor =
      heatPct < 30
        ? 'rgba(148, 163, 184, 0.35)'
        : heatPct < 60
        ? 'rgba(220, 38, 38, 0.72)'
        : heatPct < 88
        ? 'rgba(249, 115, 22, 0.88)'
        : 'rgba(254, 240, 138, 0.96)';
    const tempStage =
      heatPct < 30
        ? 'COLD BILLET'
        : heatPct < 60
        ? 'CHERRY RED HEAT'
        : heatPct < 88
        ? 'FORGING ORANGE GLOW'
        : 'WHITE-HOT CRITICAL';

    return (
      <div className="pointer-events-none w-full max-w-[390px] mx-auto animate-step-enter select-none">
        <div className="poe-stone-panel w-full p-2.5 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#f6dfaa] truncate">
              STAGE 1 · FURNACE HEATING
            </span>
            <span className="font-mono-num text-[10.5px] font-bold text-[#ff9f43]">
              {tempStage} ({heatPct}%)
            </span>
          </div>
          <div className="relative w-full h-[170px] overflow-hidden border border-[#5d4b33] bg-[#0a0504] flex items-center justify-center">
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background: `radial-gradient(circle at 50% 62%, ${heatColor} 0%, rgba(124,25,11,0.35) 48%, rgba(8,4,4,0.95) 85%)`,
              }}
            />
            {[16, 30, 44, 58, 72, 84].map((leftPct, i) => (
              <span
                key={`ember-${i}`}
                className="absolute bottom-3 w-1.5 h-1.5 rounded-full bg-[#ffd479] animate-ember-rise"
                style={{
                  left: `${leftPct}%`,
                  animationDelay: `${i * 0.24}s`,
                  boxShadow: '0 0 10px #ff7b29',
                }}
              />
            ))}
            <img
              src={getFormIconUrl(preview.targetForm.id)}
              alt={preview.targetForm.name}
              className="relative w-24 h-24 object-contain transition-all duration-300"
              style={{
                filter:
                  heatPct < 30
                    ? 'grayscale(0.85) brightness(0.7)'
                    : `brightness(${1.05 + (heatPct / 100) * 0.9}) sepia(0.8) hue-rotate(-18deg) drop-shadow(0 0 ${10 + heatPct * 0.22}px ${heatColor})`,
              }}
            />
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-[#0d0c10]/90 border border-[#b89154]/70 font-mono-num text-[10px] text-[#f6dfaa]">
              {primaryMetal.name} · HOLD BELLOWS TO REACH SWEET ZONE
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STEP 6: ANIMATED HONING & RUNE-GLOW SWEEP STAGE BEFORE FINAL REVEAL
  if (currentStep === 6) {
    return (
      <div className="pointer-events-none w-full max-w-[390px] mx-auto animate-step-enter select-none">
        <div className="poe-stone-panel w-full p-2.5 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#f6dfaa]">
              STAGE 4 · HONING &amp; EDGE POLISH
            </span>
            <span className="font-mono-num text-[10.5px] font-bold text-[#0AC8B9]">
              READY TO COMPLETE
            </span>
          </div>
          <div className="relative w-full h-[170px] overflow-hidden border border-[#C8AA6E]/60 bg-[#070b14] flex items-center justify-center">
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(242,207,131,0.32) 0%, rgba(10,200,185,0.12) 45%, rgba(7,11,20,0.96) 85%)',
              }}
            />
            <div className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-light-sweep" />
            <img
              src={getFormIconUrl(preview.targetForm.id)}
              alt={preview.targetForm.name}
              className="relative w-28 h-28 object-contain animate-weapon-float drop-shadow-[0_0_22px_rgba(242,207,131,0.75)]"
            />
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-[#0d0c10]/90 border border-[#0AC8B9]/60 font-mono-num text-[10px] text-[#7ee8df]">
              FINALIZE TO REVEAL MASTERWORK STATS
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STEP 3: TRIGGERED ANVIL HAMMERING & MORPHING INGOT STAGE
  if (currentStep === 3) {
    return (
      <AnvilStrikeStage
        primaryMetal={primaryMetal}
        targetForm={preview.targetForm}
        session={session}
        strikeEvent={strikeEvent}
        kintsugiActive={smith.keystones.kintsugiDoctrine}
      />
    );
  }

  // STEP 4: COMPACT QUENCH ALTAR & SUBMERSION FEEDBACK
  if (currentStep === 4) {
    const selectedMedium = getQuenchMediumById(session.quenchMediumId);
    const liveEval =
      session.quenchResult ??
      evaluateQuenchSubmersion(
        primaryMetal,
        secondaryMetal,
        selectedMedium,
        smith.keystones.kintsugiDoctrine
      );
    const isKintsugi = Boolean(
      session.quenchResult?.kintsugiRescued ||
        (session.anvilFractured && smith.keystones.kintsugiDoctrine)
    );

    return (
      <div className="w-full max-w-md mx-auto animate-step-enter">
        <RuneterraPanel
          title={`${primaryMetal.name} ${preview.targetForm.name}`}
          subtitle={selectedMedium.name.toUpperCase()}
          accent={
            isKintsugi
              ? 'amber'
              : session.quenched && liveEval.hairlineFracture
              ? 'danger'
              : 'teal'
          }
        >
          <div className="p-4 flex flex-col items-center gap-3 text-center">
            <div
              key={session.quenched ? 'quench-done' : `quench-ready-${session.quenchMediumId}`}
              className="relative w-full h-36 overflow-hidden border border-[#C8AA6E]/75 bg-[#070B12] flex items-center justify-center shadow-[0_0_24px_rgba(10,200,185,0.28)]"
            >
              {/* Liquid bath wave glow */}
              <div
                className="absolute inset-x-0 bottom-0 h-16 transition-all duration-500"
                style={{
                  background: isKintsugi
                    ? 'linear-gradient(to top, rgba(245,158,11,0.52), transparent)'
                    : 'linear-gradient(to top, rgba(10,200,185,0.45), transparent)',
                }}
              />
              {/* Animated Billowing Steam Plumes on Quench */}
              {session.quenched &&
                [20, 36, 50, 64, 80].map((leftPct, i) => (
                  <span
                    key={`steam-${i}`}
                    className="absolute bottom-5 w-10 h-10 rounded-full blur-md pointer-events-none animate-steam-plume"
                    style={{
                      left: `${leftPct}%`,
                      background: isKintsugi
                        ? 'rgba(253, 224, 71, 0.45)'
                        : 'rgba(224, 242, 254, 0.48)',
                      animationDelay: `${i * 0.25}s`,
                    }}
                  />
                ))}
              <img
                src={getFormIconUrl(preview.targetForm.id)}
                alt={preview.targetForm.name}
                className={`relative w-24 h-24 object-contain ${
                  session.quenched ? 'animate-quench-plunge' : ''
                } ${
                  session.quenched && liveEval.hairlineFracture && !isKintsugi
                    ? 'grayscale brightness-75'
                    : ''
                }`}
              />
              <span className="absolute top-1.5 right-2 font-mono-num text-[9.5px] uppercase tracking-wider text-[#9ee8e2]">
                STAGE 3 · {session.quenched ? 'QUENCHED' : 'READY TO SUBMERGE'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <RuneterraKeywordPill tone="teal">QSI {liveEval.qsi.toFixed(2)}</RuneterraKeywordPill>
              <RuneterraKeywordPill tone="gold">
                +{selectedMedium.hardnessBonus} HRD
              </RuneterraKeywordPill>
            </div>

            {session.quenched && session.quenchResult && (
              <div className="w-full pt-2 border-t border-[#C8AA6E]/25 space-y-1.5 text-left">
                <RuneterraKeywordPill
                  fullWidth
                  tone={
                    isKintsugi
                      ? 'gold'
                      : session.quenchResult.hairlineFracture
                      ? 'danger'
                      : session.quenchResult.quenchStress
                      ? 'amber'
                      : 'teal'
                  }
                >
                  {isKintsugi ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5" /> KINTSUGI SALVAGE — GOLDEN VEINS
                    </>
                  ) : session.quenchResult.hairlineFracture ? (
                    <>
                      <XCircle className="w-3.5 h-3.5" /> HAIRLINE FRACTURE
                    </>
                  ) : session.quenchResult.quenchStress ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" /> QUENCH STRESS (-15% DUR)
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> PERFECT TEMPERING
                    </>
                  )}
                </RuneterraKeywordPill>
                <p className="text-[11px] text-[#c7c0b0] leading-snug">
                  {session.quenchResult.detail}
                </p>
              </div>
            )}
          </div>
        </RuneterraPanel>
      </div>
    );
  }

  // STEP 5: 4 SEPARATE SPECIALIZED FINISHING BENCHES (Build-Gated + Multi-Smith Relay Forging)
  return (
    <DisciplineFinishingHub
      smith={smith}
      allocatedNodeIds={allocatedNodeIds}
      sandboxUnlockAll={sandboxUnlockAll}
      coins={coins}
      manaStones={manaStones}
      primaryMetal={primaryMetal}
      cores={cores}
      organics={organics}
      runes={runes}
      selection={selection}
      preview={preview}
      session={session}
      discipline={discipline}
      onChangeSelection={onChangeSelection}
      onChangeDiscipline={onChangeDiscipline}
      onHireRelayBench={onHireRelayBench}
    />
  );
};
