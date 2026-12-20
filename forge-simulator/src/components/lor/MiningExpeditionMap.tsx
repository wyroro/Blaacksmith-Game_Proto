import React, { useMemo } from 'react';
import type { MiningZoneDef } from '../../data/economyData';
import { POE_UI } from '../../data/poeAssets';
import {
  COMPASS_ICON_URL,
  EXPEDITION_MAP_URL,
  getMiningZoneIconUrl,
} from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import { RuneterraButton, RuneterraPanel } from '../ui/RuneterraPrimitives';

interface MiningExpeditionMapProps {
  mode: 'mini' | 'expanded';
  zones: MiningZoneDef[];
  selectedZoneId: string;
  autoMineZoneId: string | null;
  autoMineEnabled: boolean;
  equippedPickaxeTier: number;
  sandboxUnlockAll: boolean;
  onSelectZone: (zoneId: string) => void;
  onToggleExpand: () => void;
}

interface TrailSegment {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  unlocked: boolean;
}

const TIER_RING_COLOR: Record<number, string> = {
  1: '#cbd5e1', // Normal Steel Silver
  2: '#38bdf8', // Rare Sapphire Cyan
  3: '#f59e0b', // Epic/Legendary Amber Gold
  4: '#06b6d4', // Astral Teal
  5: '#c084fc', // Cosmic Violet
};

/**
 * Interactive Khor-Vael Parchment Expedition Map (100% Locked Obsidian & Antique Gold Chrome)
 * - `mini`: Compact interactive atlas docked inside the left Mining panel (click pins directly or Expand [M])
 * - `expanded`: Full cartography table laid across the left-center stage while keeping the
 *   Right Zone Inspector & bottom-right MINE medallion live and interactive!
 */
export const MiningExpeditionMap: React.FC<MiningExpeditionMapProps> = ({
  mode,
  zones,
  selectedZoneId,
  autoMineZoneId,
  autoMineEnabled,
  equippedPickaxeTier,
  sandboxUnlockAll,
  onSelectZone,
  onToggleExpand,
}) => {
  const isLocked = (z: MiningZoneDef) =>
    !sandboxUnlockAll && equippedPickaxeTier < z.requiredPickaxeTier;

  const unlockedCount = zones.filter((z) => !isLocked(z)).length;
  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];

  const trails = useMemo<TrailSegment[]>(() => {
    const byId = new Map(zones.map((z) => [z.id, z]));
    const list: TrailSegment[] = [];
    for (const z of zones) {
      if (!z.connectedTo) continue;
      for (const targetId of z.connectedTo) {
        const target = byId.get(targetId);
        if (!target) continue;
        list.push({
          key: `${z.id}->${target.id}`,
          x1: z.mapX,
          y1: z.mapY,
          x2: target.mapX,
          y2: target.mapY,
          unlocked: !isLocked(z) && !isLocked(target),
        });
      }
    }
    return list;
  }, [zones, equippedPickaxeTier, sandboxUnlockAll]);

  if (mode === 'mini') {
    return (
      <div className="px-2.5 pt-2.5 pb-1 shrink-0">
        <div className="relative h-[134px] w-full overflow-hidden border border-[#8a683a]/65 bg-[#120e0a] shadow-[inset_0_0_24px_rgba(0,0,0,0.85)]">
          {/* Aged Parchment Continent Texture */}
          <img
            src={EXPEDITION_MAP_URL}
            alt="Khor-Vael Expedition Mini-Map"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover opacity-92 select-none"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090807]/85 via-transparent to-[#090807]/45" />

          {/* Dotted HTML Expedition Trails */}
          {trails.map((tr) => {
            const dx = tr.x2 - tr.x1;
            const dy = tr.y2 - tr.y1;
            // Aspect ratio correction (~280x134 -> ~2.09)
            const len = Math.hypot(dx * 2.05, dy);
            const ang = (Math.atan2(dy, dx * 2.05) * 180) / Math.PI;
            return (
              <div
                key={tr.key}
                aria-hidden="true"
                className="pointer-events-none absolute origin-left"
                style={{
                  left: `${tr.x1}%`,
                  top: `${tr.y1}%`,
                  width: `${len * 0.48}%`,
                  height: '0px',
                  borderTop: tr.unlocked
                    ? '1.5px dashed rgba(245, 198, 108, 0.85)'
                    : '1.5px dashed rgba(70, 52, 34, 0.65)',
                  transform: `rotate(${ang}deg)`,
                }}
              />
            );
          })}

          {/* 7 Interactive Mini Map Pins */}
          {zones.map((z) => {
            const locked = isLocked(z);
            const selected = z.id === selectedZoneId;
            const autoHere = autoMineEnabled && autoMineZoneId === z.id;
            return (
              <button
                key={z.id}
                type="button"
                title={`${z.name} (T${z.tier})${locked ? ` — Requires Pickaxe T${z.requiredPickaxeTier}` : ''}`}
                onClick={() => {
                  forgeAudio.playUiFoley('tick');
                  onSelectZone(z.id);
                }}
                style={{ left: `${z.mapX}%`, top: `${z.mapY}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                  selected ? 'z-20 scale-125' : 'z-10 hover:scale-120'
                }`}
              >
                {selected && (
                  <span
                    className="pointer-events-none absolute -inset-1.5 rounded-full animate-ping opacity-65"
                    style={{ backgroundColor: z.themeColor }}
                  />
                )}
                <span
                  className={`relative flex items-center justify-center w-6 h-6 rounded-full border transition ${
                    selected
                      ? 'bg-[#17120c] border-[#fde047] shadow-[0_0_12px_rgba(245,158,11,0.95)]'
                      : autoHere
                      ? 'bg-[#092026] border-[#0AC8B9] shadow-[0_0_10px_rgba(10,200,185,0.85)]'
                      : locked
                      ? 'bg-[#121010]/90 border-[#685a49]/70 opacity-70'
                      : 'bg-[#17120c]/92 border-[#C8AA6E]/80'
                  }`}
                >
                  <img
                    src={getMiningZoneIconUrl(z.id)}
                    alt={z.shortName}
                    className={`w-4 h-4 object-contain ${locked ? 'grayscale opacity-55' : ''}`}
                  />
                </span>
              </button>
            );
          })}

          {/* Top-Left Region Readout + Top-Right Expand Map Button */}
          <div className="pointer-events-none absolute top-1.5 left-2 flex items-center gap-1.5">
            <img src={COMPASS_ICON_URL} alt="" className="w-4 h-4 object-contain opacity-90" />
            <span className="font-display text-[9px] font-bold tracking-[0.14em] uppercase text-[#F3E4C6] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              KHOR-VAEL ATLAS
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              onToggleExpand();
            }}
            className="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 bg-[#120e0a]/92 border border-[#C8AA6E]/70 hover:border-[#fde047] font-display text-[8.5px] font-bold tracking-[0.12em] uppercase text-[#F3E4C6] shadow-[0_2px_8px_rgba(0,0,0,0.8)] transition"
          >
            EXPAND [M]
          </button>

          {/* Bottom Strip: Active Zone + Discovery Count */}
          <div className="pointer-events-none absolute bottom-1 inset-x-2 flex items-center justify-between font-mono-num text-[9px]">
            <span className="text-[#fde68a] font-bold truncate max-w-[165px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              ✦ {selectedZone.shortName} (T{selectedZone.tier})
            </span>
            <span className="text-[#c8ba9f] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              {unlockedCount}/{zones.length} OPEN
            </span>
          </div>
        </div>
      </div>
    );
  }

  // EXPANDED CARTOGRAPHY TABLE OVERLAY (fits seamlessly between Left Nav Rail & Right Inspector!)
  return (
    <RuneterraPanel
      title="KHOR-VAEL EXPEDITION ATLAS"
      subtitle={`${selectedZone.regionTitle.toUpperCase()} · ${unlockedCount}/${zones.length} ZONES CHARTED`}
      titleIcon={<img src={COMPASS_ICON_URL} alt="" className="w-4 h-4 object-contain" />}
      accent="gold"
      className="w-full h-full flex flex-col"
      footer={
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 font-mono-num text-[10px] text-[#baa78e]">
            <span>
              DEPLOYED:{' '}
              <strong className="text-[#F3E4C6] uppercase">{selectedZone.name}</strong>
            </span>
            <span className="hidden sm:inline text-[#8a7a63]">|</span>
            <span className="hidden sm:inline">
              PICKAXE: <strong className="text-[#C8AA6E]">TIER {equippedPickaxeTier}</strong>
            </span>
          </div>
          <RuneterraButton
            variant="gold"
            size="xs"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              onToggleExpand();
            }}
          >
            DEPLOY &amp; VIEW SMITH [M]
          </RuneterraButton>
        </div>
      }
    >
      <div className="relative flex-1 w-full overflow-hidden bg-[#120d09] select-none">
        {/* Candle-Lit Khor-Vael Parchment Continent Map */}
        <img
          src={EXPEDITION_MAP_URL}
          alt="Khor-Vael Continent Expedition Map"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Subtle Candlelight & Dark Table Edge Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 45%, rgba(12,9,7,0.62) 100%)',
          }}
        />

        {/* Expedition Route Trails between Zones */}
        {trails.map((tr) => {
          const dx = tr.x2 - tr.x1;
          const dy = tr.y2 - tr.y1;
          // Expanded map container aspect ratio (~1.87 on 1280x720 widescreen)
          const len = Math.hypot(dx * 1.87, dy);
          const ang = (Math.atan2(dy, dx * 1.87) * 180) / Math.PI;
          return (
            <div
              key={tr.key}
              aria-hidden="true"
              className="pointer-events-none absolute origin-left"
              style={{
                left: `${tr.x1}%`,
                top: `${tr.y1}%`,
                width: `${len * 0.535}%`,
                height: '0px',
                borderTop: tr.unlocked
                  ? '2.5px dashed rgba(245, 200, 108, 0.9)'
                  : '2px dashed rgba(68, 50, 32, 0.72)',
                filter: tr.unlocked ? 'drop-shadow(0 0 4px rgba(245,158,11,0.55))' : 'none',
                transform: `rotate(${ang}deg)`,
              }}
            />
          );
        })}

        {/* 7 Interactive Tactile Landmark Pins */}
        {zones.map((z) => {
          const locked = isLocked(z);
          const selected = z.id === selectedZoneId;
          const autoHere = autoMineEnabled && autoMineZoneId === z.id;
          const ringColor = TIER_RING_COLOR[z.tier] ?? '#C8AA6E';

          return (
            <button
              key={z.id}
              type="button"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onSelectZone(z.id);
              }}
              style={{ left: `${z.mapX}%`, top: `${z.mapY}%` }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform duration-200 ${
                selected ? 'z-30 scale-108' : 'z-20 hover:scale-108 hover:z-30'
              }`}
            >
              {/* Active Pulsing Golden/Theme Halo */}
              {selected && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 w-16 h-16 rounded-full blur-md opacity-70 animate-pulse"
                  style={{ backgroundColor: z.themeColor }}
                />
              )}

              {/* Tactile Pin Medallion holding Frameless Painted Zone Icon */}
              <div
                className="relative w-14 h-14 rounded-full flex items-center justify-center transition-all"
                style={{
                  background: selected
                    ? `radial-gradient(circle, rgba(32,24,15,0.96) 45%, rgba(16,12,8,0.98) 100%)`
                    : locked
                    ? 'radial-gradient(circle, rgba(22,20,22,0.92) 45%, rgba(12,11,13,0.96) 100%)'
                    : 'radial-gradient(circle, rgba(28,22,16,0.94) 45%, rgba(14,11,9,0.98) 100%)',
                  border: selected
                    ? `2.5px solid #fde047`
                    : autoHere
                    ? `2px solid #0AC8B9`
                    : locked
                    ? `1.5px solid rgba(120,104,88,0.65)`
                    : `2px solid ${ringColor}`,
                  boxShadow: selected
                    ? `0 0 22px ${z.themeColor}, 0 8px 18px rgba(0,0,0,0.85)`
                    : '0 6px 16px rgba(0,0,0,0.8)',
                }}
              >
                <img
                  src={getMiningZoneIconUrl(z.id)}
                  alt={z.name}
                  className={`w-10 h-10 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                    locked ? 'grayscale opacity-50' : ''
                  }`}
                />

                {/* Tier Badge Top-Right */}
                <span
                  className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 bg-[#0b0a09] border font-mono-num text-[8.5px] font-bold leading-none"
                  style={{
                    borderColor: selected ? '#fde047' : locked ? '#6b635a' : ringColor,
                    color: selected ? '#fde047' : locked ? '#9ca3af' : ringColor,
                  }}
                >
                  T{z.tier}
                </span>

                {/* Lock Icon Overlay if Locked */}
                {locked && (
                  <img
                    src={POE_UI.icons.padlock}
                    alt="Locked"
                    className="absolute -bottom-1 -right-1 w-5 h-5 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]"
                  />
                )}

                {/* Auto-Mine Indicator */}
                {autoHere && !locked && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-[1px] bg-[#08242a] border border-[#0AC8B9] font-mono-num text-[7.5px] font-bold text-[#7beaf2] leading-none">
                    AUTO
                  </span>
                )}
              </div>

              {/* Antique Dark Ribbon Nameplate */}
              <div
                className={`mt-1 px-2 py-0.5 border text-center whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.9)] transition ${
                  selected
                    ? 'bg-[#1a130b]/96 border-[#fde047]/85 text-[#FFF7E6]'
                    : locked
                    ? 'bg-[#100e0d]/88 border-[#5c5145]/60 text-[#9c9284]'
                    : 'bg-[#14100b]/92 border-[#8a683a]/75 text-[#E8DCC6] group-hover:border-[#C8AA6E]'
                }`}
              >
                <div className="font-display text-[9.5px] font-bold tracking-[0.08em] uppercase leading-tight">
                  {z.shortName}
                </div>
              </div>
            </button>
          );
        })}

        {/* Bottom-Left Compact Legend Pill */}
        <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1.5 bg-[#0e0b08]/88 border border-[#8a683a]/55 flex items-center gap-3 font-mono-num text-[9.5px] text-[#cbbca4]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#fde047] shadow-[0_0_6px_#fde047]" />
            ACTIVE ZONE
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#0AC8B9]" />
            AUTO-MINE
          </span>
          <span className="inline-flex items-center gap-1">
            <img src={POE_UI.icons.padlock} alt="" className="w-3 h-3 object-contain" />
            PICKAXE REQ
          </span>
        </div>
      </div>
    </RuneterraPanel>
  );
};
