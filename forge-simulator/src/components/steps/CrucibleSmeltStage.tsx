import React from 'react';
import { POE_UI } from '../../data/poeAssets';
import type { SmeltJob } from '../../store/useGameStore';
import { RuneterraProgressBar } from '../ui/RuneterraPrimitives';

interface CrucibleSmeltStageProps {
  activeJob: SmeltJob | null;
  metalName: string;
  burstLabel: string | null;
  burstMetalId: string | null;
  totalQueued: number;
}

const MOLTEN_GLOW: Record<string, string> = {
  copper: 'rgba(234, 88, 12, 0.72)',
  iron: 'rgba(249, 115, 22, 0.72)',
  silver: 'rgba(216, 226, 240, 0.65)',
  gold: 'rgba(234, 179, 8, 0.75)',
  mythril: 'rgba(56, 189, 248, 0.75)',
  froststeel: 'rgba(34, 211, 238, 0.75)',
  thalassite: 'rgba(14, 165, 233, 0.75)',
  magmaite: 'rgba(220, 38, 38, 0.8)',
  voidsteel: 'rgba(168, 85, 247, 0.8)',
  solarite: 'rgba(245, 158, 11, 0.85)',
};

/**
 * Path of Exile Oil-Painted Crucible Molten-Pour Stage (ZERO SVG!).
 * Renders painted `crucible-stage.png` inside a carved stone frame with dynamic
 * metal-tinted molten glow and real-time progress bar.
 */
export const CrucibleSmeltStage: React.FC<CrucibleSmeltStageProps> = ({
  activeJob,
  metalName,
  burstLabel,
  burstMetalId,
  totalQueued,
}) => {
  if (!activeJob && !burstLabel) return null;

  const activeId = activeJob?.metalId ?? burstMetalId ?? 'iron';
  const glowColor = MOLTEN_GLOW[activeId] ?? MOLTEN_GLOW.iron;

  const pct = activeJob
    ? Math.max(0, Math.min(100, Math.round((activeJob.progressSec / activeJob.secPerIngot) * 100)))
    : 78;

  const phaseText =
    !activeJob || pct >= 55
      ? pct >= 88
        ? '✦ INGOT CAST!'
        : 'POURING MOLTEN METAL...'
      : 'MELTING ORE...';

  return (
    <div className="pointer-events-none w-full max-w-[390px] mx-auto animate-step-enter select-none">
      <div className="poe-stone-panel p-2.5 space-y-2" data-accent="amber">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <img src={POE_UI.icons.crucible} alt="" className="w-4 h-4 object-contain shrink-0" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#f6dfaa] truncate">
              {burstLabel ?? `CRUCIBLE · ${metalName.toUpperCase()}`}
            </span>
          </div>
          <span className="font-mono-num text-[10px] font-bold text-[#89e8f0] shrink-0">
            {phaseText}
          </span>
        </div>

        {/* Oil-Painted Crucible Pour Stage */}
        <div className="relative w-full h-[142px] overflow-hidden border border-[#5d4b33] bg-[#070608]">
          <img
            src={POE_UI.props.crucibleStage}
            alt="Kuali Peleburan Khor-Vael"
            draggable={false}
            className="w-full h-full object-contain"
          />
          <div
            className="absolute inset-0 pointer-events-none mix-blend-screen animate-pulse"
            style={{
              background: `radial-gradient(circle at 52% 55%, ${glowColor} 0%, transparent 60%)`,
            }}
          />
          <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_22px_rgba(0,0,0,0.92)]" />
        </div>

        <RuneterraProgressBar
          label={totalQueued > 0 ? `CRUCIBLE QUEUE: ×${totalQueued}` : 'INSTANT CAST'}
          valueLabel={`${pct}%`}
          value={pct}
          max={100}
          tone="molten"
          size="thin"
        />
      </div>
    </div>
  );
};
