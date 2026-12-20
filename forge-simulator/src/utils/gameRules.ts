export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export const FORGE_STAMINA_COST = 15;

export function computeMaxStamina(level: number): number {
  return Math.min(200, 100 + Math.floor(Math.max(1, level) / 5) * 10);
}

export function getNextTimeSlot(cur: TimeOfDay): TimeOfDay {
  if (cur === 'morning') return 'afternoon';
  if (cur === 'afternoon') return 'evening';
  if (cur === 'evening') return 'night';
  return 'night';
}

export function createAlloyKey(idA: string, idB: string): string {
  return [idA, idB].sort().join('+');
}

export interface VnConditionState {
  activeRouteId: string | null;
  flags: Record<string, string | number | boolean>;
  relationships: Record<string, number>;
  visitedScenes: string[];
}

export function coerceVnValue(raw: string): string | number | boolean | null {
  const s = raw.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null') return null;
  const n = Number(s);
  if (!Number.isNaN(n) && s !== '') return n;
  return s.replace(/^["']|["']$/g, '');
}

export function evalVnCondition(expr: string, st: VnConditionState): boolean {
  const m = expr
    .trim()
    .match(/^(flag|rel|route|visited):([A-Za-z0-9_.:-]+)(?:(==|!=|>=|<=|>|<)(.+))?$/);
  if (!m) return false;
  const [, kind, key, op, rhsRaw] = m;
  if (kind === 'visited') return st.visitedScenes.includes(key);
  if (kind === 'route') return st.activeRouteId === key;
  const lhs = kind === 'rel' ? (st.relationships[key] ?? 0) : st.flags[key];
  if (!op) return Boolean(lhs);
  const rhs = coerceVnValue(rhsRaw ?? '');
  if (op === '==') return lhs === rhs;
  if (op === '!=') return lhs !== rhs;
  const ln = Number(lhs);
  const rn = Number(rhs);
  if (Number.isNaN(ln) || Number.isNaN(rn)) return false;
  if (op === '>=') return ln >= rn;
  if (op === '<=') return ln <= rn;
  if (op === '>') return ln > rn;
  if (op === '<') return ln < rn;
  return false;
}

export function evalAllVnConditions(
  conds: string[] | undefined,
  st: VnConditionState
): boolean {
  if (!conds || conds.length === 0) return true;
  return conds.every((c) => evalVnCondition(c, st));
}

export const MAX_VEINS_PER_DAY = 4;

export type VeinStrikeOutcome = 'crack' | 'chip' | 'crit' | 'shatter';

export function getStrikeStaminaCost(zoneStaminaCost: number): number {
  return Math.max(2, Math.round(zoneStaminaCost / 4));
}

export function rollVeinMaxHits(zoneTier: number, rng: () => number = Math.random): number {
  const minHits = zoneTier >= 4 ? 5 : zoneTier >= 2 ? 4 : 3;
  return minHits + (rng() < 0.5 ? 0 : 1);
}

export function resolveVeinStrike(
  remainingHits: number,
  rng: () => number = Math.random
): {
  damage: number;
  nextRemaining: number;
  veinBroken: boolean;
  looseChip: boolean;
  outcome: VeinStrikeOutcome;
} {
  const roll = rng();
  const isCrit = roll < 0.18;
  const looseChip = !isCrit && roll < 0.5;
  const damage = isCrit ? 2 : 1;
  const nextRemaining = Math.max(0, remainingHits - damage);
  const veinBroken = nextRemaining === 0;
  const outcome: VeinStrikeOutcome = veinBroken
    ? 'shatter'
    : isCrit
    ? 'crit'
    : looseChip
    ? 'chip'
    : 'crack';
  return { damage, nextRemaining, veinBroken, looseChip, outcome };
}
