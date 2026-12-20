import React, { useMemo, useState } from 'react';
import { getBlueprintRule, getMetalRequiredLevel } from '../../data/economyData';
import {
  EQUIPMENT_FILTER_PILLS,
  type EquipmentCategoryFilter,
} from '../../data/equipmentCategories';
import { ITEM_FORMS } from '../../data/itemForms';
import { POE_UI } from '../../data/poeAssets';
import { canSmithSmeltMetal } from '../../data/smeltingSystem';
import { useGameStore } from '../../store/useGameStore';
import type {
  CatalystEntry,
  LiveMetallurgyPreview,
  MetalEntry,
  WorkbenchSelection,
} from '../../types/forge';
import { getFluxIconUrl, getFormIconUrl, getMetalIconUrl } from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import {
  RuneterraButton,
  RuneterraCard,
  RuneterraPanel,
  RuneterraTabBar,
} from '../ui/RuneterraPrimitives';

interface ForgeBlueprintPanelProps {
  metals: MetalEntry[];
  catalysts: CatalystEntry[];
  selection: WorkbenchSelection;
  preview: LiveMetallurgyPreview;
  onChange: (next: WorkbenchSelection) => void;
  onGoToHomeDrafting: () => void;
}

type DrawerTab = 'form' | 'primary' | 'secondary' | 'flux';

/**
 * Left 310px Forge Blueprint Panel (100% RuneterraPrimitives)
 * - Strictly 1 single-row RuneterraTabBar: FORM | LOGAM | ALLOY | FLUX
 * - 2-column RuneterraCard grid matching the LoR reference mockup
 * - Single-line compact footer (PRIMARY: X · TOTAL: Y INGOTS)
 */
export const ForgeBlueprintPanel: React.FC<ForgeBlueprintPanelProps> = ({
  metals,
  catalysts,
  selection,
  preview,
  onChange,
  onGoToHomeDrafting,
}) => {
  const { state, totalIngotStock, batchSmelt } = useGameStore();
  const [activeTab, setActiveTab] = useState<DrawerTab>('form');
  const [formCategory, setFormCategory] = useState<EquipmentCategoryFilter>('all');

  const smithLevel = state.smith.level;
  const unlockAll = state.sandboxUnlockAll;

  const primaryMetal =
    metals.find((m) => m.id === selection.primaryMetalId) ?? metals[0];
  const primaryStock = state.ingots[primaryMetal.id] ?? 0;
  const primaryOre = state.ores[primaryMetal.id] ?? 0;
  const primarySmeltCheck = canSmithSmeltMetal(
    primaryMetal,
    state.smith,
    state.manaStones,
    unlockAll
  );
  const alloyLocked = !unlockAll && smithLevel < 36;

  // Sort forms: Learned blueprints FIRST so practiced silhouettes are right at top!
  const sortedForms = useMemo(
    () =>
      [...ITEM_FORMS].sort((a, b) => {
        const aLearned = state.learnedBlueprintIds.includes(a.id) ? 0 : 1;
        const bLearned = state.learnedBlueprintIds.includes(b.id) ? 0 : 1;
        if (aLearned !== bLearned) return aLearned - bLearned;
        const ra = getBlueprintRule(a.id);
        const rb = getBlueprintRule(b.id);
        if (ra.requiredLevel !== rb.requiredLevel) return ra.requiredLevel - rb.requiredLevel;
        return ra.ingotCost - rb.ingotCost;
      }),
    [state.learnedBlueprintIds]
  );

  const filteredForms = useMemo(
    () =>
      formCategory === 'all'
        ? sortedForms
        : sortedForms.filter((f) => f.equipSlot === formCategory),
    [sortedForms, formCategory]
  );

  // Sort metals cleanly by thermal tier then forging level
  const sortedMetals = useMemo(
    () =>
      [...metals].sort((a, b) => {
        if (a.thermalTier !== b.thermalTier) return a.thermalTier - b.thermalTier;
        return a.forgingLevel - b.forgingLevel;
      }),
    [metals]
  );

  const m2 = selection.secondaryMetalId
    ? metals.find((m) => m.id === selection.secondaryMetalId) ?? null
    : null;
  const canEnableAnomaly =
    Boolean(m2) && (preview.polarity === 'Opposing' || preview.polarity === 'Paradoxical');

  return (
    <RuneterraPanel
      title="FORGE BLUEPRINT"
      className="h-full"
      footer={
        <div className="flex items-center justify-between gap-2 font-mono-num text-[10px] text-[#A09B8C]">
          <span className="truncate uppercase">
            {primaryMetal.name}:{' '}
            <strong className="text-[#F0E6D2]">{unlockAll ? '∞' : primaryStock}</strong> · TOTAL:{' '}
            <strong className="text-[#C8AA6E]">{totalIngotStock}</strong> INGOTS
          </span>
          {primaryOre >= 2 && (
            <button
              type="button"
              disabled={!primarySmeltCheck.ok}
              onClick={() => {
                const res = batchSmelt(primaryMetal.id, Math.floor(primaryOre / 2), primaryMetal);
                if (res.ok) {
                  forgeAudio.playBellowsWhoosh(0.8);
                } else {
                  forgeAudio.playUiFoley('tick');
                }
              }}
              title={
                primarySmeltCheck.ok
                  ? `Quick Smelt ${primaryOre} Ore → +${Math.floor(primaryOre / 2)} Ingot`
                  : primarySmeltCheck.reason ?? 'Smelting requirements not met'
              }
              className={`shrink-0 inline-flex items-center gap-0.5 font-bold ${
                primarySmeltCheck.ok
                  ? 'text-[#F59E0B] hover:text-[#fef08a]'
                  : 'text-[#8c8577] cursor-not-allowed opacity-70'
              }`}
            >
              {primarySmeltCheck.ok ? (
                <>
                  <img src={POE_UI.actions.ignite} alt="" className="w-3.5 h-3.5 object-contain" />
                  +{Math.floor(primaryOre / 2)}
                </>
              ) : (
                <>
                  <img src={POE_UI.icons.padlock} alt="" className="w-3 h-3 object-contain" />
                  SMELT
                </>
              )}
            </button>
          )}
        </div>
      }
    >
      {/* Strictly 1 Single-Row Tab Bar */}
      <RuneterraTabBar
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'form', label: 'FORM' },
          { id: 'primary', label: 'METAL' },
          { id: 'secondary', label: 'ALLOY' },
          { id: 'flux', label: 'FLUX' },
        ]}
      />

      {/* Scrollable 2-Column Frameless Pure-PNG Grid */}
      <div className="flex-1 overflow-y-auto poe-scroll px-1 py-1">
        {activeTab === 'form' && (
          <div className="space-y-2">
            <RuneterraButton
              variant="obsidian"
              size="xs"
              iconSrc={POE_UI.actions.sketch}
              className="w-full"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onGoToHomeDrafting();
              }}
            >
              <span>
                DRAFTING DESK ({state.learnedBlueprintIds.length}/{ITEM_FORMS.length} · {state.sketchInsight} INS) →
              </span>
            </RuneterraButton>

            {/* Unified Equipment Category Classification Filter Strip */}
            <div className="px-0.5 flex items-center gap-1">
              {EQUIPMENT_FILTER_PILLS.map((cat) => {
                const active = formCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    title={cat.title}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      setFormCategory(cat.id);
                    }}
                    className={`flex-1 py-1 font-mono-num text-[8.5px] font-bold border transition ${
                      active
                        ? 'bg-[#2a1f12] border-[#f2cf83] text-[#fff4d4]'
                        : 'bg-[#120e0a] border-[#59432d]/60 text-[#a8987f] hover:border-[#b5894b]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5 content-start">
              {filteredForms.map((f) => {
                const rule = getBlueprintRule(f.id);
                const isLearned = unlockAll || state.learnedBlueprintIds.includes(f.id);
                const isFresh = state.freshSketchIds.includes(f.id);
                const isSelected = f.id === selection.targetFormId;

                return (
                  <RuneterraCard
                    key={f.id}
                    compact
                    title={f.name}
                    subtitle={
                      isFresh
                        ? `✦ ${rule.ingotCost} Ingot`
                        : `${rule.ingotCost} Ingot`
                    }
                    iconUrl={getFormIconUrl(f.id)}
                    selected={isSelected && isLearned}
                    locked={!isLearned}
                    allowInspectWhenLocked
                    lockLabel={rule.requiredLevel > 1 ? `Lvl ${rule.requiredLevel}+` : 'Draft'}
                    onClick={() => {
                      if (!isLearned) {
                        forgeAudio.playUiFoley('tick');
                        onGoToHomeDrafting();
                        return;
                      }
                      forgeAudio.playUiFoley('metal');
                      onChange({ ...selection, targetFormId: f.id });
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {(activeTab === 'primary' || activeTab === 'secondary') &&
          (activeTab === 'secondary' && alloyLocked ? (
            <div className="py-10 px-3 text-center space-y-2.5">
              <img src={POE_UI.icons.padlock} alt="" className="w-8 h-8 object-contain mx-auto" />
              <div className="font-display text-xs font-bold uppercase tracking-wider text-[#f3e5cc]">
                Alloy Locked
              </div>
              <p className="text-[11px] text-[#baa78e] leading-snug">
                Reach <strong className="text-[#f2cf83]">Level 36+</strong> (Master Artisan) to
                unlock Alloy &amp; Anomaly Forging, or enable{' '}
                <strong className="text-[#3cc2cc]">Sandbox Mode</strong> in Settings.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeTab === 'secondary' && (
                <RuneterraButton
                  variant={!selection.secondaryMetalId ? 'gold' : 'obsidian'}
                  size="xs"
                  className="w-full"
                  onClick={() =>
                    onChange({ ...selection, secondaryMetalId: null, attemptAnomaly: false })
                  }
                >
                  SINGLE METAL (NO ALLOY)
                </RuneterraButton>
              )}

              <div className="grid grid-cols-2 gap-2.5 content-start">
                {sortedMetals.map((m) => {
                  const reqLvl = getMetalRequiredLevel(m);
                  const locked = !unlockAll && smithLevel < reqLvl;
                  const stock = state.ingots[m.id] ?? 0;
                  const isSelected =
                    activeTab === 'primary'
                      ? selection.primaryMetalId === m.id
                      : selection.secondaryMetalId === m.id;

                  return (
                    <RuneterraCard
                      key={m.id}
                      title={m.name}
                      subtitle={unlockAll ? `T${m.thermalTier} · ∞` : `${stock} Ingot`}
                      iconUrl={getMetalIconUrl(m.id)}
                      badgeText={`T${m.thermalTier}`}
                      tier={Math.max(1, Math.min(5, m.thermalTier)) as 1 | 2 | 3 | 4 | 5}
                      selected={isSelected}
                      locked={locked}
                      lockLabel={`Lvl ${reqLvl}+`}
                      onClick={() => {
                        forgeAudio.playUiFoley('metal');
                        if (activeTab === 'primary') {
                          onChange({ ...selection, primaryMetalId: m.id });
                        } else {
                          onChange({ ...selection, secondaryMetalId: m.id });
                        }
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ))}

        {activeTab === 'flux' && (
          <div className="space-y-2">
            {canEnableAnomaly && !alloyLocked && (
              <RuneterraButton
                variant={selection.attemptAnomaly ? 'teal' : 'obsidian'}
                size="xs"
                iconSrc={POE_UI.icons.mana}
                className="w-full"
                onClick={() =>
                  onChange({ ...selection, attemptAnomaly: !selection.attemptAnomaly })
                }
              >
                <span>
                  {selection.attemptAnomaly
                    ? `ANOMALY RITUAL ON (${preview.metrics.anomalyMastery}/35)`
                    : 'ENABLE ANOMALY RITUAL'}
                </span>
              </RuneterraButton>
            )}

            <RuneterraButton
              variant={!selection.catalystId ? 'gold' : 'obsidian'}
              size="xs"
              className="w-full"
              onClick={() => onChange({ ...selection, catalystId: null })}
            >
              NO CATALYST FLUX
            </RuneterraButton>

            {/* 2-Column Pure Frameless Painted PNG Flux Grid! */}
            <div className="grid grid-cols-2 gap-1.5 content-start">
              {catalysts.map((c) => {
                const selected = selection.catalystId === c.id;
                return (
                  <RuneterraCard
                    key={c.id}
                    compact
                    title={c.name}
                    subtitle={`AIS -${c.aisReduction} · ${c.kind}`}
                    iconUrl={getFluxIconUrl(c.id)}
                    badgeText={`T${c.tier}`}
                    tier={Math.max(1, Math.min(5, c.tier)) as 1 | 2 | 3 | 4 | 5}
                    selected={selected}
                    onClick={() => {
                      forgeAudio.playUiFoley('tick');
                      onChange({ ...selection, catalystId: c.id });
                    }}
                  />
                );
              })}
            </div>

            {/* Selected Flux Effect Note */}
            {selection.catalystId && (
              <div className="px-2 py-1.5 bg-[#16100c]/90 border border-[#8a683a]/40 text-[10px] text-[#d8c7ab] leading-snug">
                {catalysts.find((c) => c.id === selection.catalystId)?.effect}
              </div>
            )}
          </div>
        )}
      </div>
    </RuneterraPanel>
  );
};
