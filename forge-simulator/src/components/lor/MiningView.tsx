import React, { useEffect, useState } from 'react';
import {
  getCraftComponentById,
  MINING_ZONES,
  PICKAXE_UNLOCK_HINTS,
  type MiningZoneDef,
} from '../../data/economyData';
import { POE_UI } from '../../data/poeAssets';
import {
  getStrikeStaminaCost,
  MAX_VEINS_PER_DAY,
  useGameStore,
  type MineLootReport,
} from '../../store/useGameStore';
import {
  COMPASS_ICON_URL,
  getMetalIconUrl,
  getMiningZoneIconUrl,
} from '../../utils/assetIcons';
import { forgeAudio } from '../../utils/forgeAudio';
import { GameSceneShell } from '../layout/GameSceneShell';
import {
  RuneterraButton,
  RuneterraCard,
  RuneterraDialButton,
  RuneterraKeywordPill,
  RuneterraPanel,
  RuneterraProgressBar,
  RuneterraTabBar,
} from '../ui/RuneterraPrimitives';
import { MiningExpeditionMap } from './MiningExpeditionMap';

interface MiningViewProps {
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onGoToForge: () => void;
  onGoToSmelting: () => void;
  onMinePulse: () => void;
  autoMineLogs: MineLootReport[];
}

type MiningTab = 'zones' | 'map' | 'log';

export const MiningView: React.FC<MiningViewProps> = ({
  selectedZoneId,
  onSelectZone,
  onGoToForge,
  onGoToSmelting,
  onMinePulse,
  autoMineLogs,
}) => {
  const { state, mineZone, setAutoMine } = useGameStore();
  const [tab, setTab] = useState<MiningTab>('zones');
  const [manualLogs, setManualLogs] = useState<MineLootReport[]>([]);
  const [lastStrikeMsg, setLastStrikeMsg] = useState<string | null>(null);

  const mapExpanded = tab === 'map';

  // Hotkey [M] toggles between Expanded Khor-Vael Expedition Atlas & Live Blacksmith Zone View
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyM') {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        setTab((cur) => (cur === 'map' ? 'zones' : 'map'));
      } else if (e.code === 'Escape' && mapExpanded) {
        e.preventDefault();
        forgeAudio.playUiFoley('tick');
        setTab('zones');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mapExpanded]);

  const selectedZone = MINING_ZONES.find((z) => z.id === selectedZoneId) ?? MINING_ZONES[0];
  const combinedLogs = [...autoMineLogs, ...manualLogs].slice(0, 10);

  const isLocked = (z: MiningZoneDef) =>
    !state.sandboxUnlockAll && state.equippedPickaxeTier < z.requiredPickaxeTier;

  const selectedLocked = isLocked(selectedZone);
  const strikeCost = getStrikeStaminaCost(selectedZone.staminaCost);
  const dailyCapReached = !state.sandboxUnlockAll && state.dailyVeinsCleared >= MAX_VEINS_PER_DAY;
  const lowStamina = !state.sandboxUnlockAll && state.stamina < strikeCost;
  const activeVein = state.zoneVeins[selectedZone.id];
  const veinMaxHits = activeVein?.maxHits ?? (selectedZone.tier >= 4 ? 5 : selectedZone.tier >= 2 ? 4 : 3);
  const veinHitsRemaining = activeVein?.remainingHits ?? veinMaxHits;
  const isAutoOnSelected = state.autoMineEnabled && state.autoMineZoneId === selectedZone.id;

  const handleMineSelected = () => {
    if (selectedLocked || lowStamina || dailyCapReached) {
      forgeAudio.playUiFoley('tick');
      return;
    }
    const loot = mineZone(selectedZone);
    if (!loot) return;
    onMinePulse();
    setLastStrikeMsg(loot.message);
    forgeAudio.playAnvilStrike(
      loot.veinBroken || loot.strikeOutcome === 'crit' ? 'perfect' : 'solid',
      loot.veinBroken ? 'heavy' : 'precision',
      'heavy',
      1
    );
    if (loot.veinBroken || loot.oresGained.length > 0) {
      setManualLogs((prev) => [loot, ...prev].slice(0, 8));
    }
  };

  const handleToggleAuto = () => {
    if (selectedLocked) {
      forgeAudio.playUiFoley('tick');
      return;
    }
    forgeAudio.playUiFoley('metal');
    if (isAutoOnSelected) {
      setAutoMine(false, selectedZone.id);
    } else {
      setAutoMine(true, selectedZone.id);
    }
  };

  const totalOres = Object.values(state.ores).reduce((s, v) => s + (v > 0 ? v : 0), 0);

  const leftPanel = (
    <RuneterraPanel
      title="MINING GROUNDS"
      className="h-full"
      footer={
        <div className="flex items-center justify-between font-mono-num text-[10px] text-[#A09B8C]">
          <span>
            PICKAXE: <strong className="text-[#C8AA6E]">T{state.equippedPickaxeTier}</strong>
          </span>
          <span>
            TOTAL ORES: <strong className="text-[#F0E6D2]">{totalOres}</strong>
          </span>
        </div>
      }
    >
      <RuneterraTabBar
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'zones', label: 'ZONES' },
          { id: 'map', label: 'ATLAS [M]' },
          { id: 'log', label: 'LOG', badge: combinedLogs.length || undefined },
        ]}
      />

      {tab === 'zones' ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Interactive Khor-Vael Mini Expedition Map docked cleanly at top */}
          <MiningExpeditionMap
            mode="mini"
            zones={MINING_ZONES}
            selectedZoneId={selectedZone.id}
            autoMineZoneId={state.autoMineZoneId}
            autoMineEnabled={state.autoMineEnabled}
            equippedPickaxeTier={state.equippedPickaxeTier}
            sandboxUnlockAll={state.sandboxUnlockAll}
            onSelectZone={onSelectZone}
            onToggleExpand={() => setTab('map')}
          />

          {/* 7 Zone Cards with Bespoke Frameless Zone Emblem Icons */}
          <div className="flex-1 overflow-y-auto rt-scroll p-2.5 grid grid-cols-2 gap-2 content-start">
            {MINING_ZONES.map((zone) => {
              const locked = isLocked(zone);
              const activeAuto = state.autoMineEnabled && state.autoMineZoneId === zone.id;

              return (
                <RuneterraCard
                  key={zone.id}
                  compact
                  title={zone.shortName}
                  subtitle={`-${zone.staminaCost} STM · +${zone.xpReward} XP`}
                  iconUrl={getMiningZoneIconUrl(zone.id)}
                  badgeText={activeAuto ? 'AUTO' : `T${zone.tier}`}
                  tier={Math.max(1, Math.min(5, zone.tier)) as 1 | 2 | 3 | 4 | 5}
                  selected={selectedZone.id === zone.id}
                  locked={locked}
                  lockLabel={`Pickaxe T${zone.requiredPickaxeTier}`}
                  allowInspectWhenLocked
                  onClick={() => {
                    forgeAudio.playUiFoley('tick');
                    onSelectZone(zone.id);
                  }}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto rt-scroll p-3 space-y-2">
          {combinedLogs.length === 0 ? (
            <div className="py-10 text-center font-mono-num text-[11px] text-[#baa78e]">
              No mining hauls yet. Press MINE or toggle Auto-Mine.
            </div>
          ) : (
            combinedLogs.map((log, i) => (
              <div
                key={`${log.zoneName}-${i}`}
                className="p-2.5 bg-[#0a101a]/88 border border-[#C8AA6E]/30 space-y-1 animate-step-enter"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-display font-bold uppercase text-[#F0E6D2] truncate">
                    {log.zoneName}
                  </span>
                  <span className="font-mono-num font-bold text-[#0AC8B9]">+{log.xpGained} XP</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {log.oresGained.map((o) => (
                    <RuneterraKeywordPill key={o.metalId} tone="gold">
                      +{o.amount} {o.metalId}
                    </RuneterraKeywordPill>
                  ))}
                  {log.componentsGained?.map((c) => (
                    <RuneterraKeywordPill key={c.componentId} tone="amber">
                      +{c.amount} {c.name}
                    </RuneterraKeywordPill>
                  ))}
                  {log.stoneGained && (
                    <RuneterraKeywordPill tone="teal">
                      ✦ {log.stoneGained.name}
                    </RuneterraKeywordPill>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </RuneterraPanel>
  );

  const rightInspector = (
    <RuneterraPanel
      title={selectedZone.shortName}
      subtitle={`${selectedZone.regionTitle.toUpperCase()} · TIER ${selectedZone.tier}`}
      titleIcon={<img src={POE_UI.icons.pickaxe} alt="" className="w-3.5 h-3.5 object-contain" />}
      accent={isAutoOnSelected ? 'teal' : selectedLocked ? 'danger' : 'gold'}
    >
      <div className="p-3 space-y-2.5">
        {/* Frameless Zone Landmark Header + Stamina */}
        <div className="flex items-center gap-2.5">
          <img
            src={getMiningZoneIconUrl(selectedZone.id)}
            alt={selectedZone.name}
            className={`w-12 h-12 object-contain shrink-0 drop-shadow-[0_0_12px_rgba(200,170,110,0.45)] ${
              selectedLocked ? 'grayscale opacity-65' : ''
            }`}
          />
          <div className="flex-1 min-w-0 space-y-1.5">
            <RuneterraProgressBar
              label="STAMINA"
              valueLabel={`${state.stamina}/${state.maxStamina}`}
              value={state.stamina}
              max={state.maxStamina}
              tone={lowStamina ? 'danger' : 'teal'}
              size="thin"
            />
            <RuneterraProgressBar
              label="ORE VEIN INTEGRITY"
              valueLabel={`${veinHitsRemaining}/${veinMaxHits} HITS`}
              value={veinHitsRemaining}
              max={veinMaxHits}
              tone={veinHitsRemaining <= 1 ? 'amber' : 'gold'}
              size="thin"
            />
            <div className="flex items-center justify-between text-[10px] font-mono-num">
              <span className="text-[#A09B8C]">
                STRIKE <strong className="text-[#F0E6D2]">-{strikeCost} STM</strong>
              </span>
              <span className="text-[#A09B8C]">
                VEINS TODAY{' '}
                <strong className={dailyCapReached ? 'text-red-400' : 'text-[#0AC8B9]'}>
                  {state.dailyVeinsCleared}/{MAX_VEINS_PER_DAY}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Rare Drop Line */}
        <div className="flex justify-between items-center text-[10.5px] font-mono-num border-t border-[#C8AA6E]/20 pt-1.5">
          <span className="text-[#A09B8C]">RARE DROP:</span>
          <strong className="text-[#F59E0B] truncate max-w-[140px]">
            {selectedZone.rareStoneDrop.label}
          </strong>
        </div>

        {/* Ore & Organic Drops Preview */}
        <div className="flex flex-wrap gap-1 pt-1 border-t border-[#C8AA6E]/20">
          {selectedZone.oreDrops.map((d) => (
            <span
              key={d.metalId}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#080d16] border border-[#C8AA6E]/35 font-mono-num text-[9.5px] text-[#F0E6D2]"
            >
              <img
                src={getMetalIconUrl(d.metalId)}
                alt={d.metalId}
                className="w-3.5 h-3.5 object-contain"
              />
              <span className="capitalize">{d.metalId}</span>
              <span className="text-[#C8AA6E]">
                {d.min}-{d.max}
              </span>
            </span>
          ))}
          {selectedZone.componentDrops?.map((c) => {
            const def = getCraftComponentById(c.componentId);
            return (
              <span
                key={c.componentId}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#08161d] border border-[#0AC8B9]/40 font-mono-num text-[9.5px] text-[#99F6E4]"
              >
                <img
                  src={def.iconUrl}
                  alt={def.shortName}
                  className="w-3.5 h-3.5 object-contain shrink-0"
                />
                <span>{def.shortName}</span>
                <span className="text-[#0AC8B9]">
                  {c.min}-{c.max}
                </span>
              </span>
            );
          })}
        </div>

        {/* Zone Lore */}
        <p className="text-[10px] text-[#c7c0b0] leading-snug bg-[#080d16]/85 border border-[#C8AA6E]/20 p-2">
          {selectedZone.lore}
        </p>

        {/* Live Multi-Strike Vein Feedback */}
        {lastStrikeMsg && (
          <div className="text-[10.5px] font-medium text-[#f6dfaa] bg-[#161108]/95 border border-[#C8AA6E]/45 px-2 py-1.5 leading-snug animate-step-enter">
            {lastStrikeMsg}
          </div>
        )}

        {/* Semantic Status Pills */}
        <div className="space-y-1">
          {selectedLocked ? (
            <>
              <RuneterraKeywordPill tone="danger" fullWidth>
                LOCKED · REQUIRES PICKAXE T{selectedZone.requiredPickaxeTier}
              </RuneterraKeywordPill>
              <div className="text-[9.5px] text-[#F59E0B] bg-[#161108] border border-[#F59E0B]/35 px-2 py-1 leading-snug">
                <strong>Unlock:</strong>{' '}
                {PICKAXE_UNLOCK_HINTS[selectedZone.requiredPickaxeTier] ??
                  `Forge a T${selectedZone.requiredPickaxeTier} mining tool`}
              </div>
            </>
          ) : dailyCapReached ? (
            <RuneterraKeywordPill tone="amber" fullWidth>
              NIGHTFALL · {MAX_VEINS_PER_DAY}/{MAX_VEINS_PER_DAY} VEINS CLEARED — SLEEP UNTIL DAWN
            </RuneterraKeywordPill>
          ) : (
            <RuneterraKeywordPill tone="teal" fullWidth>
              ✦ PICKAXE T{state.equippedPickaxeTier} · BREAK VEIN (+1 TIME SLOT)
            </RuneterraKeywordPill>
          )}
          <RuneterraKeywordPill tone={isAutoOnSelected ? 'amber' : 'neutral'} fullWidth>
            ✦ {isAutoOnSelected ? 'AUTO-MINE: ACTIVE (2.6s)' : 'AUTO-MINE: STANDBY'}
          </RuneterraKeywordPill>
        </div>

        {/* Inspector Secondary Actions */}
        <div className="grid grid-cols-3 gap-1 pt-0.5">
          <RuneterraButton
            variant={mapExpanded ? 'gold' : 'obsidian'}
            size="xs"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              setTab((cur) => (cur === 'map' ? 'zones' : 'map'));
            }}
          >
            <img src={COMPASS_ICON_URL} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>{mapExpanded ? 'SMITH' : 'ATLAS'}</span>
          </RuneterraButton>
          <RuneterraButton
            variant={isAutoOnSelected ? 'teal' : 'obsidian'}
            size="xs"
            disabled={selectedLocked}
            onClick={handleToggleAuto}
          >
            <span>{isAutoOnSelected ? 'STOP' : 'AUTO'}</span>
          </RuneterraButton>
          <RuneterraButton
            variant="obsidian"
            size="xs"
            onClick={() => {
              forgeAudio.playUiFoley('tick');
              selectedLocked ? onGoToForge() : onGoToSmelting();
            }}
          >
            <span>{selectedLocked ? 'FORGE' : 'SMELT'}</span>
          </RuneterraButton>
        </div>
      </div>
    </RuneterraPanel>
  );

  const rightDial = (
    <RuneterraDialButton
      label={
        selectedLocked ? 'LOCKED' : dailyCapReached ? 'NIGHT' : lowStamina ? 'NO STM' : 'STRIKE'
      }
      sublabel={
        selectedLocked
          ? `PICKAXE T${selectedZone.requiredPickaxeTier}`
          : dailyCapReached
          ? 'SLEEP DAWN'
          : `-${strikeCost} STM · ${veinHitsRemaining} HIT`
      }
      hotkey="CLICK"
      variant={selectedLocked || lowStamina || dailyCapReached ? 'danger' : 'teal'}
      disabled={selectedLocked || lowStamina || dailyCapReached}
      active={isAutoOnSelected}
      onClick={handleMineSelected}
    />
  );

  return (
    <GameSceneShell
      leftPanel={leftPanel}
      hideLeftPanel={mapExpanded}
      centerOverlay={
        mapExpanded ? (
          <div className="w-full h-[min(570px,calc(100vh-88px))] px-1 animate-step-enter">
            <MiningExpeditionMap
              mode="expanded"
              zones={MINING_ZONES}
              selectedZoneId={selectedZone.id}
              autoMineZoneId={state.autoMineZoneId}
              autoMineEnabled={state.autoMineEnabled}
              equippedPickaxeTier={state.equippedPickaxeTier}
              sandboxUnlockAll={state.sandboxUnlockAll}
              onSelectZone={onSelectZone}
              onToggleExpand={() => setTab('zones')}
            />
          </div>
        ) : undefined
      }
      rightInspector={rightInspector}
      rightDial={rightDial}
    />
  );
};
