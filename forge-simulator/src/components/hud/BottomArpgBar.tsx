import React from 'react';
import {
  ArrowLeft,
  Lock,
  RotateCcw,
  Skull,
} from 'lucide-react';
import { UI_KIT_SKILLS } from '../../data/uiKitManifest';
import { getQuenchIconUrl } from '../../utils/assetIcons';
import type {
  BlacksmithConfig,
  FurnaceHeatProfile,
  LiveMetallurgyPreview,
  MetalEntry,
  QuenchMediumId,
  StudioForgeSession,
  StudioStep,
} from '../../types/forge';
import type { ForgingDifficultyParams } from '../../utils/difficultyMath';
import { evaluateQuenchSubmersion, QUENCH_MEDIA } from '../../utils/metallurgyMath';
import {
  RuneterraButton,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraProgressBar,
} from '../ui/RuneterraPrimitives';

export type AnvilTechnique = 'heavy' | 'precision' | 'fold';

interface BottomArpgBarProps {
  currentStep: StudioStep;
  smith: BlacksmithConfig;
  primaryMetal: MetalEntry;
  secondaryMetal: MetalEntry | null;
  preview: LiveMetallurgyPreview;
  heatProfile: FurnaceHeatProfile;
  difficulty: ForgingDifficultyParams;
  session: StudioForgeSession;
  onResetBurnedIngot: () => void;
  needlePos: number;
  isHitStopped: boolean;
  selectedTech: AnvilTechnique;
  onSelectAndStrike: (tech: AnvilTechnique) => void;
  onReheat: () => void;
  onSelectQuench: (id: QuenchMediumId) => void;
  onBackToBlueprint: () => void;
  onFinalize: () => void;
}

/**
 * Compact Bottom-Center Interactive Stage Controls (100% RuneterraPrimitives)
 * - Step 1, 5, 6: RETURNS NULL so bottom-center stays 100% clean (Dial Button drives IGNITE / FORGE!)
 * - Step 2: Sleek Furnace Heat + Core Soak meter bar
 * - Step 3: 3 sharp telemetry bars + 60 FPS Timing Bar + 4 Bronze Art-Deco Skill Slots ([1][2][3][R])
 * - Step 4: 5 Quench Medium selector slots ([1–5]) + Immersion Depth meter
 */
export const BottomArpgBar: React.FC<BottomArpgBarProps> = ({
  currentStep,
  smith,
  primaryMetal,
  secondaryMetal,
  heatProfile,
  difficulty,
  session,
  onResetBurnedIngot,
  needlePos,
  isHitStopped,
  selectedTech,
  onSelectAndStrike,
  onReheat,
  onSelectQuench,
  onBackToBlueprint,
  onFinalize,
}) => {
  // Keep bottom-center completely clear on Blueprint (Step 1), Assembly (Step 5), and Enchant (Step 6)
  if (currentStep === 1 || currentStep === 5 || currentStep === 6) {
    return null;
  }

  const canHeavyStrike = session.heat >= heatProfile.workMin;
  const anvilDone = session.shapeProgress >= 100 || session.anvilFractured;
  const sweetHalf = difficulty.sweetSpotWidth / 2;
  const sweetStart = 50 - sweetHalf;
  const sweetEnd = 50 + sweetHalf;

  return (
    <div className="w-full max-w-2xl">
      {/* STEP 2: FURNACE HEAT & CORE SOAK TELEMETRY BAR */}
      {currentStep === 2 && (
        <RuneterraPanel accent={session.furnaceBurned ? 'danger' : 'amber'}>
          <div className="p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 kv-tabular text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#F0E6D2] uppercase tracking-wider">
                <img
                  src={UI_KIT_SKILLS.pumpBellows}
                  alt="Pump Bellows"
                  className="w-5 h-5 object-cover border border-[#C8AA6E]/60"
                />
                FURNACE HEAT:{' '}
                <strong className="text-xs text-[#F59E0B]">{Math.round(session.heat)}°</strong>
              </span>
              <div className="flex items-center gap-1.5">
                {session.furnaceBurned ? (
                  <RuneterraKeywordPill tone="danger">OVERHEATED · SLAG</RuneterraKeywordPill>
                ) : (
                  <>
                    <RuneterraKeywordPill tone="teal">
                      OPT {heatProfile.optimalMin}-{heatProfile.optimalMax}%
                    </RuneterraKeywordPill>
                    <RuneterraKeywordPill tone="danger">
                      BURN &gt;{heatProfile.burnLimit}%
                    </RuneterraKeywordPill>
                  </>
                )}
              </div>
            </div>

            {/* Sharp Horizontal Furnace Heat Meter */}
            <div className="relative h-4 bg-[#060910] border border-[#C8AA6E]/45 overflow-hidden">
              <div
                className="absolute inset-y-0 bg-[#0AC8B9]/25 border-x border-[#0AC8B9]"
                style={{
                  left: `${heatProfile.optimalMin}%`,
                  width: `${difficulty.optimalHeatWindow}%`,
                }}
              />
              <div
                className="absolute inset-y-0 right-0 bg-[#EF4444]/30 border-l border-[#EF4444]"
                style={{ left: `${heatProfile.burnLimit}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 transition-all duration-75"
                style={{
                  width: `${session.heat}%`,
                  background: session.furnaceBurned
                    ? 'linear-gradient(90deg, #991b1b, #EF4444)'
                    : 'linear-gradient(90deg, #475569 0%, #dc2626 42%, #F59E0B 75%, #fef08a 100%)',
                }}
              />
              <div
                className="absolute inset-y-0 w-1 bg-[#FFF7E6] shadow-[0_0_8px_#fff]"
                style={{ left: `calc(${session.heat}% - 2px)` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <RuneterraProgressBar
                  label="CORE SOAK"
                  valueLabel={
                    session.coreSoak >= 100
                      ? 'SOAKED (+15 Q · -20% STR)'
                      : `${Math.round(session.coreSoak)}%`
                  }
                  value={session.coreSoak}
                  max={100}
                  tone={session.coreSoak >= 100 ? 'gold' : 'amber'}
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <RuneterraButton variant="obsidian" size="xs" onClick={onBackToBlueprint}>
                  <ArrowLeft className="w-3 h-3" /> BLUEPRINT
                </RuneterraButton>
                {session.furnaceBurned && (
                  <>
                    <RuneterraButton variant="obsidian" size="xs" onClick={onResetBurnedIngot}>
                      <RotateCcw className="w-3 h-3" /> RETRY
                    </RuneterraButton>
                    <RuneterraButton variant="danger" size="xs" onClick={onFinalize}>
                      <Skull className="w-3 h-3" /> SLAG
                    </RuneterraButton>
                  </>
                )}
              </div>
            </div>
          </div>
        </RuneterraPanel>
      )}

      {/* STEP 3: ANVIL TIMING BAR + 4 ART-DECO BRONZE SKILL SLOTS */}
      {currentStep === 3 && (
        <RuneterraPanel accent={session.anvilFractured ? 'danger' : 'gold'}>
          <div className="p-3 space-y-2.5">
            {/* 3 Sharp Telemetry Bars */}
            <div className="grid grid-cols-3 gap-2.5">
              <RuneterraProgressBar
                label="SHAPE"
                valueLabel={`${Math.round(session.shapeProgress)}%`}
                value={session.shapeProgress}
                max={100}
                tone="gold"
              />
              <RuneterraProgressBar
                label="HEAT"
                valueLabel={`${Math.round(session.heat)}°`}
                value={session.heat}
                max={100}
                tone={canHeavyStrike ? 'amber' : 'teal'}
              />
              <RuneterraProgressBar
                label="STRESS"
                valueLabel={`${Math.round(session.structuralStress)}%`}
                value={session.structuralStress}
                max={100}
                tone={
                  session.structuralStress >= 80
                    ? 'danger'
                    : session.structuralStress >= 50
                    ? 'amber'
                    : 'teal'
                }
              />
            </div>

            {/* 60 FPS Timing Bar */}
            {!anvilDone && (
              <div className="space-y-1">
                {(session.comboStreak >= 2 || session.coreSoak >= 100) && (
                  <div className="flex items-center justify-between">
                    {session.coreSoak >= 100 ? (
                      <RuneterraKeywordPill tone="gold">
                        CORE SOAKED (-20% STRESS)
                      </RuneterraKeywordPill>
                    ) : (
                      <span />
                    )}
                    {session.comboStreak >= 2 && (
                      <RuneterraKeywordPill tone="amber">
                        STREAK ×{session.comboStreak} (+{session.comboStreak * 4} Q)
                      </RuneterraKeywordPill>
                    )}
                  </div>
                )}

                <div
                  className={`relative h-6 bg-[#060910] overflow-hidden transition-all duration-75 ${
                    isHitStopped
                      ? 'border-2 border-[#fef08a] shadow-[0_0_18px_rgba(254,240,138,0.75)]'
                      : 'border border-[#C8AA6E]/55'
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#EF4444]/30 via-transparent to-[#EF4444]/30" />
                  <div
                    className="absolute inset-y-0 bg-[#F59E0B]/15 border-x border-[#F59E0B]/35"
                    style={{
                      left: `${Math.max(0, sweetStart - 14)}%`,
                      width: `${Math.min(100, sweetEnd - sweetStart + 28)}%`,
                    }}
                  />
                  <div
                    className="absolute inset-y-0 bg-[#0AC8B9]/30 border-x-2 border-[#0AC8B9] flex items-center justify-center"
                    style={{
                      left: `${sweetStart}%`,
                      width: `${sweetEnd - sweetStart}%`,
                    }}
                  >
                    {difficulty.sweetSpotWidth >= 10 && (
                      <span className="font-display text-[9px] font-bold uppercase tracking-[0.18em] text-[#F0E6D2]">
                        SWEET SPOT
                      </span>
                    )}
                  </div>
                  <div
                    className={`absolute inset-y-0 ${
                      isHitStopped
                        ? 'w-2 bg-[#fef08a] shadow-[0_0_14px_#fef08a]'
                        : 'w-1.5 bg-[#FFF7E6] shadow-[0_0_10px_#fff]'
                    }`}
                    style={{ left: `calc(${needlePos}% - 3px)` }}
                  />
                </div>
              </div>
            )}

            {/* 4 Art-Deco Bronze Skill Slots using /assets/ui-kit/04_icons_skills/ PNGs */}
            <div className="grid grid-cols-4 gap-2">
              {[
                {
                  keyLabel: '1',
                  id: 'heavy' as const,
                  title: 'HEAVY',
                  sub: '+22% SHP · +18% STR',
                  iconSrc: UI_KIT_SKILLS.heavyStrike,
                  locked: false,
                  disabled: anvilDone || !canHeavyStrike,
                  active: selectedTech === 'heavy',
                  onClick: () => onSelectAndStrike('heavy'),
                },
                {
                  keyLabel: '2',
                  id: 'precision' as const,
                  title: 'PRECISION',
                  sub: '+8% SHP · -10% STR',
                  iconSrc: UI_KIT_SKILLS.precisionTap,
                  locked: false,
                  disabled: anvilDone,
                  active: selectedTech === 'precision',
                  onClick: () => onSelectAndStrike('precision'),
                },
                {
                  keyLabel: '3',
                  id: 'fold' as const,
                  title: 'FOLD',
                  sub: secondaryMetal ? `-CLASH (×${session.foldFluxCount})` : 'ALLOY ONLY',
                  iconSrc: UI_KIT_SKILLS.foldFlux,
                  locked: false,
                  disabled: anvilDone || !secondaryMetal,
                  active: selectedTech === 'fold',
                  onClick: () => onSelectAndStrike('fold'),
                },
                {
                  keyLabel: 'R',
                  id: 'reheat' as const,
                  title: heatProfile.isPointOfNoReturn ? 'LOCKED' : 'REHEAT',
                  sub: heatProfile.isPointOfNoReturn ? 'NO RETURN' : 'TO FURNACE',
                  iconSrc: UI_KIT_SKILLS.pumpBellows,
                  locked: heatProfile.isPointOfNoReturn,
                  disabled: anvilDone || heatProfile.isPointOfNoReturn,
                  active: false,
                  onClick: onReheat,
                },
              ].map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  disabled={slot.disabled}
                  onClick={slot.onClick}
                  data-selected={slot.active ? 'true' : 'false'}
                  data-locked={slot.disabled ? 'true' : 'false'}
                  className={`kv-chamfer-card relative px-2 py-1.5 text-left flex items-center gap-2 transition ${
                    slot.disabled
                      ? 'opacity-45 cursor-not-allowed grayscale'
                      : 'cursor-pointer active:scale-95'
                  }`}
                >
                  <kbd className="absolute top-1 right-1 px-1 bg-[#090D14] border border-[#C8AA6E]/55 kv-tabular text-[8.5px] text-[#F3D68C]">
                    {slot.keyLabel}
                  </kbd>
                  <div className="relative w-8 h-8 shrink-0 border border-[#785A28]/80 overflow-hidden bg-[#090D14]">
                    <img
                      src={slot.iconSrc}
                      alt={slot.title}
                      className="w-full h-full object-cover"
                    />
                    {slot.locked && (
                      <Lock className="w-3.5 h-3.5 text-[#EF4444] absolute inset-0 m-auto drop-shadow" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pr-3">
                    <div className="kv-font-display text-[10.5px] font-bold uppercase tracking-wider text-[#F0E6D2] truncate">
                      {slot.title}
                    </div>
                    <div className="kv-tabular text-[8.5px] text-[#A89E8E] truncate">
                      {slot.sub}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </RuneterraPanel>
      )}

      {/* STEP 4: QUENCH MEDIUM SELECTOR [1–5] + IMMERSION DEPTH METER */}
      {currentStep === 4 && (
        <RuneterraPanel accent="teal">
          <div className="p-3 space-y-2.5">
            <div className="grid grid-cols-5 gap-1.5">
              {QUENCH_MEDIA.map((m, idx) => {
                const active = m.id === session.quenchMediumId;
                const sim = evaluateQuenchSubmersion(
                  primaryMetal,
                  secondaryMetal,
                  m,
                  smith.keystones.kintsugiDoctrine
                );
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={session.quenched}
                    onClick={() => onSelectQuench(m.id)}
                    className={`rt-chamfer-4 relative px-2 py-1.5 border text-left transition ${
                      active
                        ? 'bg-[#172432] border-[#C8AA6E] text-[#F0E6D2]'
                        : session.quenched
                        ? 'bg-[#0a0f18]/50 border-[#283040] opacity-50 cursor-not-allowed'
                        : 'bg-[#0d1420]/90 border-[#785A28]/55 hover:border-[#C8AA6E] text-[#c7c0b0]'
                    }`}
                  >
                    <kbd className="absolute top-1 right-1 px-1 bg-[#070B12] border border-[#C8AA6E]/45 font-mono-num text-[8px] text-[#C8AA6E]">
                      {idx + 1}
                    </kbd>
                    <div className="flex items-center gap-1.5 pr-4">
                      <img
                        src={getQuenchIconUrl(m.id)}
                        alt={m.name}
                        className="w-7 h-7 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]"
                      />
                      <div className="min-w-0">
                        <div className="font-display text-[9.5px] font-bold uppercase truncate">
                          {m.name}
                        </div>
                        <div
                          className={`font-mono-num text-[9px] font-bold mt-0.5 ${
                            sim.hairlineFracture
                              ? sim.kintsugiRescued
                                ? 'text-[#C8AA6E]'
                                : 'text-[#EF4444]'
                              : sim.quenchStress
                              ? 'text-[#F59E0B]'
                              : 'text-[#0AC8B9]'
                          }`}
                        >
                          QSI {sim.qsi.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between font-mono-num text-[10px]">
                <span className="text-[#A09B8C] uppercase">
                  IMMERSION DEPTH:{' '}
                  <strong className="text-[#F0E6D2]">{Math.round(session.quenchDepth)}%</strong>
                </span>
                <span className={session.perfectQuench ? 'text-[#C8AA6E] font-bold' : 'text-[#0AC8B9]'}>
                  {session.perfectQuench
                    ? '✦ PERFECT QUENCH (-0.25 QSI · +6 HRD)'
                    : 'HOLD [SPACE] · RELEASE AT 70%–92%'}
                </span>
              </div>
              <div className="relative h-3.5 bg-[#060910] border border-[#C8AA6E]/45 overflow-hidden">
                <div
                  className="absolute inset-y-0 bg-[#0AC8B9]/28 border-x border-[#0AC8B9]"
                  style={{ left: '70%', width: '22%' }}
                />
                <div
                  className="absolute inset-y-0 left-0 transition-all duration-75 bg-gradient-to-r from-[#0e7490] via-[#0AC8B9] to-[#fef08a]"
                  style={{ width: `${Math.min(100, session.quenchDepth)}%` }}
                />
              </div>
            </div>
          </div>
        </RuneterraPanel>
      )}
    </div>
  );
};
