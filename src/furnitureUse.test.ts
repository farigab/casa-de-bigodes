import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseAutonomousIntent } from './catBehavior.ts';
import { profileForCat, steerAlongPath } from './catMovement.ts';
import { furnitureIds } from './catalog.ts';
import { furnitureUse, furnitureVisits } from './furnitureUse.ts';
import { slotById } from './house.ts';
import { houseObstacles, passable, walkableSegment, walkingRoute } from './houseNavigation.ts';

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
  assert.equal(walkableSegment({ x: -5.737, z: -.919 }, { x: -6.25, z: -.75 }, obstacles), false);

  const from = { x: -7.5, z: 1.5 };
  const slot = slotById.get('kitchen-3')!;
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
