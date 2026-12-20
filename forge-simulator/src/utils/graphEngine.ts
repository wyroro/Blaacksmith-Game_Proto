import type { RaceId } from '../types/forge';
import type {
  BuildExportJSON,
  KeystoneId,
  SkillNode,
  StatModifierMap,
} from '../types/constellation';
import {
  getConstellationGraph,
  RACE_START_NODE_ID,
  RELIC_CORES,
} from '../data/treeGenerator';

const STAT_KEYS: Array<keyof StatModifierMap> = [
  'thermalControl',
  'hammerPrecision',
  'manaConductivity',
  'anomalyChance',
  'kitbashingLimit',
  'durabilityBonus',
  'weightReduction',
  'hazardResist',
  'runeSlots',
  'egoControl',
  'aisReduction',
  'critPrecision',
];

export function getStartNodeIdForRace(race: RaceId): string {
  return RACE_START_NODE_ID[race] ?? 'start_center';
}

/**
 * BFS Shortest-Path from ANY currently allocated node to `targetId`.
 * Returns the ordered array of unallocated node IDs to activate (including targetId),
 * or [] if already allocated or unreachable.
 */
export function findShortestPathToNode(
  targetId: string,
  allocatedSet: Set<string>
): string[] {
  if (allocatedSet.has(targetId) || allocatedSet.size === 0) return [];
  const { nodeMap } = getConstellationGraph();
  if (!nodeMap.has(targetId)) return [];

  const queue: string[] = [];
  const parent = new Map<string, string | null>();
  const visited = new Set<string>();

  // Multi-source BFS seeded from every currently allocated node
  for (const allocId of allocatedSet) {
    queue.push(allocId);
    visited.add(allocId);
    parent.set(allocId, null);
  }

  let head = 0;
  let found = false;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur === targetId) {
      found = true;
      break;
    }
    const node = nodeMap.get(cur);
    if (!node) continue;
    for (const nb of node.connections) {
      if (!visited.has(nb)) {
        visited.add(nb);
        parent.set(nb, cur);
        queue.push(nb);
      }
    }
  }

  if (!found) return [];

  const path: string[] = [];
  let cursor: string | null = targetId;
  while (cursor && !allocatedSet.has(cursor)) {
    path.push(cursor);
    cursor = parent.get(cursor) ?? null;
  }
  path.reverse();
  return path;
}

/**
 * Connected-Component Check (Orphan-Node Prevention):
 * Returns true if `targetId` can be refunded WITHOUT disconnecting any other allocated node
 * from `rootStartId`.
 */
export function canRefundNode(
  targetId: string,
  allocatedSet: Set<string>,
  rootStartId: string
): boolean {
  if (targetId === rootStartId) return false;
  if (!allocatedSet.has(targetId)) return false;

  const remaining = new Set(allocatedSet);
  remaining.delete(targetId);

  if (!remaining.has(rootStartId)) return false;

  const { nodeMap } = getConstellationGraph();
  const visited = new Set<string>([rootStartId]);
  const queue: string[] = [rootStartId];

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const node = nodeMap.get(cur);
    if (!node) continue;
    for (const nb of node.connections) {
      if (remaining.has(nb) && !visited.has(nb)) {
        visited.add(nb);
        queue.push(nb);
      }
    }
  }

  return visited.size === remaining.size;
}

/**
 * Prunes any disconnected nodes if the player changes Race (shifting the root Start Node).
 * Always guarantees the new Race's Starting Node is allocated.
 */
export function reconcileAllocatedForRace(
  allocatedNodeIds: string[],
  race: RaceId
): string[] {
  const rootId = getStartNodeIdForRace(race);
  const { nodeMap } = getConstellationGraph();
  const pool = new Set<string>(allocatedNodeIds.filter((id) => nodeMap.has(id)));
  pool.add(rootId);

  const visited = new Set<string>([rootId]);
  const queue: string[] = [rootId];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const node = nodeMap.get(cur);
    if (!node) continue;
    for (const nb of node.connections) {
      if (pool.has(nb) && !visited.has(nb)) {
        visited.add(nb);
        queue.push(nb);
      }
    }
  }
  return Array.from(visited);
}

/**
 * Returns the list of nodes located inside a Relic Socket's world radius.
 */
export function getNodesInRelicRadius(relicNode: SkillNode): SkillNode[] {
  if (relicNode.type !== 'relic' || !relicNode.radius) return [];
  const { nodes } = getConstellationGraph();
  const r = relicNode.radius;
  return nodes.filter(
    (n) =>
      n.id !== relicNode.id &&
      (n.type === 'small' || n.type === 'notable') &&
      Math.hypot(n.x - relicNode.x, n.y - relicNode.y) <= r
  );
}

export interface ComputedConstellationSummary {
  spentPoints: number;
  stats: Required<StatModifierMap>;
  activeKeystoneIds: KeystoneId[];
  activeKeystoneNodes: SkillNode[];
  amplifiedNodeIds: Set<string>;
}

/**
 * Computes total aggregated stats & active Keystones from all allocated nodes + socketed Relic Cores.
 */
export function computeConstellationSummary(
  allocatedNodeIds: string[],
  socketedRelics: Record<string, string>,
  race: RaceId
): ComputedConstellationSummary {
  const { nodeMap } = getConstellationGraph();
  const rootId = getStartNodeIdForRace(race);
  const allocSet = new Set(allocatedNodeIds);
  allocSet.add(rootId);

  const stats: Required<StatModifierMap> = {
    thermalControl: 0,
    hammerPrecision: 0,
    manaConductivity: 0,
    anomalyChance: 0,
    kitbashingLimit: 0,
    durabilityBonus: 0,
    weightReduction: 0,
    hazardResist: 0,
    runeSlots: 0,
    egoControl: 0,
    aisReduction: 0,
    critPrecision: 0,
  };

  // Pre-compute Relic Radius amplification multipliers per node
  const nodeAmplifier = new Map<string, number>();
  const amplifiedNodeIds = new Set<string>();

  for (const [socketNodeId, relicCoreId] of Object.entries(socketedRelics)) {
    if (!allocSet.has(socketNodeId)) continue;
    const socketNode = nodeMap.get(socketNodeId);
    const core = RELIC_CORES.find((c) => c.id === relicCoreId);
    if (!socketNode || !core) continue;

    // Add Relic Core's own flat bonus stats
    for (const k of STAT_KEYS) {
      const val = core.bonusStats[k];
      if (val) stats[k] += val;
    }

    // Amplify all Small & Notable nodes within its radius
    const inRadius = getNodesInRelicRadius(socketNode);
    for (const target of inRadius) {
      if (allocSet.has(target.id)) {
        const cur = nodeAmplifier.get(target.id) ?? 1.0;
        nodeAmplifier.set(target.id, cur + (core.radiusMultiplier - 1.0));
        amplifiedNodeIds.add(target.id);
      }
    }
  }

  const activeKeystoneIds: KeystoneId[] = [];
  const activeKeystoneNodes: SkillNode[] = [];

  for (const id of allocSet) {
    const node = nodeMap.get(id);
    if (!node) continue;
    const mult = nodeAmplifier.get(id) ?? 1.0;

    for (const k of STAT_KEYS) {
      const v = node.stats[k];
      if (v) {
        stats[k] += Math.round(v * mult);
      }
    }

    if (node.type === 'keystone' && node.keystoneId) {
      activeKeystoneIds.push(node.keystoneId);
      activeKeystoneNodes.push(node);
    }
  }

  // Starting node costs 0 Forge Points!
  const spentPoints = Math.max(0, allocSet.size - 1);

  return {
    spentPoints,
    stats,
    activeKeystoneIds,
    activeKeystoneNodes,
    amplifiedNodeIds,
  };
}

export function buildExportJson(
  race: RaceId,
  maxForgePoints: number,
  allocatedNodeIds: string[],
  socketedRelics: Record<string, string>
): BuildExportJSON {
  const summary = computeConstellationSummary(allocatedNodeIds, socketedRelics, race);
  return {
    engine: 'Blacksmith-Crafting-Engine',
    version: '1.0.0',
    race,
    maxForgePoints,
    allocatedNodeIds,
    socketedRelics,
    activeKeystones: summary.activeKeystoneNodes.map((n) => n.name),
    computedStats: summary.stats,
  };
}
