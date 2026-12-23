import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseAutonomousIntent } from './catBehavior.ts';
import { profileForCat, steerAlongPath } from './catMovement.ts';
import { furnitureIds } from './catalog.ts';
import { furnitureUse, furnitureVisits } from './furnitureUse.ts';
import { estatePlan } from './estatePlans.ts';
import { applyAction, newGame, restoreGame } from './game.ts';
import { propertyIds, properties } from './properties.ts';
import { dimensions, homePlan, houseFeatures, slotById } from './house.ts';
import { featureApproachGap, houseObstacles, passable, walkableSegment, walkingRoute } from './houseNavigation.ts';

const center = slotById.get('middle')!;

test('every catalog item has a reachable approach on an open floor', () => {
  for (const item of furnitureIds) {
    const obstacles = houseObstacles({ middle: item });
    const visits = furnitureVisits(item, center, obstacles);
    assert.ok(visits.length > 0, item);
    for (const visit of visits) {
      assert.ok(passable(visit.ground, obstacles), item);
      if (visit.exit) assert.ok(passable(visit.exit, obstacles), item);
      if (['rest', 'climb'].includes(furnitureUse(item).kind)) assert.ok(visit.landing, item);
    }
  }
});

test('a blocked tunnel exit still allows investigation from outside', () => {
  const obstacles = houseObstacles({ middle: 'tunnel' });
  const openVisits = furnitureVisits('tunnel', center, obstacles);
  assert.ok(openVisits.length > 0);
  assert.ok(openVisits.every(visit => visit.exit));
  obstacles.push({ x: center.x + 1.06, z: center.z, halfWidth: .25, halfDepth: .25 });
  const blockedVisits = furnitureVisits('tunnel', center, obstacles);
  assert.ok(blockedVisits.length > 0);
  assert.ok(blockedVisits.every(visit => !visit.exit && passable(visit.ground, obstacles)));
});

test('cats can target a new toy and avoid it while another cat is using it', () => {
  const layout = { middle: 'yarn' } as const;
  const obstacles = houseObstacles(layout);
  const from = { x: -7, z: 4 };
  const choose = (busy: ReadonlySet<'yarn'>) => chooseAutonomousIntent('canela', from, layout, obstacles, () => .999, [], undefined, busy);
  const visit = choose(new Set()).visit;
  assert.equal(visit?.item, 'yarn');
  assert.equal(choose(new Set(['yarn'])).visit, undefined);
});

test('a route to the yarn goes around a furniture corner', () => {
  const obstacles = houseObstacles({ 'kitchen-1': 'scratcher', 'kitchen-3': 'yarn' });
  const slot = slotById.get('kitchen-3')!;
  assert.equal(walkableSegment({ x: slot.x + .613, z: slot.z + .531 },
    { x: slot.x + .1, z: slot.z + .7 }, obstacles), false);

  const from = { x: -7.5, z: 1.5 };
  const target = furnitureVisits('yarn', slot, obstacles)[0].ground;
  const velocity = { x: 0, z: 0 };
  const motion = profileForCat('canela');
  let path = walkingRoute(from, target, obstacles);
  for (let frame = 0; frame < 1_440 && path.length; frame++) {
    if (steerAlongPath(from, velocity, path, 1 / 60, motion, obstacles, []).blocked) {
      path = walkingRoute(from, target, obstacles);
    }
  }
  assert.ok(Math.hypot(from.x - target.x, from.z - target.z) < .32);
});

test('each property keeps its bounds and all home slots have a route from the living room', () => {
  const floor = houseObstacles({});
  const start = homePlan.areas.living;
  assert.ok(passable({ x: 11, z: 7 }, floor));
  assert.ok(!passable({ x: 13, z: 7 }, floor));
  for (const slot of homePlan.slots) {
    assert.equal(homePlan.roomAt(slot), slot.area);
    assert.ok(passable(slot, floor), slot.id);
    const obstacles = houseObstacles({ [slot.id]: 'tower' as const });
    assert.ok(furnitureVisits('tower', slot, obstacles).some(visit =>
      walkingRoute(start, visit.ground, obstacles).length > 0), slot.id);
  }
  for (const feature of Object.values(houseFeatures)) {
    const target = { x: feature.x, z: feature.z + feature.depth / 2 + featureApproachGap };
    assert.ok(passable(target, floor));
    assert.ok(walkingRoute(start, target, floor).length);
  }
});

for (const id of [...propertyIds, 'christmas'] as const) {
  if (id === 'home') continue;
  test(id + ' connects every furniture site and both attractions', () => {
    const plan = estatePlan(id);
    const start = plan.areas.living;
    const obstacles = houseObstacles({}, plan);
    assert.ok(passable(start, obstacles));
    assert.equal(plan.slotById.size, 32);
    for (const slot of plan.slots) {
      assert.equal(plan.roomAt(slot), slot.area);
      assert.ok(passable(slot, obstacles), slot.id);
      const floor = houseObstacles({ [slot.id]: 'tower' as const }, plan);
      assert.ok(furnitureVisits('tower', slot, floor).some(visit =>
        walkingRoute(start, visit.ground, floor).length > 0), slot.id);
    }
    for (const feature of Object.values(plan.features)) {
      const target = { x: feature.x, z: feature.z + feature.depth / 2 + featureApproachGap };
      assert.ok(passable(target, obstacles));
      assert.ok(walkingRoute(start, target, obstacles).length);
    }
  });
}

test('furniture footprints clear walls and attractions on every map', () => {
  for (const id of propertyIds) {
    const plan = id === 'home' ? homePlan : estatePlan(id);
    const fixed = houseObstacles({}, plan);
    for (const slot of plan.slots) {
      assert.ok(plan.slots.every(other => other === slot || Math.hypot(slot.x - other.x, slot.z - other.z) >= 2),
        [id, slot.id, 'spacing'].join(' '));
    }
    for (const slot of plan.slots) for (const item of furnitureIds) {
      const [width, depth] = dimensions[item];
      assert.ok(fixed.every(b => Math.abs(slot.x - b.x) >= b.halfWidth + width / 2
        || Math.abs(slot.z - b.z) >= b.halfDepth + depth / 2), [id, slot.id, item].join(' '));
    }
  }
});

test('new properties keep their own furniture swaps after moving and reloading', () => {
  for (const id of ['snow', 'glass'] as const) {
    const game = newGame(1);
    game.coins = properties[id].price;
    game.album = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i, 1]));
    const bought = applyAction(game, { type: 'buy-property', id });
    assert.equal(bought.coins, 0);
    const moved = applyAction(bought, { type: 'place', item: 'scratcher', slot: 'left' });
    const home = applyAction(moved, { type: 'move-home', id: 'home' });
    assert.deepEqual(home.layout, game.layout);
    const restored = restoreGame(JSON.parse(JSON.stringify(home)))!;
    assert.deepEqual(applyAction(restored, { type: 'move-home', id }).layout, { left: 'scratcher', back: 'pillow' });
  }
});
