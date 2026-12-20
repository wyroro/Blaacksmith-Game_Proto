import React from 'react';
import type { ItemFormPreset } from '../../data/itemForms';
import { POE_UI } from '../../data/poeAssets';
import type { MetalEntry, StudioForgeSession } from '../../types/forge';
import { getFormIconUrl } from '../../utils/assetIcons';
import type { AnvilStrikeEvent } from '../../types/forge';
import { RuneterraProgressBar } from '../ui/RuneterraPrimitives';

interface AnvilStrikeStageProps {
  primaryMetal: MetalEntry;
  targetForm: ItemFormPreset;
  session: StudioForgeSession;
  strikeEvent: AnvilStrikeEvent | null;
  kintsugiActive: boolean;
}

/**
 * Path of Exile Oil-Painted Anvil Forging Stage (ZERO SVG!).
 * Uses hand-painted raster PNG (`anvil-stage.png`) inside a carved obsidian window
 * with triggered hammer impact flash, recoil shake, heat glow & 4-stage progress.
 */
export const AnvilStrikeStage: React.FC<AnvilStrikeStageProps> = ({
  primaryMetal,
  targetForm,
  session,
  strikeEvent,
  kintsugiActive,
}) => {
  const pct = Math.max(0, Math.min(100, Math.round(session.shapeProgress)));
  const stageIndex = pct >= 100 ? 3 : pct >= 65 ? 2 : pct >= 30 ? 1 : 0;
  const stageNames = ['ROUGH INGOT', 'DRAWN BAR', 'TAPERED BLANK', 'MASTER SHAPE'];

  const heatOpacity = Math.max(0.12, Math.min(0.85, session.heat / 100));
  const impactTint =
    strikeEvent?.quality === 'perfect'
      ? 'rgba(255, 232, 130, 0.85)'
      : strikeEvent?.quality === 'sloppy'
      ? 'rgba(220, 56, 56, 0.82)'
      : 'rgba(245, 146, 54, 0.72)';

  return (
    <div className="pointer-events-none w-full max-w-[390px] mx-auto flex flex-col items-center justify-center select-none">
      <div
        key={strikeEvent ? `poe-anvil-hit-${strikeEvent.id}` : 'poe-anvil-idle'}
        className={`poe-stone-panel w-full p-2.5 space-y-2 ${
          strikeEvent && (strikeEvent.quality === 'sloppy' || strikeEvent.technique === 'heavy')
            ? 'animate-anvil-shake'
            : ''
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <img src={POE_UI.icons.anvil} alt="" className="w-4 h-4 object-contain shrink-0" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#f6dfaa] truncate">
              {primaryMetal.name} {targetForm.name}
            </span>
          </div>
          <span className="font-mono-num text-[10.5px] font-bold text-[#df742c] shrink-0">
            {stageNames[stageIndex]} ({pct}%)
          </span>
        </div>

        {/* Oil-Painted Anvil & Hammer Viewport */}
        <div className="relative w-full h-[185px] overflow-hidden border border-[#5d4b33] bg-[#070608]">
          <img
            src={POE_UI.props.anvilStage}
            alt="Paron Tempa Khor-Vael"
            draggable={false}
            className="w-full h-full object-contain transition-transform duration-150"
            style={{
              transform: strikeEvent ? 'scale(1.045)' : 'scale(1)',
              filter: session.anvilFractured
                ? 'saturate(0.45) contrast(1.2) brightness(0.75)'
                : `brightness(${0.85 + heatOpacity * 0.35}) contrast(1.08)`,
            }}
          />

          {/* Dynamic Molten Heat Glow centered over blade blank */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-screen transition-opacity duration-200"
            style={{
              opacity: session.anvilFractured ? 0.2 : heatOpacity * 0.72,
              background:
                'radial-gradient(circle at 48% 42%, rgba(255,174,66,0.75) 0%, rgba(217,70,22,0.28) 32%, transparent 62%)',
            }}
          />

          {/* Progressive Weapon Silhouette Morphing on the Anvil (Ingot -> Shaped Blade!) */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <img
              src={getFormIconUrl(targetForm.id)}
              alt=""
              className="w-24 h-24 object-contain transition-all duration-300"
              style={{
                opacity: 0.25 + (pct / 100) * 0.72,
                transform: `scale(${0.65 + (pct / 100) * 0.42}) rotate(${-18 + (pct / 100) * 18}deg)`,
                filter:
                  pct < 95
                    ? `brightness(${1.15 + heatOpacity * 0.75}) sepia(${0.85 - (pct / 100) * 0.45}) hue-rotate(-14deg) drop-shadow(0 0 14px rgba(255,146,43,0.85))`
                    : 'brightness(1.25) drop-shadow(0 0 18px rgba(247,223,164,0.9))',
              }}
            />
          </div>

          {/* Animated Hammer Swing Emblem & Directional Spark Shower on Every Strike */}
          <img
            key={strikeEvent ? `hammer-swing-${strikeEvent.id}` : 'hammer-rest'}
            src={POE_UI.icons.anvil}
            alt=""
            className={`absolute right-4 top-3 w-12 h-12 object-contain pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] ${
              strikeEvent ? 'animate-hammer-swing' : 'opacity-70 -rotate-24'
            }`}
          />

          {/* Triggered Strike Impact Flash, Spark Spray & Feedback Banner */}
          {strikeEvent && (
            <>
              <div
                className="absolute inset-0 pointer-events-none mix-blend-screen animate-shockwave-ring"
                style={{
                  background: `radial-gradient(circle at 48% 44%, ${impactTint} 0%, transparent 55%)`,
                }}
              />
              {[
                { sx: '-56px', sy: '-34px' },
                { sx: '58px', sy: '-32px' },
                { sx: '-42px', sy: '-52px' },
                { sx: '44px', sy: '-48px' },
                { sx: '-64px', sy: '-12px' },
                { sx: '66px', sy: '-14px' },
                { sx: '12px', sy: '-58px' },
                { sx: '-14px', sy: '-54px' },
              ].map((sp, i) => (
                <span
                  key={`${strikeEvent.id}-sp-${i}`}
                  className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full pointer-events-none animate-spark-spray"
                  style={
                    {
                      background:
                        strikeEvent.quality === 'perfect'
                          ? '#fff4b8'
                          : strikeEvent.quality === 'sloppy'
                          ? '#ff6b6b'
                          : '#ffaa44',
                      boxShadow: '0 0 8px currentColor',
                      '--sx': sp.sx,
                      '--sy': sp.sy,
                    } as React.CSSProperties
                  }
                />
              ))}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-[#0d0c10]/92 border border-[#b89154] shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
                <span
                  className={`font-display text-[11px] font-black tracking-[0.14em] uppercase whitespace-nowrap ${
                    strikeEvent.quality === 'perfect'
                      ? 'text-[#f7dfa4]'
                      : strikeEvent.quality === 'sloppy'
                      ? 'text-[#ff8b85]'
                      : 'text-[#ffd4a6]'
                  }`}
                >
                  {strikeEvent.quality === 'perfect'
                    ? '✦ PERFECT STRIKE!'
                    : strikeEvent.quality === 'sloppy'
                    ? '⚠ SLOPPY HIT!'
                    : 'STRIKE!'}
                </span>
              </div>
            </>
          )}

          {/* Kintsugi Gold Fracture Overlay */}
          {session.anvilFractured && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#180709]/65">
              <span className="px-3 py-1 bg-[#2a0f12] border border-[#e05252] font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[#ffb4b0]">
                {kintsugiActive
                  ? '✦ GOLD FRACTURE — KINTSUGI READY'
                  : '⚠ STRUCTURAL FRACTURE (STRESS 100%)'}
              </span>
            </div>
          )}

          {/* Soft dark vignette blending painted artwork into stone border */}
          <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_24px_rgba(0,0,0,0.92)]" />
        </div>

        {/* 4-Stage Progress & Heat Strip */}
        <div className="grid grid-cols-2 gap-2.5 px-0.5">
          <RuneterraProgressBar
            label="SHAPE PROGRESS"
            valueLabel={`${pct}%`}
            value={pct}
            max={100}
            tone={pct >= 100 ? 'teal' : 'gold'}
            size="thin"
          />
          <RuneterraProgressBar
            label="BLADE HEAT"
            valueLabel={`${Math.round(session.heat)}°`}
            value={session.heat}
            max={100}
            tone={session.heat >= 70 ? 'molten' : session.heat >= 35 ? 'gold' : 'danger'}
            size="thin"
          />
        </div>
      </div>
    </div>
  );
};
