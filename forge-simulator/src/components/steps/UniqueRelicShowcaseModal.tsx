import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getEquipmentCategoryLabel } from '../../data/equipmentCategories';
import { POE_UI } from '../../data/poeAssets';
import {
  getUniqueDisplayIconUrl,
  getUniqueEquipSlot,
  getUniqueSubTypeLabel,
  type UniquePyramidItem,
} from '../../data/uniqueItemsPyramid';
import { forgeAudio } from '../../utils/forgeAudio';
import { RARITY_COLOR_PALETTES } from '../../utils/weaponStats';
import { RuneterraButton, RuneterraKeywordPill } from '../ui/RuneterraPrimitives';

interface UniqueRelicShowcaseModalProps {
  item: UniquePyramidItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const RARITY_STAR_COUNT: Record<UniquePyramidItem['rarity'], number> = {
  Normal: 1,
  Uncommon: 2,
  Rare: 3,
  Epic: 4,
  Legendary: 5,
  Mythos: 5,
  Godly: 5,
  Cosmic: 5,
};

/**
 * Fullscreen Frameless Backlit Showcase Modal for browsing all 60 Pyramid Uniques
 * (with live 30-frame animated transparent WebP playback on all 12 Tier 4 & Tier 5 relics!).
 */
export const UniqueRelicShowcaseModal: React.FC<UniqueRelicShowcaseModalProps> = ({
  item,
  onClose,
  onPrev,
  onNext,
}) => {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        onClose();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        onPrev();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose, onPrev, onNext]);

  if (!item) return null;

  const palette = RARITY_COLOR_PALETTES[item.rarity] ?? RARITY_COLOR_PALETTES.Normal;
  const isPrismatic = Boolean(palette.isPrismatic);
  const stars = RARITY_STAR_COUNT[item.rarity] ?? 1;
  const isAnimated = Boolean(item.animatedIconUrl);
  const slotLabel = getEquipmentCategoryLabel(getUniqueEquipSlot(item));
  const subTypeLabel = getUniqueSubTypeLabel(item);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Unique Relic Showcase: ${item.name}`}
      className="fixed inset-0 z-[90] backdrop-blur-md overflow-hidden flex items-center justify-center p-4 sm:p-6 select-none"
      style={{
        backgroundColor: 'rgba(6, 7, 10, 0.96)',
        backgroundImage: isPrismatic
          ? `radial-gradient(ellipse 56% 52% at 34% 46%, rgba(34, 211, 238, 0.24) 0%, transparent 62%), radial-gradient(ellipse 56% 52% at 44% 54%, rgba(168, 85, 247, 0.22) 0%, rgba(10, 10, 15, 0.96) 60%, #050508 100%)`
          : `radial-gradient(ellipse 64% 58% at 36% 48%, ${palette.backdropGlowRgba} 0%, rgba(10, 11, 16, 0.96) 56%, #050608 100%)`,
      }}
    >
      {/* Editorial Corner Hairlines */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-6 border z-10"
        style={{ borderColor: `${palette.accentHex}2e` }}
      >
        <div className="absolute top-3 left-4 flex flex-col gap-0.5">
          <div className="font-display text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#e6dfd2]/85">
            {item.collection === 'wiki_canon'
              ? 'Khor-Vael Wiki Canon Codex'
              : 'Khor-Vael Pyramid Codex'}{' '}
            · {slotLabel} · Tier {item.tier}
            {item.isUnique1of1 ? ' · 1-of-1' : ''}
          </div>
          <div
            className="font-mono-num text-[10px] tracking-[0.35em]"
            style={{ color: `${palette.accentLightHex}88` }}
          >
            ᚲᚺᛟᚱ-ᚹᚨᛖᛚ · ᚱᛖᛚᛁᚲ · {item.primaryMetalId.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Close Button */}
      <button
        type="button"
        onClick={() => {
          forgeAudio.playUiFoley('tick');
          onClose();
        }}
        title="Close Showcase [ESC]"
        className="absolute top-7 right-7 z-30 w-9 h-9 flex items-center justify-center border bg-[#090d14]/85 text-lg leading-none transition hover:brightness-125"
        style={{
          borderColor: `${palette.accentHex}66`,
          color: palette.accentLightHex,
        }}
      >
        ×
      </button>

      {/* Main Editorial Grid */}
      <div className="relative z-20 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center px-3 sm:px-6">
        {/* LEFT 5 COLS: Pure Frameless Floating Relic (Live 30-Frame Animated WebP for T4-T5!) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative py-4">
          {/* Outer Atmospheric Backlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[360px] h-[360px] rounded-full blur-[70px] opacity-55"
            style={{
              background: isPrismatic
                ? `radial-gradient(circle, rgba(34,211,238,0.62) 0%, rgba(168,85,247,0.44) 44%, transparent 74%)`
                : `radial-gradient(circle, ${palette.accentHex} 0%, ${palette.accentDeepHex}66 46%, transparent 74%)`,
            }}
          />
          {/* Focused Core Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[220px] h-[220px] rounded-full blur-[34px] opacity-65"
            style={{
              background: isPrismatic
                ? `radial-gradient(circle, rgba(253,224,71,0.72) 0%, rgba(34,211,238,0.46) 46%, transparent 76%)`
                : `radial-gradient(circle, ${palette.accentLightHex}aa 0%, ${palette.accentHex}88 42%, transparent 76%)`,
            }}
          />

          <div className="relative animate-weapon-float flex items-center justify-center">
            <img
              src={getUniqueDisplayIconUrl(item)}
              alt={item.name}
              className="w-64 h-64 sm:w-80 sm:h-80 object-contain select-none"
              style={{
                filter: isPrismatic
                  ? `drop-shadow(0 0 20px rgba(34, 211, 238, 0.72)) drop-shadow(0 0 40px rgba(168, 85, 247, 0.45)) drop-shadow(0 18px 28px rgba(0, 0, 0, 0.85))`
                  : `drop-shadow(0 0 24px ${palette.accentGlowRgba}) drop-shadow(0 18px 28px rgba(0, 0, 0, 0.88))`,
              }}
            />
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 flex-wrap">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border backdrop-blur-md"
              style={{
                borderColor: `${palette.accentHex}99`,
                background: `linear-gradient(90deg, ${palette.accentHex}2a 0%, rgba(12,13,18,0.9) 50%, ${palette.accentHex}2a 100%)`,
              }}
            >
              <span className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[#F7F3EA]">
                {slotLabel} · {subTypeLabel}
              </span>
            </div>
            {isAnimated && (
              <div
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border backdrop-blur-md"
                style={{
                  borderColor: `${palette.accentLightHex}aa`,
                  background: `linear-gradient(90deg, ${palette.accentHex}44, rgba(10,12,18,0.92))`,
                }}
              >
                <span
                  className="font-mono-num text-[10px] font-bold tracking-[0.12em] uppercase"
                  style={{ color: palette.accentLightHex }}
                >
                  ✦ LIVE ANIMATED
                </span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 7 COLS: Name, Rarity Stars, Recipe, Passive, Lore & Navigation */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-2">
            <h1
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide text-[#F7F3EA]"
              style={{
                textShadow: `0 4px 20px rgba(0, 0, 0, 0.92), 0 0 26px ${palette.backdropGlowRgba}`,
              }}
            >
              {item.name}
            </h1>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className="inline-flex items-center px-2.5 py-0.5 border font-display text-[10px] font-bold tracking-[0.18em] uppercase"
                style={{
                  borderColor: `${palette.accentHex}aa`,
                  background: `linear-gradient(90deg, ${palette.accentHex}33, ${palette.accentDeepHex}33)`,
                  color: palette.accentLightHex,
                }}
              >
                {palette.tierLabel}
              </span>
              <div className="flex items-center gap-1">
                {Array.from({ length: stars }).map((_, idx) => (
                  <span
                    key={idx}
                    className="text-base sm:text-lg"
                    style={{
                      color: palette.starHex,
                      textShadow: `0 0 10px ${palette.accentGlowRgba}`,
                    }}
                  >
                    ✦
                  </span>
                ))}
              </div>
              <span className="font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#cbd5e1]/80">
                SHEET {item.sheetRef}
              </span>
            </div>
          </div>

          <p
            className="text-xs sm:text-[13.5px] text-[#ded6c8]/92 leading-relaxed max-w-2xl border-l-2 pl-3.5 py-0.5"
            style={{ borderColor: `${palette.accentHex}88` }}
          >
            {item.lore}
          </p>

          {/* Signature Passive Box */}
          <div
            className="p-3 border bg-[#0b0d14]/90 space-y-1"
            style={{ borderColor: `${palette.accentHex}55` }}
          >
            <div
              className="font-display text-xs font-bold tracking-[0.12em] uppercase"
              style={{ color: palette.accentLightHex }}
            >
              ✦ SIGNATURE PASSIVE: {item.passiveTitle}
            </div>
            <div className="text-xs text-[#e6dfd2]/90">{item.passiveDesc}</div>
          </div>

          {/* Forging Recipe Pills */}
          <div className="space-y-1.5">
            <div className="font-display text-[11px] font-bold tracking-[0.16em] uppercase text-[#c8ba9f]">
              SIGNATURE FORGING RECIPE
            </div>
            <div className="flex flex-wrap gap-1.5">
              <RuneterraKeywordPill tone="gold">
                FORM: {item.formId.replace(/-/g, ' ').toUpperCase()}
              </RuneterraKeywordPill>
              <RuneterraKeywordPill tone="teal">
                METAL: {item.primaryMetalId.replace(/-/g, ' ').toUpperCase()}
              </RuneterraKeywordPill>
              {item.secondaryMetalId && (
                <RuneterraKeywordPill tone="amber">
                  ALLOY: {item.secondaryMetalId.replace(/-/g, ' ').toUpperCase()}
                </RuneterraKeywordPill>
              )}
              {item.signatureAccent && (
                <RuneterraKeywordPill tone="neutral">
                  ACCENT: {item.signatureAccent.replace(/-/g, ' ').toUpperCase()}
                </RuneterraKeywordPill>
              )}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <RuneterraButton
              variant="obsidian"
              size="sm"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onPrev();
              }}
            >
              ← PREV RELIC
            </RuneterraButton>
            <RuneterraButton
              variant="obsidian"
              size="sm"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onNext();
              }}
            >
              NEXT RELIC →
            </RuneterraButton>
            <RuneterraButton
              variant="gold"
              size="sm"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onClose();
              }}
            >
              <img src={POE_UI.icons.anvil} alt="" className="w-4 h-4 object-contain" />
              <span>BACK TO CODEX [ESC]</span>
            </RuneterraButton>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
