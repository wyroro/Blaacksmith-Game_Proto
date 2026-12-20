import React from 'react';
import type { RaceId } from '../../types/forge';
import { getBlacksmithPoseUrl } from '../../utils/assetIcons';
import type { SceneId } from './SceneDirector';

interface BlacksmithActorProps {
  scene: SceneId;
  race: RaceId;
  visible: boolean;
  actionPulseId: number;
  statusText?: string;
  statusKind?: 'home' | 'mining' | 'smelting' | 'forging' | 'shop' | 'buff';
  cinemaMode?: boolean;
  stageOffset?: 'center' | 'right';
}

const SCENE_ALT: Record<SceneId, string> = {
  home: 'Blacksmith resting with Spiced Ale',
  mining: 'Blacksmith mining with pickaxe and lantern',
  smelting: 'Blacksmith tending outdoor smelting crucible',
  forging: 'Blacksmith ready at the forge anvil',
  shop: 'Blacksmith welcoming weapon shop customers',
};

const RACE_GLOW: Record<RaceId, string> = {
  human: 'rgba(245, 158, 11, 0.24)',
  ferrok_kin: 'rgba(249, 115, 22, 0.28)',
  aethel_born: 'rgba(56, 189, 248, 0.25)',
  kineti_construct: 'rgba(234, 179, 8, 0.25)',
  pelagian: 'rgba(20, 184, 166, 0.26)',
  star_scarred: 'rgba(168, 85, 247, 0.28)',
};

/**
 * Heroic Zoomed-In Blacksmith Foreground Portrait (All 6 Playable Khor-Vael Races!)
 * - Upscaled close-up framing (h-[102vh], waist-up hero presence like modern RPGs)
 * - Lightweight GPU rendering: uses static ambient radial glow behind shoulders instead of
 *   expensive per-frame CSS drop-shadow blur filters.
 */
export const BlacksmithActor: React.FC<BlacksmithActorProps> = ({
  scene,
  race,
  visible,
  actionPulseId,
  statusText,
  cinemaMode = false,
}) => {
  const poseSrc = getBlacksmithPoseUrl(race, scene);
  const altText = `${race.replace('_', '-')} ${SCENE_ALT[scene]}`;
  const glowColor = RACE_GLOW[race] ?? RACE_GLOW.human;

  return (
    <div
      className={`pointer-events-none fixed left-1/2 bottom-[-18vh] h-[102vh] z-[12] flex flex-col items-center justify-end transition-all duration-400 ease-out ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
      style={{ transform: 'translateX(-50%)' }}
    >
      {/* Lightweight ambient race-tinted backlight behind shoulders */}
      <div
        aria-hidden="true"
        className="absolute top-[18%] w-[380px] h-[380px] rounded-full pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
        }}
      />

      {/* Character Pose with subtle breathing idle & reactive action pulse */}
      <div
        key={actionPulseId > 0 ? `work-${race}-${actionPulseId}` : `idle-${race}-${scene}`}
        className={`relative h-full flex items-end ${
          actionPulseId > 0 ? 'animate-actor-work' : 'kv-actor-breathing'
        }`}
      >
        <img
          src={poseSrc}
          alt={altText}
          draggable={false}
          className="h-full max-h-[1080px] w-auto object-contain object-bottom select-none"
        />
      </div>

      {/* Minimal diegetic activity whisper only in Cinema Mode [H] */}
      {cinemaMode && statusText && visible && (
        <div className="absolute bottom-[25vh] px-3 py-1 bg-[#140e0a]/85 border border-[#c69653]/50 font-mono-num text-[10px] tracking-wider uppercase text-[#f3e5cc]">
          {statusText}
        </div>
      )}
    </div>
  );
};
