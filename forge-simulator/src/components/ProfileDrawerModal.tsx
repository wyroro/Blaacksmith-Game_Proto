import React, { useEffect, useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import type { BlacksmithConfig, RankInfo, WorkbenchSelection } from '../types/forge';
import { BlacksmithPanel } from './BlacksmithPanel';
import {
  RuneterraButton,
  RuneterraModal,
  RuneterraPanel,
} from './ui/RuneterraPrimitives';

export interface StudioPreset {
  label: string;
  desc: string;
  smith: BlacksmithConfig;
  selection: WorkbenchSelection;
}

interface ProfileDrawerModalProps {
  isOpen: boolean;
  config: BlacksmithConfig;
  rank: RankInfo;
  presets: StudioPreset[];
  onClose: () => void;
  onChange: (next: BlacksmithConfig) => void;
  onApplyPreset: (preset: StudioPreset) => void;
  onResetSave?: () => void;
}

/**
 * Blacksmith Profile, Race Selector, Scenario Presets & Save Reset Modal
 * 100% locked to RuneterraModal & RuneterraPrimitives.
 */
export const ProfileDrawerModal: React.FC<ProfileDrawerModalProps> = ({
  isOpen,
  config,
  rank,
  presets,
  onClose,
  onChange,
  onApplyPreset,
  onResetSave,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <RuneterraModal
      isOpen={isOpen}
      onClose={onClose}
      title="BLACKSMITH PROFILE & KEYSTONES"
      subtitle="Fisiologi Ras · Level · Thermal Control · Presets · Save Management"
      maxWidthClass="max-w-xl"
      footer={
        <div className="space-y-2">
          {onResetSave && (
            <div className="flex items-center gap-2">
              {!confirmReset ? (
                <RuneterraButton
                  variant="danger"
                  size="xs"
                  className="w-full"
                  onClick={() => setConfirmReset(true)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>RESET SAVE (LEVEL 1 APPRENTICE)</span>
                </RuneterraButton>
              ) : (
                <>
                  <RuneterraButton
                    variant="danger"
                    size="xs"
                    className="flex-1"
                    onClick={() => {
                      onResetSave();
                      setConfirmReset(false);
                      onClose();
                    }}
                  >
                    KONFIRMASI RESET SAVE
                  </RuneterraButton>
                  <RuneterraButton
                    variant="obsidian"
                    size="xs"
                    onClick={() => setConfirmReset(false)}
                  >
                    BATAL
                  </RuneterraButton>
                </>
              )}
            </div>
          )}

          <RuneterraButton variant="gold" size="md" className="w-full" onClick={onClose}>
            TERAPKAN &amp; KEMBALI KE STUDIO
          </RuneterraButton>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Quick Scenario Presets */}
        <RuneterraPanel
          title="SCENARIO PRESETS"
          titleIcon={<Sparkles className="w-3.5 h-3.5" />}
          accent="amber"
        >
          <div className="p-3 space-y-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  onApplyPreset(p);
                  onClose();
                }}
                className="rt-chamfer-4 w-full text-left px-3 py-2 bg-[#080d16]/90 border border-[#C8AA6E]/35 hover:border-[#F0E6D2] transition"
              >
                <div className="font-display text-xs font-bold text-[#F0E6D2]">{p.label}</div>
                <div className="text-[10px] text-[#A09B8C] mt-0.5">{p.desc}</div>
              </button>
            ))}
          </div>
        </RuneterraPanel>

        <BlacksmithPanel config={config} rank={rank} onChange={onChange} />
      </div>
    </RuneterraModal>
  );
};
