import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getBlueprintRule, getCraftComponentById } from '../../data/economyData';
import { useGameStore } from '../../store/useGameStore';
import type {
  FurnaceHeatProfile,
  LiveMetallurgyPreview,
  MetalEntry,
  StudioForgeSession,
  StudioStep,
} from '../../types/forge';
import { getFormIconUrl } from '../../utils/assetIcons';
import type { ForgingDifficultyParams } from '../../utils/difficultyMath';
import {
  RuneterraButton,
  RuneterraDialButton,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraProgressBar,
} from '../ui/RuneterraPrimitives';

interface ForgeInspectorProps {
  currentStep: StudioStep;
  primaryMetal: MetalEntry;
  secondaryMetal: MetalEntry | null;
  preview: LiveMetallurgyPreview;
  heatProfile: FurnaceHeatProfile;
  difficulty: ForgingDifficultyParams;
  session: StudioForgeSession;
  canStartForge: boolean;
  startBlockedReason?: string;
  isHoldingBellows: boolean;
  submerging: boolean;
  onDialPrimaryClick: () => void;
  onDialPointerDown?: () => void;
  onDialPointerUp?: () => void;
  onDialPointerLeave?: () => void;
  onMoveToAnvil: () => void;
}

/**
 * Top-Right 280px Forge Inspector Card (Matches LoR Reference Mockup 1:1)
 */
export const ForgeInspectorCard: React.FC<
  Pick<
    ForgeInspectorProps,
    | 'currentStep'
    | 'primaryMetal'
    | 'secondaryMetal'
    | 'preview'
    | 'heatProfile'
    | 'difficulty'
    | 'session'
    | 'onMoveToAnvil'
  >
> = ({
  currentStep,
  primaryMetal,
  secondaryMetal,
  preview,
  heatProfile,
  difficulty,
  session,
  onMoveToAnvil,
}) => {
  const { state } = useGameStore();
  const rule = getBlueprintRule(preview.targetForm.id);
  const primaryStock = state.ingots[primaryMetal.id] ?? 0;
  const enoughIngots = state.sandboxUnlockAll || primaryStock >= rule.ingotCost;

  const burnMargin = preview.metrics.burnMargin;
  const burnLabel =
    burnMargin < 0
      ? 'BURN MARGIN: CRITICAL'
      : burnMargin < 10
      ? 'BURN MARGIN: TIGHT'
      : 'BURN MARGIN: SAFE';

  const qsi = preview.metrics.quenchShockIndex;
  const shockLabel =
    qsi >= 2.2
      ? `THERMAL SHOCK: HIGH (${qsi})`
      : qsi >= 1.35
      ? `THERMAL SHOCK: RISK (${qsi})`
      : 'THERMAL SHOCK: NONE';

  const antiComplexity = preview.diagnostics.some(
    (d) => d.code === 'ANTI_COMPLEXITY_SEIZURE'
  );
  const inFurnaceWorkZone =
    currentStep === 2 && !session.furnaceBurned && session.heat >= heatProfile.workMin;

  return (
    <RuneterraPanel
      title={`${preview.targetForm.name} · ${primaryMetal.name}`}
      subtitle={secondaryMetal ? `ALLOY × ${secondaryMetal.name.toUpperCase()}` : undefined}
      titleIcon={
        <img
          src={getFormIconUrl(preview.targetForm.id)}
          alt={preview.targetForm.name}
          className="w-5 h-5 object-contain"
        />
      }
      accent={
        session.furnaceBurned || session.anvilFractured || antiComplexity
          ? 'danger'
          : currentStep === 2
          ? 'amber'
          : 'gold'
      }
    >
      <div className="px-1 py-1 space-y-2">
        {/* INGOT Budget Progress Bar */}
        <RuneterraProgressBar
          label="INGOT"
          valueLabel={`${rule.ingotCost}/${state.sandboxUnlockAll ? '∞' : primaryStock}`}
          value={state.sandboxUnlockAll ? rule.ingotCost : Math.min(primaryStock, rule.ingotCost)}
          max={rule.ingotCost}
          tone={enoughIngots ? 'gold' : 'danger'}
          size="thin"
        />

        {/* Compact Recipe Support Materials */}
        {currentStep === 1 && rule.extraMaterials.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {rule.extraMaterials.map((req) => {
              const def = getCraftComponentById(req.componentId);
              const have = state.components[req.componentId] ?? 0;
              const ok = state.sandboxUnlockAll || have >= req.amount;
              return (
                <RuneterraKeywordPill
                  key={req.componentId}
                  tone={ok ? 'teal' : 'danger'}
                  title={`${def.name}: requires ${req.amount}`}
                >
                  <img
                    src={def.iconUrl}
                    alt={def.shortName}
                    className="w-4 h-4 object-contain shrink-0"
                  />
                  <span>
                    {def.shortName} {state.sandboxUnlockAll ? '∞' : have}/{req.amount}
                  </span>
                </RuneterraKeywordPill>
              );
            })}
          </div>
        )}

        {/* Compact Key-Value Telemetry Rows */}
        <div className="space-y-0.5 font-mono-num text-[10.5px]">
          <div className="flex items-center justify-between">
            <span className="text-[#baa78e] uppercase tracking-wider">BURN MARGIN</span>
            <strong className={burnMargin < 0 ? 'text-[#ff8b85]' : 'text-[#f3e5cc]'}>
              {burnMargin >= 0 ? `+${burnMargin}` : burnMargin}
            </strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#baa78e] uppercase tracking-wider">DIFFICULTY</span>
            <strong
              className={
                difficulty.isExtremeSkillGap
                  ? 'text-[#ff8b85]'
                  : difficulty.deltaL > 0
                  ? 'text-[#e67e35]'
                  : 'text-[#f3e5cc]'
              }
            >
              {difficulty.metalLevel}
            </strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#baa78e] uppercase tracking-wider">EST. EPI</span>
            <strong className="text-[#f2cf83]">{preview.estimatedBaseEPI}</strong>
          </div>
        </div>

        {/* Semantic Keyword Pills Stack */}
        <div className="space-y-1 pt-1.5 border-t border-[#8a683a]/35">
          {heatProfile.isPointOfNoReturn && (
            <RuneterraKeywordPill
              tone="danger"
              fullWidth
              title={heatProfile.pointOfNoReturnReason}
            >
              POINT OF NO RETURN
            </RuneterraKeywordPill>
          )}

          {antiComplexity && (
            <RuneterraKeywordPill
              tone="danger"
              fullWidth
              title="T4+ metals seize complex mechanisms without Clockwork Heresy."
            >
              ANTI-COMPLEXITY SEIZURE
            </RuneterraKeywordPill>
          )}

          {!enoughIngots && (
            <RuneterraKeywordPill tone="danger" fullWidth>
              LOW INGOTS: NEED {rule.ingotCost}
            </RuneterraKeywordPill>
          )}

          {state.smith.keystones.kintsugiDoctrine && (
            <RuneterraKeywordPill
              tone="gold"
              fullWidth
              title="Hairline fractures & alloy rejections are rescued into Kintsugi-Forged gear."
            >
              KINTSUGI READY
            </RuneterraKeywordPill>
          )}

          <RuneterraKeywordPill
            tone={burnMargin < 0 ? 'danger' : 'amber'}
            fullWidth
            title={`Furnace Burn Limit: ${heatProfile.burnLimit}%`}
          >
            {burnLabel}
          </RuneterraKeywordPill>

          <RuneterraKeywordPill
            tone={qsi >= 2.2 ? 'danger' : qsi >= 1.35 ? 'amber' : 'teal'}
            fullWidth
            title="Release Hold-to-Quench inside 70%–92% to dampen thermal shock."
          >
            {shockLabel}
          </RuneterraKeywordPill>
        </div>

        {inFurnaceWorkZone && (
          <RuneterraButton
            variant="teal"
            size="sm"
            className="w-full"
            onClick={onMoveToAnvil}
          >
            <span>TO ANVIL [ENTER]</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </RuneterraButton>
        )}
      </div>
    </RuneterraPanel>
  );
};

/**
 * Bottom-Right 128px Signature Forge Dial Button
 */
export const ForgeDialControl: React.FC<
  Pick<
    ForgeInspectorProps,
    | 'currentStep'
    | 'primaryMetal'
    | 'preview'
    | 'session'
    | 'canStartForge'
    | 'isHoldingBellows'
    | 'submerging'
    | 'onDialPrimaryClick'
    | 'onDialPointerDown'
    | 'onDialPointerUp'
    | 'onDialPointerLeave'
  >
> = ({
  currentStep,
  primaryMetal,
  preview,
  session,
  canStartForge,
  isHoldingBellows,
  submerging,
  onDialPrimaryClick,
  onDialPointerDown,
  onDialPointerUp,
  onDialPointerLeave,
}) => {
  const { state } = useGameStore();
  const rule = getBlueprintRule(preview.targetForm.id);
  const primaryStock = state.ingots[primaryMetal.id] ?? 0;

  let label = 'IGNITE';
  let sublabel = state.sandboxUnlockAll ? 'SANDBOX' : `${rule.ingotCost}/${primaryStock} INGOT`;
  let hotkey = 'SPACE';
  let variant: 'gold' | 'amber' | 'teal' | 'danger' = 'gold';
  let disabled = false;
  let active = false;

  if (currentStep === 1) {
    label = 'IGNITE';
    sublabel = state.sandboxUnlockAll ? 'SANDBOX' : `${rule.ingotCost}/${primaryStock} INGOT`;
    hotkey = 'ENTER';
    variant = canStartForge ? 'gold' : 'danger';
    disabled = !canStartForge;
  } else if (currentStep === 2) {
    label = session.furnaceBurned ? 'SLAG' : 'PUMP';
    sublabel = `${Math.round(session.heat)}° HEAT`;
    hotkey = 'SPACE';
    variant = session.furnaceBurned ? 'danger' : 'amber';
    disabled = session.furnaceBurned;
    active = isHoldingBellows;
  } else if (currentStep === 3) {
    const done = session.shapeProgress >= 100 || session.anvilFractured;
    label = done ? 'QUENCH' : 'STRIKE';
    sublabel = done ? 'STEP 4' : `${Math.round(session.shapeProgress)}% SHAPE`;
    hotkey = done ? 'ENTER' : 'SPACE';
    variant = done ? 'teal' : 'amber';
  } else if (currentStep === 4) {
    label = session.quenched ? 'ASSEMBLE' : submerging ? 'RELEASE' : 'QUENCH';
    sublabel = session.quenched ? 'STEP 5' : `${Math.round(session.quenchDepth)}% DEPTH`;
    hotkey = session.quenched ? 'ENTER' : 'SPACE';
    variant = 'teal';
    active = submerging;
  } else if (currentStep === 5) {
    label = 'FORGE';
    sublabel = 'FINALIZE';
    hotkey = 'ENTER';
    variant = 'gold';
  }

  return (
    <RuneterraDialButton
      label={label}
      sublabel={sublabel}
      hotkey={hotkey}
      variant={variant}
      disabled={disabled}
      active={active}
      onClick={
        currentStep === 2 || (currentStep === 4 && !session.quenched)
          ? undefined
          : onDialPrimaryClick
      }
      onPointerDown={onDialPointerDown}
      onPointerUp={onDialPointerUp}
      onPointerLeave={onDialPointerLeave}
    />
  );
};
