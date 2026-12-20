import React, { useEffect, useRef } from 'react';
import type { ArmoryItem } from '../../data/economyData';
import { POE_UI } from '../../data/poeAssets';
import { resolveForgedItemArtwork } from '../../data/uniqueItemsPyramid';
import type { ForgeCompletionSummary } from '../../store/useGameStore';
import { forgeAudio } from '../../utils/forgeAudio';
import { computeRpgWeaponStats, generateWeaponInscription } from '../../utils/weaponStats';
import { RuneterraButton, RuneterraKeywordPill } from '../ui/RuneterraPrimitives';

interface WeaponRevealShowcaseProps {
  item: ArmoryItem | null;
  completion: ForgeCompletionSummary | null;
  onRerollName: (itemId: string) => void;
  onContinueToAltar: () => void;
  onForgeNew: () => void;
}

/**
 * Fullscreen Cinematic Close-Up Weapon Reveal Ceremony
 * - Frameless transparent PNG weapon floating over a multi-layered rarity-colored backlight halo
 * - Canonical RPG Rarity Color Theory across all accents, aura, stars, particles & stat pills:
 *   Normal (Steel Grey) -> Uncommon (Emerald) -> Rare (Sapphire) -> Epic (Amethyst)
 *   -> Legendary (Solar Gold) -> Mythos (Molten Crimson) -> Godly / Cosmic (Astral Prismatic)
 */
export const WeaponRevealShowcase: React.FC<WeaponRevealShowcaseProps> = ({
  item,
  completion,
  onRerollName,
  onContinueToAltar,
  onForgeNew,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Close with Enter / Space / Escape
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        onContinueToAltar();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onContinueToAltar]);

  // 60 FPS Ambient Diagonal Rarity Motes behind the frameless weapon
  useEffect(() => {
    if (!item) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stats = computeRpgWeaponStats(item);
    let rafId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const prismaticColors = ['#22d3ee', '#c084fc', '#fde047'];
    const moteCount = item.result.rarity === 'Normal' || item.grade === 'SLAG' ? 28 : 44;

    const motes = Array.from({ length: moteCount }, (_, idx) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: 0.28 + Math.random() * 0.72,
      vy: -(0.35 + Math.random() * 0.95),
      size: 1.1 + Math.random() * 2.2,
      alpha: 0.22 + Math.random() * 0.62,
      bright: Math.random() > 0.65,
      prismColor: prismaticColors[idx % prismaticColors.length],
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -12 || m.x > canvas.width + 12) {
          m.x = Math.random() * canvas.width * 0.85;
          m.y = canvas.height + 10;
        }
        const color = stats.isPrismatic
          ? m.prismColor
          : m.bright
          ? stats.particleBrightHex
          : stats.accentHex;
        ctx.save();
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = m.bright ? 11 : 7;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [item]);

  if (!item) return null;

  const stats = computeRpgWeaponStats(item);
  const inscription = generateWeaponInscription(item);
  const artwork = resolveForgedItemArtwork({
    formId: item.formId,
    primaryMetalId: item.primaryMetalId,
    secondaryMetalId: item.secondaryMetalId ?? null,
    isSlag: item.grade === 'SLAG',
  });
  const categoryIconUrl =
    item.result.statFocus === 'defense'
      ? POE_UI.icons.anvil
      : item.result.statFocus === 'utility'
      ? POE_UI.icons.pickaxe
      : POE_UI.actions.strike;

  const baseStatPills: Array<{ label: string; value: string; highlight?: boolean }> = [
    {
      label: 'Tier / Lv.',
      value: item.result.isUnique1of1
        ? `T${item.thermalTier} · 1-of-1`
        : `T${item.thermalTier} · +${item.temperLevel ?? 0}`,
    },
    {
      label: 'Class',
      value: `${item.grade} · ${item.result.rarity}`,
      highlight: true,
    },
    {
      label: stats.primaryLabel,
      value: `${stats.primaryValue}`,
    },
    {
      label: 'Crit. Rate',
      value: `${stats.critRatePct}%`,
    },
    {
      label: 'Armor Pierce',
      value: `${stats.armorPiercePct}%`,
    },
    {
      label: 'Durability',
      value: `${stats.durability} / ${stats.durability}`,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Forged Item Showcase: ${item.result.name}`}
      className="fixed inset-0 z-[70] bg-[#06070a]/96 backdrop-blur-md overflow-hidden flex items-center justify-center p-4 sm:p-6 select-none animate-step-enter"
      style={{
        backgroundImage: stats.isPrismatic
          ? `radial-gradient(ellipse 56% 52% at 32% 44%, rgba(34, 211, 238, 0.24) 0%, transparent 62%), radial-gradient(ellipse 56% 52% at 42% 54%, rgba(168, 85, 247, 0.20) 0%, rgba(10, 10, 15, 0.94) 60%, #050508 100%)`
          : `radial-gradient(ellipse 64% 58% at 36% 48%, ${stats.backdropGlowRgba} 0%, rgba(10, 11, 16, 0.94) 56%, #050608 100%)`,
      }}
    >
      {/* 60 FPS Ambient Diagonal Particle Layer */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full z-0" />

      {/* Editorial Architectural Corner Hairlines & Vertical Runic Script */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-6 border z-10"
        style={{ borderColor: `${stats.accentHex}2e` }}
      >
        {/* Top-left Editorial Header */}
        <div className="absolute top-3 left-4 flex flex-col gap-0.5">
          <div className="font-display text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#e6dfd2]/85">
            Khor-Vael Armory · {item.result.formCategory}
          </div>
          <div
            className="font-mono-num text-[10px] tracking-[0.35em]"
            style={{ color: `${stats.accentLightHex}88` }}
          >
            ᚲᚺᛟᚱ-ᚹᚨᛖᛚ · ᚠᛟᚱᚷᛖ · {item.primaryMetalName.toUpperCase()}
          </div>
        </div>

        {/* Vertical Runic Calligraphy Accent (Left Margin) */}
        <div
          className="hidden md:block absolute left-4 top-20 font-mono-num text-[10px] tracking-[0.42em]"
          style={{ writingMode: 'vertical-rl', color: `${stats.accentHex}44` }}
        >
          ᚹᚨᛚᚲᛟᚱ · ᚨᚾᚹᛁᛚ · ᛊᛟᚢᛚ · ᚺᚨᛗᛟᚾ · ᚱᚢᚾᛖ
        </div>

        {/* Decorative Corner Cross Marks */}
        <span
          className="absolute -top-2 -left-2 text-xs font-mono-num"
          style={{ color: `${stats.accentLightHex}88` }}
        >
          +
        </span>
        <span
          className="absolute -top-2 -right-2 text-xs font-mono-num"
          style={{ color: `${stats.accentLightHex}88` }}
        >
          +
        </span>
        <span
          className="absolute -bottom-2 -left-2 text-xs font-mono-num"
          style={{ color: `${stats.accentLightHex}88` }}
        >
          +
        </span>
        <span
          className="absolute -bottom-2 -right-2 text-xs font-mono-num"
          style={{ color: `${stats.accentLightHex}88` }}
        >
          +
        </span>
      </div>

      {/* Close Button Top Right */}
      <button
        type="button"
        onClick={() => {
          forgeAudio.playUiFoley('tick');
          onContinueToAltar();
        }}
        title="Continue to Altar [ESC]"
        className="absolute top-7 right-7 z-30 w-9 h-9 flex items-center justify-center border bg-[#090d14]/85 text-lg leading-none transition hover:brightness-125"
        style={{
          borderColor: `${stats.accentHex}66`,
          color: stats.accentLightHex,
        }}
      >
        ×
      </button>

      {/* Main Centered Editorial Showcase Grid (Strict Fit inside 100vh) */}
      <div className="relative z-20 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center px-3 sm:px-6">
        {/* LEFT 5 COLS: Pure Frameless Transparent PNG Weapon + Rarity-Class Backlight */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative py-4 animate-weapon-reveal">
          {/* Layer 1: Wide Atmospheric Rarity Backlight Bloom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[360px] h-[360px] rounded-full blur-[70px] opacity-55"
            style={{
              background: stats.isPrismatic
                ? `radial-gradient(circle, rgba(34,211,238,0.62) 0%, rgba(168,85,247,0.44) 44%, transparent 74%)`
                : `radial-gradient(circle, ${stats.accentHex} 0%, ${stats.accentDeepHex}66 46%, transparent 74%)`,
            }}
          />

          {/* Layer 2: Focused Luminous Core Halo Behind Weapon Silhouette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[220px] h-[220px] rounded-full blur-[34px] opacity-65"
            style={{
              background: stats.isPrismatic
                ? `radial-gradient(circle, rgba(253,224,71,0.75) 0%, rgba(34,211,238,0.48) 46%, transparent 76%)`
                : `radial-gradient(circle, ${stats.accentLightHex}aa 0%, ${stats.accentHex}88 42%, transparent 76%)`,
            }}
          />

          {/* Layer 3: Subtle Diagonal Rarity Light-Beam Streak (No Box Frame!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[340px] h-[1.5px] -rotate-35 opacity-60"
            style={{
              background: `linear-gradient(90deg, transparent, ${stats.accentLightHex}, ${stats.accentHex}, transparent)`,
            }}
          />

          {/* Pure Frameless Weapon PNG (or Live 30-Frame Animated WebP for T4-T5 Uniques!) */}
          <div className="relative animate-weapon-float flex items-center justify-center">
            <img
              src={artwork.iconUrl}
              alt={item.result.name}
              className="w-64 h-64 sm:w-80 sm:h-80 object-contain select-none"
              style={{
                filter: stats.isPrismatic
                  ? `drop-shadow(0 0 18px rgba(34, 211, 238, 0.72)) drop-shadow(0 0 38px rgba(168, 85, 247, 0.45)) drop-shadow(0 18px 28px rgba(0, 0, 0, 0.85))`
                  : `drop-shadow(0 0 22px ${stats.accentGlowRgba}) drop-shadow(0 0 42px ${stats.backdropGlowRgba}) drop-shadow(0 18px 28px rgba(0, 0, 0, 0.88))`,
              }}
            />
          </div>

          {/* Tinted Weapon Category & Grade Strip beneath the floating weapon */}
          <div className="mt-5 flex items-center justify-center gap-2 flex-wrap">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
              style={{
                borderColor: `${stats.accentHex}99`,
                background: `linear-gradient(90deg, ${stats.accentHex}2a 0%, rgba(12,13,18,0.88) 50%, ${stats.accentHex}2a 100%)`,
              }}
            >
              <img
                src={categoryIconUrl}
                alt=""
                className="w-4 h-4 object-contain"
                style={{ filter: `drop-shadow(0 0 6px ${stats.accentGlowRgba})` }}
              />
              <span className="w-[1px] h-3.5" style={{ backgroundColor: `${stats.accentHex}66` }} />
              <span className="font-display text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#F7F3EA]">
                {item.formName}
              </span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
              style={{
                borderColor: `${stats.accentLightHex}88`,
                background: `linear-gradient(135deg, ${stats.accentHex}38 0%, rgba(10,12,18,0.92) 100%)`,
              }}
            >
              <span
                className="font-display text-[11px] font-bold tracking-[0.14em] uppercase"
                style={{ color: stats.accentLightHex }}
              >
                GRADE {item.grade}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT 7 COLS: Editorial Title, Rarity Class Badge, Stars, Lore, & Base Stats */}
        <div className="lg:col-span-7 space-y-4">
          {/* Name + Reroll + Rarity Class Pill & Popping Stars */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 flex-wrap">
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide text-[#F7F3EA]"
                style={{
                  textShadow: `0 4px 20px rgba(0, 0, 0, 0.92), 0 0 26px ${stats.backdropGlowRgba}`,
                }}
              >
                {item.result.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  forgeAudio.playUiFoley('tick');
                  onRerollName(item.id);
                }}
                title="Reroll Weapon Name"
                className="px-2.5 py-1.5 border bg-[#0a0e17]/85 text-[11px] font-display tracking-[0.12em] uppercase transition hover:brightness-125"
                style={{
                  borderColor: `${stats.accentHex}55`,
                  color: stats.accentLightHex,
                }}
              >
                ↻ REROLL
              </button>
            </div>

            {/* Rarity Class Tag + Popping 4-Point Stars + Metal / Value Metadata */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className="inline-flex items-center px-2.5 py-0.5 border font-display text-[10px] font-bold tracking-[0.18em] uppercase"
                style={{
                  borderColor: `${stats.accentHex}aa`,
                  background: `linear-gradient(90deg, ${stats.accentHex}33, ${stats.accentDeepHex}33)`,
                  color: stats.accentLightHex,
                  boxShadow: `0 0 14px ${stats.backdropGlowRgba}`,
                }}
              >
                {stats.rarityBadgeLabel}
              </span>

              <div className="flex items-center gap-1">
                {Array.from({ length: stats.rarityStars }).map((_, idx) => (
                  <span
                    key={idx}
                    className="text-base sm:text-lg animate-star-pop"
                    style={{
                      color: stats.starHex,
                      textShadow: `0 0 10px ${stats.accentGlowRgba}`,
                      animationDelay: `${0.16 + idx * 0.08}s`,
                    }}
                  >
                    ✦
                  </span>
                ))}
              </div>

              <span className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#cbd5e1]/80 pl-1">
                {item.primaryMetalName}
                {item.result.snapshot.secondaryMetal
                  ? ` × ${item.result.snapshot.secondaryMetal}`
                  : ''}{' '}
                · {stats.elementLabel.toUpperCase()} · {item.sellPrice} COINS
              </span>
            </div>
          </div>

          {/* 3-Line Procedural English Forge Inscription */}
          <div
            className="space-y-1 text-xs sm:text-[13px] text-[#ded6c8]/90 leading-relaxed max-w-2xl border-l-2 pl-3.5 py-0.5"
            style={{ borderColor: `${stats.accentHex}88` }}
          >
            {inscription.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          {/* Discipline / Runeword / Kintsugi / Signature Unique / Level-Up Highlights */}
          {(artwork.matchedUnique ||
            item.result.disciplineBadges?.length ||
            completion?.levelsGained ||
            item.result.outcome === 'KINTSUGI_FORGED' ||
            item.isKintsugiMended) && (
            <div className="flex flex-wrap gap-1.5">
              {artwork.matchedUnique && (
                <RuneterraKeywordPill tone="gold">
                  ✦ UNIQUE: {artwork.matchedUnique.name.toUpperCase()} ({artwork.matchedUnique.passiveTitle})
                </RuneterraKeywordPill>
              )}
              {artwork.isAnimated && (
                <RuneterraKeywordPill tone="teal">✦ LIVE ANIMATED RELIC</RuneterraKeywordPill>
              )}
              {(item.result.outcome === 'KINTSUGI_FORGED' || item.isKintsugiMended) && (
                <RuneterraKeywordPill tone="gold">✦ KINTSUGI GOLD-VEINED</RuneterraKeywordPill>
              )}
              {completion && completion.levelsGained > 0 && (
                <RuneterraKeywordPill tone="gold">
                  ✦ LEVEL UP → LVL {completion.newLevel} (+{completion.levelsGained} FP)
                </RuneterraKeywordPill>
              )}
              {completion?.pickaxeUpgradedTo && (
                <RuneterraKeywordPill tone="teal">
                  PICKAXE UPGRADED → TIER {completion.pickaxeUpgradedTo}
                </RuneterraKeywordPill>
              )}
              {item.result.disciplineBadges?.map((b, idx) => (
                <RuneterraKeywordPill
                  key={idx}
                  tone={b.includes('RUNEWORD') ? 'teal' : b.includes('HAMON') ? 'amber' : 'gold'}
                >
                  {b}
                </RuneterraKeywordPill>
              ))}
            </div>
          )}

          {/* Base Stats Section (Dual-Tone Rarity-Tinted Capsule Grid) */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2.5">
              <span
                className="text-sm leading-none"
                style={{
                  color: stats.starHex,
                  textShadow: `0 0 10px ${stats.accentGlowRgba}`,
                }}
              >
                ✦
              </span>
              <span className="font-display text-base font-bold tracking-[0.12em] text-[#F7F3EA]">
                Base Stats
              </span>
              <span
                className="flex-1 h-[1px]"
                style={{
                  backgroundImage: `linear-gradient(90deg, ${stats.accentHex}77 0%, transparent 100%)`,
                }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {baseStatPills.map((pill) => (
                <div
                  key={pill.label}
                  className="flex items-center justify-between rounded-full border px-3.5 py-1.5 overflow-hidden bg-[#0c0d12]/92"
                  style={{
                    borderColor: `${stats.accentHex}5e`,
                    backgroundImage: `linear-gradient(90deg, ${stats.accentHex}26 0%, rgba(13,14,20,0.94) 56%)`,
                  }}
                >
                  <span className="text-[11px] font-medium text-[#d8d4cc]/85 truncate pr-2">
                    {pill.label}
                  </span>
                  <span
                    className="font-mono-num text-xs font-bold shrink-0"
                    style={{ color: pill.highlight ? stats.accentLightHex : '#FFF7E6' }}
                  >
                    {pill.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <RuneterraButton
              variant="gold"
              size="md"
              onClick={() => {
                forgeAudio.playUiFoley('metal');
                onContinueToAltar();
              }}
            >
              <img src={POE_UI.icons.anvil} alt="" className="w-4 h-4 object-contain" />
              <span>TO ALTAR &amp; TEMPER [ENTER] →</span>
            </RuneterraButton>
            <RuneterraButton
              variant="obsidian"
              size="md"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onForgeNew();
              }}
            >
              <img src={POE_UI.actions.ignite} alt="" className="w-4 h-4 object-contain" />
              <span>FORGE NEW</span>
            </RuneterraButton>
          </div>
        </div>
      </div>
    </div>
  );
};
