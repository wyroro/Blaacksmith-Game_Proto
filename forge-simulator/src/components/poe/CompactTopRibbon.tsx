import React from 'react';
import type { MarketTrendDef } from '../../data/economyData';
import { POE_UI } from '../../data/poeAssets';
import type { WorldEventDef } from '../../data/worldEvents';
import { TIME_OF_DAY_META, type TimeOfDay } from '../../store/useGameStore';
import type { StudioStep } from '../../types/forge';
import { forgeAudio } from '../../utils/forgeAudio';
import type { NavTabId } from '../../types/forge';

interface CompactTopRibbonProps {
  activeTab: NavTabId;
  forgeStep: StudioStep;
  level: number;
  rankTitle: string;
  xpInLevel: number;
  xpForNextLevel: number;
  stamina: number;
  maxStamina: number;
  coins: number;
  manaStones: number;
  day: number;
  timeOfDay: TimeOfDay;
  sandboxUnlockAll: boolean;
  steadyHandBuff: boolean;
  marketTrend: MarketTrendDef;
  worldEvent: WorldEventDef;
  muted: boolean;
  onToggleMute: () => void;
  onAdvanceDay: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onToggleHideHud: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  storyBadgeCode?: string;
  storyHighlight?: boolean;
  onOpenStory?: () => void;
}

const STEP_LABELS: Array<{ step: StudioStep; label: string }> = [
  { step: 1, label: 'BLUEPRINT' },
  { step: 2, label: 'FURNACE' },
  { step: 3, label: 'ANVIL' },
  { step: 4, label: 'QUENCH' },
  { step: 5, label: 'ASSEMBLY' },
  { step: 6, label: 'ENCHANT' },
];

const ROOM_TITLE: Record<NavTabId, string> = {
  home: 'HEARTH & DRAFTING STUDY',
  mining: 'MINING GROUNDS',
  smelting: 'OUTDOOR CRUCIBLE',
  forging: 'FORGE WORKBENCH',
  shop: 'WEAPON SHOP & MARKET',
  constellation: 'THE FORGE CONSTELLATION',
  quests: 'CONTRACTS & PROVING GROUNDS',
};

/**
 * Single Ultra-Compact 46px Top Ribbon matching the global reference mockup:
 * Left: LVL + Rank + XP bar | Center: 6-step Forge progress or Room + Event | Right: Coins, Mana, STM, DAY, NEXT DAY, Controls
 */
export const CompactTopRibbon: React.FC<CompactTopRibbonProps> = ({
  activeTab,
  forgeStep,
  level,
  rankTitle,
  xpInLevel,
  xpForNextLevel,
  stamina,
  maxStamina,
  coins,
  manaStones,
  day,
  timeOfDay,
  sandboxUnlockAll,
  steadyHandBuff,
  marketTrend,
  worldEvent,
  muted,
  onToggleMute,
  onAdvanceDay,
  onOpenProfile,
  onOpenSettings,
  onToggleHideHud,
  isFullscreen,
  onToggleFullscreen,
  storyBadgeCode,
  storyHighlight,
  onOpenStory,
}) => {
  const xpPct = Math.max(0, Math.min(100, (xpInLevel / Math.max(1, xpForNextLevel)) * 100));

  return (
    <header
      aria-label="Workshop Top Bar"
      className="relative z-30 shrink-0 w-full px-2.5 pt-2 pb-1 select-none"
    >
      <div className="poe-dock-frame h-[44px] px-3 flex items-center justify-between gap-3">
        {/* LEFT: Level Emblem + Rank + Compact XP Bar */}
        <button
          type="button"
          onClick={() => {
            forgeAudio.playUiFoley('tick');
            onOpenProfile();
          }}
          title={`Blacksmith Profile · XP ${xpInLevel}/${xpForNextLevel}`}
          className="flex items-center gap-2.5 shrink-0 hover:brightness-125 transition-all"
        >
          <span className="w-7 h-7 flex items-center justify-center bg-[#231810] border border-[#c69653] font-display text-[11px] font-black text-[#f6dfaa] rotate-45">
            <span className="-rotate-45 leading-none">{level}</span>
          </span>
          <div className="flex flex-col items-start w-[138px]">
            <span className="font-display text-[11px] font-bold tracking-[0.11em] uppercase text-[#f3e5cc] leading-none truncate w-full text-left">
              LVL {level} {rankTitle}
            </span>
            <div className="w-full flex items-center gap-1.5 mt-1">
              <span className="font-mono-num text-[8.5px] text-[#baa78e] leading-none">XP</span>
              <div className="flex-1 h-[4px] bg-[#0e0a08] border border-[#59432d] overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${xpPct}%`,
                    background: 'linear-gradient(90deg, #b88339, #f6dfaa)',
                  }}
                />
              </div>
            </div>
          </div>
        </button>

        {/* CENTER: Compact 6-Step Forge Progress OR Location + World Event */}
        <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden px-2">
          {activeTab === 'forging' ? (
            <div className="flex items-center gap-1.5 max-w-full overflow-hidden">
              {STEP_LABELS.map((s, idx) => {
                const active = forgeStep === s.step;
                const done = forgeStep > s.step;
                return (
                  <React.Fragment key={s.step}>
                    <div className="flex flex-col items-center gap-0.5 shrink-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full border transition-all ${
                          active
                            ? 'bg-[#f6dfaa] border-[#fff8e8] shadow-[0_0_8px_#f2cf83]'
                            : done
                            ? 'bg-[#3cc2cc] border-[#aef5fa]'
                            : 'bg-[#1a130e] border-[#6e5332]'
                        }`}
                      />
                      <span
                        className={`font-display text-[9px] font-bold tracking-[0.09em] uppercase leading-none ${
                          active
                            ? 'text-[#f6dfaa]'
                            : done
                            ? 'text-[#7beaf2]'
                            : 'text-[#9c8970]'
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                    {idx < STEP_LABELS.length - 1 && (
                      <span
                        className={`w-5 xl:w-8 h-[1px] -mt-2.5 shrink-0 ${
                          forgeStep > s.step ? 'bg-[#3cc2cc]/80' : 'bg-[#6e5332]/65'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[10.5px] truncate">
              <span className="font-display font-bold tracking-[0.14em] uppercase text-[#f6dfaa]">
                {ROOM_TITLE[activeTab]}
              </span>
              <span className="text-[#59432d]">·</span>
              <span className="font-mono-num text-[#7beaf2] truncate">✦ {worldEvent.name}</span>
              <span className="hidden xl:inline text-[#59432d]">·</span>
              <span className="hidden xl:inline font-mono-num text-[#baa78e]">
                {marketTrend.name} (×{marketTrend.multiplier.toFixed(2)})
              </span>
              {steadyHandBuff && (
                <span className="px-1.5 py-0.5 bg-[#36200f] border border-[#e67e35] font-mono-num text-[9px] font-bold text-[#ffd7b0]">
                  STEADY +6%
                </span>
              )}
              {sandboxUnlockAll && (
                <span className="px-1.5 py-0.5 bg-[#10282e] border border-[#3cc2cc] font-mono-num text-[9px] font-bold text-[#aef5fa]">
                  SANDBOX
                </span>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Coins, Mana, Stamina, Day, NEXT DAY, Utility Icons */}
        <div className="flex items-center gap-2.5 shrink-0 font-mono-num text-[11.5px]">
          <span className="flex items-center gap-1 text-[#f6dfaa] font-bold" title="Coins">
            <img src={POE_UI.icons.coins} alt="" className="w-4 h-4 object-contain" />
            {coins.toLocaleString()}
          </span>
          <span className="flex items-center gap-1 text-[#7beaf2] font-bold" title="Mana Stones">
            <img src={POE_UI.icons.mana} alt="" className="w-4 h-4 object-contain" />
            {manaStones}
          </span>
          <span
            className="flex items-center gap-1 text-[#f3e5cc] font-bold border-l border-[#59432d]/70 pl-2"
            title={`Stamina: ${Math.round(stamina)} / ${maxStamina}`}
          >
            <span className="px-1 py-0.5 bg-[#332412] border border-[#b5894b]/60 text-[8.5px] text-[#f2cf83] leading-none">
              STM
            </span>
            {Math.round(stamina)}/{maxStamina}
          </span>
          {onOpenStory && storyBadgeCode && (
            <button
              type="button"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onOpenStory();
              }}
              title="Open Story Chronicle & NPC Dialogue [J]"
              className={`inline-flex items-center gap-1.5 px-2 py-1 border font-display text-[9.5px] font-bold tracking-[0.11em] uppercase leading-none whitespace-nowrap transition ${
                storyHighlight
                  ? 'bg-[#2a1f10] border-[#f2cf83] text-[#fff4d4] shadow-[0_0_12px_rgba(242,207,131,0.35)] animate-pulse'
                  : 'bg-[#121622] border-[#c8aa6e]/50 text-[#d8c4a0] hover:border-[#f2cf83] hover:text-[#fff4d4]'
              }`}
            >
              <span className="text-[#f59e0b]">✦</span>
              <span>STORY {storyBadgeCode}</span>
            </button>
          )}
          <span
            className="inline-flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.1em] uppercase text-[#c2b097] border-l border-[#59432d]/70 pl-2 whitespace-nowrap"
            title={`Day ${day} · ${TIME_OF_DAY_META[timeOfDay].label} — ${TIME_OF_DAY_META[timeOfDay].hint}`}
          >
            <span>DAY {day}</span>
            <span
              className="px-1.5 py-0.5 border text-[8.5px] leading-none"
              style={{
                borderColor: `${TIME_OF_DAY_META[timeOfDay].accent}88`,
                color: TIME_OF_DAY_META[timeOfDay].accent,
                backgroundColor: 'rgba(15, 13, 18, 0.85)',
              }}
            >
              {TIME_OF_DAY_META[timeOfDay].shortLabel}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              forgeAudio.playUiFoley('metal');
              onAdvanceDay();
            }}
            className="poe-btn poe-btn-gold poe-rivet-btn inline-flex items-center gap-1.5 text-[9.5px] px-2.5 py-1 leading-none whitespace-nowrap"
            title="End day: restore Stamina, collect shelf sales, and refresh market"
          >
            <img src={POE_UI.actions.sun} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>NEXT DAY</span>
          </button>

          <div className="flex items-center gap-0.5 border-l border-[#59432d]/70 pl-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
              title={muted ? 'Unmute Audio' : 'Mute Audio'}
              className={`kv-pure-item w-6 h-6 flex items-center justify-center ${
                muted ? 'opacity-40 grayscale' : ''
              }`}
            >
              <img src={POE_UI.icons.horn} alt="" className="w-3.5 h-3.5 object-contain" />
            </button>
            <button
              type="button"
              onClick={onToggleHideHud}
              title="Hide UI / Cinema Mode [H]"
              className="kv-pure-item px-1 h-6 flex items-center justify-center font-mono-num text-[9.5px] font-bold text-[#d8c4a0]"
            >
              [H]
            </button>
            <button
              type="button"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onToggleFullscreen();
              }}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              title={isFullscreen ? 'Exit Fullscreen [F]' : 'Fullscreen [F]'}
              className={`kv-pure-item px-1 h-6 flex items-center justify-center font-mono-num text-[11px] font-bold leading-none ${
                isFullscreen ? 'text-[#7beaf2]' : 'text-[#d8c4a0]'
              }`}
            >
              {isFullscreen ? '⤢' : '⛶'}
            </button>
            <button
              type="button"
              onClick={() => {
                forgeAudio.playUiFoley('tick');
                onOpenSettings();
              }}
              aria-label="Settings"
              title="Settings & Hotkeys [Esc]"
              className="kv-pure-item w-6 h-6 flex items-center justify-center"
            >
              <img src={POE_UI.icons.gear} alt="" className="w-3.5 h-3.5 object-contain" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
