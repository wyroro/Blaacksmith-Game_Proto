import React from 'react';
import { POE_UI } from '../../data/poeAssets';
import { getFormIconUrl } from '../../utils/assetIcons';

interface BlueprintSilhouetteProps {
  formId: string;
  name: string;
  state: 'learned' | 'selected' | 'fresh' | 'locked' | 'scroll_ready';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASS: Record<NonNullable<BlueprintSilhouetteProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-12 h-12',
  md: 'w-14 h-14',
  lg: 'w-16 h-16',
};

/**
 * Pure Frameless Hand-Painted Blueprint Icon Preview (ZERO SVG!).
 * Renders bespoke isolated transparent PNG weapon/gear artwork cleanly styled
 * for Learned, Fresh Sketch, Scroll Ready, and Locked states.
 */
export const BlueprintSilhouette: React.FC<BlueprintSilhouetteProps> = ({
  formId,
  name,
  state,
  size = 'md',
}) => {
  const filterClass =
    state === 'locked'
      ? 'grayscale opacity-45 brightness-75'
      : state === 'scroll_ready'
      ? 'sepia-[0.45] brightness-110'
      : state === 'fresh'
      ? 'brightness-115 contrast-105'
      : state === 'selected'
      ? 'brightness-115 scale-105'
      : 'opacity-95';

  return (
    <div
      className={`relative ${SIZE_CLASS[size]} flex items-center justify-center shrink-0 select-none`}
    >
      <img
        src={getFormIconUrl(formId)}
        alt={name}
        draggable={false}
        className={`w-full h-full object-contain transition-all duration-150 ${filterClass}`}
      />
      {state === 'locked' && size !== 'xs' && (
        <img
          src={POE_UI.icons.padlock}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 object-contain opacity-85"
        />
      )}
    </div>
  );
};
