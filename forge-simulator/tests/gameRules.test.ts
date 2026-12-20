import assert from 'node:assert/strict';
import test from 'node:test';
import {
  coerceVnValue,
  computeMaxStamina,
  createAlloyKey,
  evalAllVnConditions,
  evalVnCondition,
  getNextTimeSlot,
  type VnConditionState,
} from '../src/utils/gameRules.ts';

test('computeMaxStamina scales by +10 every 5 levels and caps at 200', () => {
  assert.equal(computeMaxStamina(0), 100);
  assert.equal(computeMaxStamina(1), 100);
  assert.equal(computeMaxStamina(4), 100);
  assert.equal(computeMaxStamina(5), 110);
  assert.equal(computeMaxStamina(10), 120);
  assert.equal(computeMaxStamina(50), 200);
  assert.equal(computeMaxStamina(100), 200);
});

test('getNextTimeSlot advances morning -> afternoon -> evening -> night and clamps at night', () => {
  assert.equal(getNextTimeSlot('morning'), 'afternoon');
  assert.equal(getNextTimeSlot('afternoon'), 'evening');
  assert.equal(getNextTimeSlot('evening'), 'night');
  assert.equal(getNextTimeSlot('night'), 'night');
});

test('coerceVnValue preserves "none" as string while mapping "null" to null', () => {
  assert.equal(coerceVnValue('none'), 'none');
  assert.equal(coerceVnValue('null'), null);
  assert.equal(coerceVnValue('true'), true);
  assert.equal(coerceVnValue('false'), false);
  assert.equal(coerceVnValue('25'), 25);
});

test('evalVnCondition handles !=none accurately and rejects unsupported prefixes', () => {
  const baseState: VnConditionState = {
    activeRouteId: 'route_kintsugi_hearth',
    flags: {
      kaelen_deal: 'none',
      suspicion_heat: 25,
      kintsugi_embraced: true,
    },
    relationships: {
      'char_borin-anvil-heart-kael': 35,
    },
    visitedScenes: ['scn_01_00_fracture_toll'],
  };

  // Regression test for Bug #3: default "none" must NOT pass !=none
  assert.equal(evalVnCondition('flag:kaelen_deal!=none', baseState), false);
  assert.equal(evalVnCondition('flag:kaelen_deal==none', baseState), true);
  assert.equal(
    evalVnCondition('flag:kaelen_deal!=none', {
      ...baseState,
      flags: { ...baseState.flags, kaelen_deal: 'smuggled' },
    }),
    true
  );

  // Numeric, relationship, route, visited checks
  assert.equal(evalVnCondition('flag:suspicion_heat>=25', baseState), true);
  assert.equal(evalVnCondition('flag:suspicion_heat>25', baseState), false);
  assert.equal(evalVnCondition('rel:char_borin-anvil-heart-kael>=35', baseState), true);
  assert.equal(evalVnCondition('rel:char_borin-anvil-heart-kael>=36', baseState), false);
  assert.equal(evalVnCondition('route:route_kintsugi_hearth', baseState), true);
  assert.equal(evalVnCondition('visited:scn_01_00_fracture_toll', baseState), true);

  // Regression test for Bug #3: unsupported prefixes must fail closed (false)
  assert.equal(evalVnCondition('quest:qst_act1_first_sketch==completed', baseState), false);
  assert.equal(evalVnCondition('achievement:ach_act1_thinking_smith', baseState), false);
  assert.equal(evalVnCondition('invalid_expr', baseState), false);

  assert.equal(
    evalAllVnConditions(['flag:kintsugi_embraced==true', 'rel:char_borin-anvil-heart-kael>=35'], baseState),
    true
  );
  assert.equal(
    evalAllVnConditions(['flag:kintsugi_embraced==true', 'flag:kaelen_deal!=none'], baseState),
    false
  );
});

test('createAlloyKey produces deterministic order-independent keys', () => {
  assert.equal(createAlloyKey('iron', 'copper'), 'copper+iron');
  assert.equal(createAlloyKey('copper', 'iron'), 'copper+iron');
});

import {
  getStrikeStaminaCost,
  resolveVeinStrike,
  rollVeinMaxHits,
} from '../src/utils/gameRules.ts';

test('mining vein rules enforce realistic hits per tier, per-strike cost, and random outcomes', () => {
  assert.equal(getStrikeStaminaCost(12), 3);
  assert.equal(getStrikeStaminaCost(22), 6);
  assert.equal(getStrikeStaminaCost(4), 2);

  assert.equal(rollVeinMaxHits(1, () => 0.1), 3);
  assert.equal(rollVeinMaxHits(1, () => 0.9), 4);
  assert.equal(rollVeinMaxHits(3, () => 0.9), 5);
  assert.equal(rollVeinMaxHits(5, () => 0.9), 6);

  // Crit deals 2 damage
  const crit = resolveVeinStrike(4, () => 0.05);
  assert.equal(crit.damage, 2);
  assert.equal(crit.nextRemaining, 2);
  assert.equal(crit.veinBroken, false);
  assert.equal(crit.outcome, 'crit');

  // Loose chip deals 1 damage and drops small ore mid-vein
  const chip = resolveVeinStrike(4, () => 0.3);
  assert.equal(chip.damage, 1);
  assert.equal(chip.looseChip, true);
  assert.equal(chip.outcome, 'chip');

  // Plain rock crack deals 1 damage with no ore yet
  const crack = resolveVeinStrike(4, () => 0.8);
  assert.equal(crack.damage, 1);
  assert.equal(crack.looseChip, false);
  assert.equal(crack.outcome, 'crack');

  // Final hit shatters the vein
  const shatter = resolveVeinStrike(1, () => 0.8);
  assert.equal(shatter.nextRemaining, 0);
  assert.equal(shatter.veinBroken, true);
  assert.equal(shatter.outcome, 'shatter');
});
