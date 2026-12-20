import React, { useState } from 'react';
import { POE_UI } from '../../data/poeAssets';
import type { GameStateSnapshot } from '../../store/useGameStore';
import { forgeAudio } from '../../utils/forgeAudio';
import type { NavTabId } from '../../types/forge';
import { RuneterraButton } from '../ui/RuneterraPrimitives';

interface GuidedObjectiveBarProps {
  visible: boolean;
  state: GameStateSnapshot;
  activeTab: NavTabId;
  deliverableQuestCount: number;
  onNavigate: (tab: NavTabId) => void;
  onOpenProfile: () => void;
  onDismiss: () => void;
}

/**
 * Anchored Container Compass (game-ui-ux Rule #2: NO hardcoded pixel x/y offsets!).
 * Renders cleanly centered in flow right below PoeTopBanner so it NEVER overlaps
 * left/right stone panels or bottom crucible/anvil stages at any resolution.
 */
export const GuidedObjectiveBar: React.FC<GuidedObjectiveBarProps> = ({
  visible,
  state,
  activeTab,
  deliverableQuestCount,
  onNavigate,
  onOpenProfile,
  onDismiss,
}) => {
  const [dismissed, setDismissed] = useState(false);

  if (
    !visible ||
    dismissed ||
    state.sandboxUnlockAll ||
    activeTab === 'quests' ||
    activeTab === 'constellation' ||
    (activeTab === 'smelting' && state.smeltQueue.length > 0)
  ) {
    return null;
  }

  let stepBadge = '';
  let message = '';
  let actionLabel: string | null = null;
  let onAction: (() => void) | null = null;

  if (deliverableQuestCount > 0) {
    stepBadge = 'CONTRACT READY';
    message = `${deliverableQuestCount} forged weapon(s) match an NPC order — deliver in QUESTS for Coins + XP.`;
    actionLabel = 'QUESTS →';
    onAction = () => onNavigate('quests');
  } else if (state.learnedBlueprintIds.length <= 2 && state.sketchInsight >= 20) {
    stepBadge = 'STEP 1 · DRAFT';
    message = 'Visit HOME → DRAFTING to sketch a new weapon blueprint!';
    if (activeTab !== 'home') {
      actionLabel = 'HOME →';
      onAction = () => onNavigate('home');
    }
  } else if (state.forgedCount === 0) {
    stepBadge = 'STEP 2 · FORGE';
    message = 'Pick a blueprint in FORGE and press IGNITE to craft your first blade!';
    actionLabel = activeTab !== 'forging' ? 'FORGE →' : 'PROFILE';
    onAction = activeTab !== 'forging' ? () => onNavigate('forging') : onOpenProfile;
  } else if (
    state.totalBattleTestedXp === 0 &&
    state.armory.some((a) => a.grade !== 'SLAG')
  ) {
    stepBadge = 'PROVING GROUNDS';
    message = 'Field-test your weapon in QUESTS → PROVING GROUNDS for rare ores & Battle-XP!';
    actionLabel = 'TEST →';
    onAction = () => onNavigate('quests');
  } else if (state.equippedPickaxeTier < 2) {
    stepBadge = 'STEP 3 · PICKAXE T2';
    message = 'Forge an Iron Pickaxe (4 Ingots) to unlock Tier 2 Mining Grounds!';
    if (activeTab !== 'forging') {
      actionLabel = 'FORGE →';
      onAction = () => onNavigate('forging');
    }
  } else if (state.completedQuestCount === 0) {
    stepBadge = 'STEP 4 · CONTRACTS';
    message = 'Check active NPC contracts in QUESTS to earn Coins, XP & Affinity Stones!';
    actionLabel = 'QUESTS →';
    onAction = () => onNavigate('quests');
  } else {
    return null;
  }

  return (
    <div className="pointer-events-auto max-w-[540px] px-2.5 py-1 bg-[#19120d]/92 border border-[#8a683a] shadow-[0_6px_18px_rgba(8,5,3,0.78)] flex items-center justify-between gap-2 select-none">
      <div className="flex items-center gap-1.5 min-w-0">
        <img src={POE_UI.icons.astrolabe} alt="" className="w-3.5 h-3.5 object-contain shrink-0" />
        <span className="font-mono-num text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#0e2a30] border border-[#3cc2cc] text-[#aef5fa] shrink-0">
          {stepBadge}
        </span>
        <span className="text-[10.5px] text-[#f3e5cc] truncate">{message}</span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {actionLabel && onAction && (
          <RuneterraButton
            variant="teal"
            size="xs"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              onAction?.();
            }}
          >
            {actionLabel}
          </RuneterraButton>
        )}
        <button
          type="button"
          onClick={() => {
            forgeAudio.playUiFoley('tick');
            setDismissed(true);
            onDismiss();
          }}
          aria-label="Tutup panduan"
          className="w-5 h-5 flex items-center justify-center text-[#c2b097] hover:text-[#f6dfaa] font-bold text-sm leading-none"
        >
          ×
        </button>
      </div>
    </div>
  );
};
