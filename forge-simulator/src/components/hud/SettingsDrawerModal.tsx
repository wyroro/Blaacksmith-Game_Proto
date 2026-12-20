import React, { useRef, useState } from 'react';
import {
  Compass,
  EyeOff,
  Keyboard,
  Unlock,
  User,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { POE_UI } from '../../data/poeAssets';
import { useModalFocusTrap } from '../../hooks/useScreenStack';
import { forgeAudio } from '../../utils/forgeAudio';
import type { NavTabId } from '../../types/forge';
import { RuneterraButton, RuneterraKeywordPill, RuneterraPanel } from '../ui/RuneterraPrimitives';

interface SettingsDrawerModalProps {
  open: boolean;
  activeTab: NavTabId;
  isMuted: boolean;
  showAvatar: boolean;
  showCompass: boolean;
  sandboxUnlockAll: boolean;
  onClose: () => void;
  onToggleMute: () => void;
  onToggleAvatar: () => void;
  onToggleCompass: () => void;
  onToggleCinemaMode: () => void;
  onToggleSandbox: () => void;
  onOpenProfile: () => void;
}

const SHORTCUT_LIST: Array<{ keys: string; desc: string }> = [
  { keys: '1 – 7', desc: 'Switch Rooms (Home · Mining · Smelt · Forge · Shop · Skills · Quests)' },
  { keys: 'H', desc: 'Toggle Cinema Mode (Hide / Show all HUD)' },
  { keys: 'ESC', desc: 'Open / Close Settings or exit Cinema Mode' },
  { keys: 'SPACE', desc: 'Primary Forge Action (Pump Bellows · Strike Anvil · Hold Quench)' },
  { keys: '1 / 2 / 3 / R', desc: 'Anvil Techniques on Step 3 (Heavy · Precision · Fold · Reheat)' },
  { keys: 'ENTER', desc: 'Confirm / Advance to the next forging stage' },
];

export const SettingsDrawerModal: React.FC<SettingsDrawerModalProps> = ({
  open,
  activeTab,
  isMuted,
  showAvatar,
  showCompass,
  sandboxUnlockAll,
  onClose,
  onToggleMute,
  onToggleAvatar,
  onToggleCompass,
  onToggleCinemaMode,
  onToggleSandbox,
  onOpenProfile,
}) => {
  const initVol = forgeAudio.getVolumes();
  const [sfxVol, setSfxVol] = useState(Math.round(initVol.sfx * 100));
  const [ambVol, setAmbVol] = useState(Math.round(initVol.ambient * 100));
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(open, dialogRef, onClose);

  if (!open) return null;

  const trackName =
    activeTab === 'mining'
      ? 'Anvil at Twilight'
      : activeTab === 'forging' || activeTab === 'smelting'
      ? 'Hearth of the Artisan'
      : 'Morning at the Hearth';

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Settings and Hotkeys"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 animate-step-enter"
      onClick={onClose}
    >
      <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <RuneterraPanel
          title="SETTINGS & HOTKEYS"
          subtitle="AUDIO · DISPLAY · AVATAR · GAME MODE"
          titleIcon={<img src={POE_UI.icons.gear} alt="" className="w-4 h-4 object-contain" />}
          accent="gold"
          headerRight={
            <button
              type="button"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onClose();
              }}
              aria-label="Close settings"
              className="poe-btn poe-btn-iron w-7 h-7 flex items-center justify-center text-[15px] leading-none text-[#f3e5cc]"
              title="Close [ESC]"
            >
              ×
            </button>
          }
        >
          <div className="p-4 space-y-4 max-h-[78vh] overflow-y-auto rt-scroll">
            {/* 1. Audio & Music Mixer */}
            <div className="space-y-2.5 p-3 bg-[#080d16]/90 border border-[#C8AA6E]/30">
              <div className="flex items-center justify-between">
                <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#F3D68C]">
                  AUDIO &amp; SOUNDTRACK
                </span>
                <RuneterraButton
                  variant={isMuted ? 'danger' : 'teal'}
                  size="xs"
                  onClick={onToggleMute}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isMuted ? 'MUTED' : 'AUDIO ON'}</span>
                </RuneterraButton>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between font-mono-num text-[11px] text-[#F0E6D2]">
                  <span>Anvil &amp; UI SFX</span>
                  <span className="text-[#C8AA6E]">{sfxVol}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sfxVol}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSfxVol(v);
                    forgeAudio.setSfxVolume(v / 100);
                  }}
                  className="w-full accent-[#C8AA6E] h-1.5"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-mono-num text-[11px] text-[#f3e5cc]">
                  <span>Music &amp; Ambience</span>
                  <span className="text-[#e67e35]">{ambVol}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={ambVol}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setAmbVol(v);
                    forgeAudio.setAmbientVolume(v / 100);
                  }}
                  className="w-full accent-[#e67e35] h-1.5"
                />
              </label>

              <div className="pt-1 border-t border-[#8a683a]/30 font-mono-num text-[10px] text-[#7beaf2]">
                ♪ Now Playing: {trackName}
              </div>
            </div>

            {/* 2. Display, Avatar & Game Mode Toggles */}
            <div className="space-y-2 p-3 bg-[#150f0b]/90 border border-[#8a683a]/35">
              <div className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#f6dfaa]">
                DISPLAY &amp; MODE
              </div>
              <div className="grid grid-cols-2 gap-2">
                <RuneterraButton
                  variant={showAvatar ? 'teal' : 'obsidian'}
                  size="xs"
                  className="w-full"
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    onToggleAvatar();
                  }}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>AVATAR: {showAvatar ? 'SHOWN' : 'HIDDEN'}</span>
                </RuneterraButton>

                <RuneterraButton
                  variant={showCompass ? 'gold' : 'obsidian'}
                  size="xs"
                  className="w-full"
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    onToggleCompass();
                  }}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>GUIDE BAR: {showCompass ? 'ON' : 'OFF'}</span>
                </RuneterraButton>

                <RuneterraButton
                  variant="obsidian"
                  size="xs"
                  className="w-full"
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    onClose();
                    onToggleCinemaMode();
                  }}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>HIDE ALL UI [H]</span>
                </RuneterraButton>

                <RuneterraButton
                  variant={sandboxUnlockAll ? 'teal' : 'obsidian'}
                  size="xs"
                  className="w-full"
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    onToggleSandbox();
                  }}
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>MODE: {sandboxUnlockAll ? 'SANDBOX FREE' : 'RPG CAMPAIGN'}</span>
                </RuneterraButton>
              </div>

              <RuneterraButton
                variant="gold"
                size="xs"
                className="w-full"
                onClick={() => {
                  forgeAudio.playUiFoley('tick');
                  onClose();
                  onOpenProfile();
                }}
              >
                <User className="w-3.5 h-3.5" />
                <span>BLACKSMITH PROFILE, RACE &amp; RESET SAVE</span>
              </RuneterraButton>
            </div>

            {/* 3. Keyboard Shortcuts Reference */}
            <div className="space-y-2 p-3 bg-[#080d16]/90 border border-[#C8AA6E]/30">
              <div className="flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#F3D68C]">
                <Keyboard className="w-3.5 h-3.5 text-[#0AC8B9]" />
                <span>KEYBOARD SHORTCUTS</span>
              </div>
              <div className="space-y-1.5">
                {SHORTCUT_LIST.map((sc) => (
                  <div
                    key={sc.keys}
                    className="flex items-center justify-between gap-3 text-[11px] border-b border-[#C8AA6E]/12 pb-1 last:border-none last:pb-0"
                  >
                    <RuneterraKeywordPill tone="gold">{sc.keys}</RuneterraKeywordPill>
                    <span className="text-[#c7c0b0] text-right leading-tight">{sc.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </RuneterraPanel>
      </div>
    </div>
  );
};
