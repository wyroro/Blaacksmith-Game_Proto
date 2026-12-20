import React from 'react';
import { POE_UI } from '../../data/poeAssets';
import { forgeAudio } from '../../utils/forgeAudio';
import type { NavTabId } from '../../types/forge';

interface CompactLeftRailProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  unspentSkillPoints: number;
  readyQuestCount: number;
  shopListedCount: number;
  smeltQueueCount: number;
  homeDraftBadgeCount: number;
}

const RAIL_ITEMS: Array<{
  id: NavTabId;
  label: string;
  hotkey: string;
  icon: string;
}> = [
  { id: 'home', label: 'HOME', hotkey: '1', icon: POE_UI.icons.hearth },
  { id: 'mining', label: 'MINING', hotkey: '2', icon: POE_UI.icons.pickaxe },
  { id: 'smelting', label: 'SMELT', hotkey: '3', icon: POE_UI.icons.crucible },
  { id: 'forging', label: 'FORGE', hotkey: '4', icon: POE_UI.icons.anvil },
  { id: 'shop', label: 'SHOP', hotkey: '5', icon: POE_UI.icons.scales },
  { id: 'constellation', label: 'SKILLS', hotkey: '6', icon: POE_UI.icons.astrolabe },
  { id: 'quests', label: 'QUESTS', hotkey: '7', icon: POE_UI.icons.scroll },
];

/**
 * Ultra-Compact 62px Left Vertical Navigation Rail matching the global reference layout.
 * Uses hand-painted oil-paint PNG icons (ZERO SVG) with warm ember active highlight.
 */
export const CompactLeftRail: React.FC<CompactLeftRailProps> = ({
  activeTab,
  onSelectTab,
  unspentSkillPoints,
  readyQuestCount,
  shopListedCount,
  smeltQueueCount,
  homeDraftBadgeCount,
}) => {
  const getBadge = (id: NavTabId): { text: string; tone: 'gold' | 'teal' | 'amber' } | null => {
    if (id === 'home' && homeDraftBadgeCount > 0)
      return { text: `+${homeDraftBadgeCount}`, tone: 'teal' };
    if (id === 'smelting' && smeltQueueCount > 0)
      return { text: `${smeltQueueCount}`, tone: 'amber' };
    if (id === 'shop' && shopListedCount > 0)
      return { text: `${shopListedCount}`, tone: 'gold' };
    if (id === 'constellation' && unspentSkillPoints > 0)
      return { text: `+${unspentSkillPoints}`, tone: 'amber' };
    if (id === 'quests' && readyQuestCount > 0)
      return { text: `${readyQuestCount}`, tone: 'teal' };
    return null;
  };

  return (
    <nav
      aria-label="Workshop Navigation"
      className="relative z-30 w-[62px] h-full shrink-0 bg-[#100c09]/92 border-r border-[#8a683a]/45 flex flex-col items-center py-2 select-none"
    >
      {/* Top-Left Game Logo Crest (KHOR-VAEL) */}
      <button
        type="button"
        title="KHOR-VAEL: The Tempered Realm"
        onClick={() => {
          forgeAudio.playUiFoley('tick');
          onSelectTab('home');
        }}
        className="w-full pt-1 pb-2.5 mb-1 border-b border-[#8a683a]/35 flex flex-col items-center justify-center gap-0.5 hover:brightness-125 transition-all shrink-0 cursor-pointer"
      >
        <img
          src="/assets/branding/khor-vael-emblem.png"
          alt="KHOR-VAEL"
          draggable={false}
          className="w-11 h-11 object-contain drop-shadow-[0_0_10px_rgba(242,207,131,0.45)]"
        />
        <span className="font-display text-[7px] font-black tracking-[0.14em] uppercase text-[#f2cf83] leading-none">
          KHOR-VAEL
        </span>
      </button>

      <div className="flex-1 w-full flex flex-col items-center justify-center gap-1">
      {RAIL_ITEMS.map((item) => {
        const active = activeTab === item.id;
        const badge = getBadge(item.id);
        return (
          <button
            key={item.id}
            type="button"
            title={`${item.label} [${item.hotkey}]`}
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              onSelectTab(item.id);
            }}
            className={`relative w-full py-2.5 flex flex-col items-center justify-center gap-1 transition-all ${
              active
                ? 'bg-gradient-to-r from-[#d4923e]/35 via-[#6b451c]/30 to-transparent text-[#fff1cb]'
                : 'text-[#a8967c] hover:text-[#f3e5cc] hover:bg-[#241911]/55'
            }`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1 bottom-1 w-[3px] bg-[#f2cf83] shadow-[0_0_10px_#f2cf83]"
              />
            )}
            <img
              src={item.icon}
              alt=""
              draggable={false}
              className={`w-6 h-6 object-contain transition-transform ${
                active ? 'scale-110 brightness-115' : 'opacity-80'
              }`}
            />
            <span className="font-display text-[8.5px] font-bold tracking-[0.1em] uppercase leading-none">
              {item.label}
            </span>
            {badge && (
              <span
                className={`absolute top-1 right-1 px-1 py-0.5 font-mono-num text-[7.5px] font-black leading-none border ${
                  badge.tone === 'teal'
                    ? 'bg-[#0e2d33] border-[#3cc2cc] text-[#bef6fa]'
                    : badge.tone === 'amber'
                    ? 'bg-[#3b1e0b] border-[#e67e35] text-[#ffd9b3]'
                    : 'bg-[#332412] border-[#f2cf83] text-[#fff1cb]'
                }`}
              >
                {badge.text}
              </span>
            )}
          </button>
        );
      })}
      </div>
    </nav>
  );
};
