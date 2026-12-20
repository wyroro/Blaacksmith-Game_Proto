import React from 'react';
import { Flame, Hammer, ShieldAlert, Sparkles, Wrench, Zap } from 'lucide-react';
import { UI_KIT_SKILLS } from '../data/uiKitManifest';
import type { BlacksmithConfig, KeystoneConfig, RaceId, RankInfo } from '../types/forge';
import { getRacePortraitUrl } from '../utils/assetIcons';
import { forgeAudio } from '../utils/forgeAudio';
import { getRaceDefinition, RACES } from '../utils/metallurgyMath';
import { RuneterraKeywordPill, RuneterraPanel } from './ui/RuneterraPrimitives';

interface BlacksmithPanelProps {
  config: BlacksmithConfig;
  rank: RankInfo;
  onChange: (next: BlacksmithConfig) => void;
}

const KEYSTONE_CARDS: Array<{
  key: keyof KeystoneConfig;
  title: string;
  discipline: string;
  iconSrc: string;
  effect: string;
  tradeOff: string;
}> = [
  {
    key: 'kintsugiDoctrine',
    title: 'Kintsugi Doctrine',
    discipline: 'Defect-Alchemist',
    iconSrc: UI_KIT_SKILLS.kintsugiDoctrine,
    effect:
      'Menyelamatkan Hairline Fracture (Quench Shock) & Alloy Rejection menjadi item "Kintsugi-Forged" berurat emas + 1 Unique Passive.',
    tradeOff: '-15% Base Stats & tidak menyelamatkan Core Fracture / Overheating.',
  },
  {
    key: 'clockworkHeresy',
    title: 'Clockwork Heresy',
    discipline: 'Extreme Artificer',
    iconSrc: UI_KIT_SKILLS.clockworkHeresy,
    effect: 'Mengizinkan Complex Kitbashing (piston/engsel/rantai) pada logam T4.',
    tradeOff: '-50% Max Durability & risiko Gear-Jam.',
  },
  {
    key: 'absolutePurity',
    title: 'Absolute Purity',
    discipline: 'Forge-Ascendant',
    iconSrc: UI_KIT_SKILLS.absolutePurity,
    effect:
      '+40% Raw Stats apabila menggunakan Simple Form (tanpa mekanisme) & tanpa ukiran Rune.',
    tradeOff: 'Kebebasan Kitbashing terkunci di 0% pada semua tier.',
  },
  {
    key: 'calamityVessel',
    title: 'Calamity Vessel',
    discipline: 'Calamity-Tamer',
    iconSrc: UI_KIT_SKILLS.calamityVessel,
    effect:
      'Mengonversi Volatility (+1.2%/pt) & jumlah Debuff (+8% tiap debuff) menjadi Bonus Raw Damage.',
    tradeOff: 'Aura of Ruin pasif mengikis durabilitas gear di sekitar.',
  },
];

export const BlacksmithPanel: React.FC<BlacksmithPanelProps> = ({
  config,
  rank,
  onChange,
}) => {
  const activeRace = getRaceDefinition(config.race);

  const toggleKeystone = (key: keyof KeystoneConfig) => {
    const nextVal = !config.keystones[key];
    const nextKeystones: KeystoneConfig = {
      ...config.keystones,
      [key]: nextVal,
    };
    if (key === 'absolutePurity' && nextVal) {
      nextKeystones.clockworkHeresy = false;
    } else if (key === 'clockworkHeresy' && nextVal) {
      nextKeystones.absolutePurity = false;
    }
    onChange({ ...config, keystones: nextKeystones });
  };

  return (
    <RuneterraPanel
      title="PHYSIOLOGY & KEYSTONES"
      subtitle={`LVL ${config.level} · ${rank.name.toUpperCase()}`}
      accent="gold"
    >
      <div className="p-4 space-y-4">
        {/* 1. Race Selector (Visual 6-Lineage Portrait Grid) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] font-display font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
            <span>SMITH LINEAGE (6 RACES)</span>
            <span className="font-mono-num text-[#A09B8C]">{activeRace.startSector}</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {RACES.map((r) => {
              const selected = config.race === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    onChange({ ...config, race: r.id as RaceId });
                  }}
                  className={`relative p-1.5 border text-left transition flex items-center gap-2 overflow-hidden ${
                    selected
                      ? 'bg-[#241b10] border-[#f2cf83] shadow-[0_0_12px_rgba(242,207,131,0.22)]'
                      : 'bg-[#080d16]/90 border-[#C8AA6E]/25 hover:border-[#C8AA6E]/70'
                  }`}
                >
                  <div className="relative w-9 h-11 shrink-0 flex items-end justify-center overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full blur-sm opacity-45"
                      style={{ backgroundColor: r.color }}
                    />
                    <img
                      src={getRacePortraitUrl(r.id)}
                      alt={r.name}
                      draggable={false}
                      className="relative h-14 w-auto object-cover object-top select-none"
                    />
                  </div>
                  <div className="min-w-0">
                    <div
                      className="font-display text-[10px] font-bold uppercase leading-tight truncate"
                      style={{ color: selected ? '#fff4d4' : '#e5dccf' }}
                    >
                      {r.name}
                    </div>
                    <div className="font-mono-num text-[8.5px] text-[#A09B8C] truncate">
                      {r.epithet}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-2.5 bg-[#080d16]/90 border border-[#C8AA6E]/30 space-y-1.5 text-[11px]">
            <div className="flex items-start gap-2">
              <Sparkles
                className="w-3.5 h-3.5 mt-0.5 shrink-0"
                style={{ color: activeRace.color }}
              />
              <div>
                <strong className="text-[#F0E6D2]">{activeRace.passiveTitle}: </strong>
                <span className="text-[#A09B8C]">{activeRace.passiveDesc}</span>
              </div>
            </div>
            <div className="flex items-start gap-2 pt-1.5 border-t border-[#C8AA6E]/20">
              <ShieldAlert className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#EF4444]" />
              <div>
                <strong className="text-[#FCA5A5]">{activeRace.tradeOffTitle}: </strong>
                <span className="text-[#A09B8C]">{activeRace.tradeOffDesc}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Level Slider & Rank Caps */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-display font-bold uppercase tracking-[0.14em]">
            <span className="text-[#C8AA6E]">LEVEL PENEMPA (1–100)</span>
            <span className="font-mono-num text-[#F0E6D2]">{rank.name}</span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            value={config.level}
            onChange={(e) => onChange({ ...config, level: Number(e.target.value) })}
            className="w-full accent-[#C8AA6E] cursor-pointer"
          />
          <div className="grid grid-cols-3 gap-2 text-center font-mono-num">
            <div className="p-2 bg-[#080d16] border border-[#C8AA6E]/30">
              <div className="text-[9px] text-[#A09B8C] uppercase">FURNACE</div>
              <div className="text-xs font-bold text-[#F59E0B]">T{rank.maxFurnaceTier}</div>
            </div>
            <div className="p-2 bg-[#080d16] border border-[#C8AA6E]/30">
              <div className="text-[9px] text-[#A09B8C] uppercase">UPGRADE</div>
              <div className="text-xs font-bold text-[#0AC8B9]">+{rank.maxUpgrade}</div>
            </div>
            <div className="p-2 bg-[#080d16] border border-[#C8AA6E]/30">
              <div className="text-[9px] text-[#A09B8C] uppercase">ANOMALY</div>
              <div className="text-xs font-bold text-[#C8AA6E]">
                {rank.canSingularity ? '1-of-1' : rank.canAnomalyForge ? 'OPEN' : 'LOCK'}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Thermal Control & Hammer Tier */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] font-display font-bold uppercase tracking-[0.14em]">
            <span className="text-[#C8AA6E] flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#F59E0B]" /> THERMAL CONTROL
            </span>
            <span className="font-mono-num text-[#F59E0B]">{config.thermalControl}/100</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={config.thermalControl}
            onChange={(e) => onChange({ ...config, thermalControl: Number(e.target.value) })}
            className="w-full accent-[#F59E0B] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] font-display font-bold uppercase tracking-[0.14em]">
            <span className="text-[#C8AA6E] flex items-center gap-1.5">
              <Hammer className="w-3.5 h-3.5 text-[#C8AA6E]" /> HAMMER TIER
            </span>
            <span className="font-mono-num text-[#F0E6D2]">T{config.hammerTier}</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((tier) => {
              const active = config.hammerTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => onChange({ ...config, hammerTier: tier })}
                  className={`rt-chamfer-4 py-1.5 font-mono-num text-xs font-bold border transition ${
                    active
                      ? 'bg-[#2a2012] border-[#C8AA6E] text-[#F0E6D2]'
                      : 'bg-[#080d16] border-[#C8AA6E]/25 text-[#8c8577] hover:border-[#C8AA6E]'
                  }`}
                >
                  T{tier}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Keystones */}
        <div className="space-y-2 pt-2 border-t border-[#C8AA6E]/25">
          <div className="flex items-center justify-between text-[10px] font-display font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#F59E0B]" /> CONSTELLATION KEYSTONES
            </span>
          </div>

          <div className="space-y-2">
            {KEYSTONE_CARDS.map((ks) => {
              const active = config.keystones[ks.key];
              return (
                <button
                  key={ks.key}
                  type="button"
                  onClick={() => toggleKeystone(ks.key)}
                  className={`rt-chamfer-4 w-full text-left p-2.5 border transition space-y-1 ${
                    active
                      ? 'bg-[#251e13] border-[#C8AA6E] shadow-[0_0_14px_rgba(200,170,110,0.2)]'
                      : 'bg-[#080d16]/85 border-[#C8AA6E]/25 hover:border-[#C8AA6E]/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={ks.iconSrc}
                        alt={ks.title}
                        className="w-8 h-8 object-cover border border-[#C8AA6E]/70 shrink-0"
                      />
                      <span className="kv-font-display text-xs font-bold uppercase text-[#F0E6D2] truncate">
                        {ks.title}
                      </span>
                    </div>
                    <RuneterraKeywordPill tone={active ? 'gold' : 'neutral'}>
                      {active ? 'ACTIVE' : ks.discipline}
                    </RuneterraKeywordPill>
                  </div>
                  <p className="text-[11px] text-[#c7c0b0] leading-snug">{ks.effect}</p>
                  <p className="text-[10px] text-[#FCA5A5] flex items-center gap-1">
                    <Wrench className="w-3 h-3 shrink-0" />
                    <span>Trade-Off: {ks.tradeOff}</span>
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </RuneterraPanel>
  );
};
