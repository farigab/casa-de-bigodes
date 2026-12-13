import { cats, catGenes, type CatGenes, type CatId, type FurnitureId } from './catalog.ts';
import { areaIds, areas, dimensions, slots, type Obstacle, type Point } from './house.ts';
import type { Layout } from './game.ts';
import { passable } from './houseNavigation.ts';

export type CatIntent = { ground: Point; pose: 'idle' | 'play' | 'rest' };

export function chooseAutonomousIntent(id: CatId, from: Point, layout: Layout, obstacles: readonly Obstacle[],
  random: () => number, neighbors: readonly Point[], genes: CatGenes = catGenes[id]): CatIntent {
  const candidates: Array<CatIntent & { weight: number }> = [];
  const add = (ground: Point, weight: number, pose: CatIntent['pose'] = 'idle') => {
    const gap = Math.hypot(ground.x - from.x, ground.z - from.z);
    if (gap < 1.15 || !passable(ground, obstacles)) return;
    candidates.push({ ground, pose, weight: Math.max(.1, weight) });
  };

  // A shared set of room waypoints gives every cat a connected home to explore.
  for (const areaId of areaIds) {
    const area = areas[areaId];
    for (const [dx, dz] of [[-1.35, -.95], [1.2, -.8], [-1.05, 1.05], [1.25, 1.1], [0, .15]]) {
      const roomDistance = Math.hypot(area.x - from.x, area.z - from.z);
      add({ x: area.x + dx, z: area.z + dz }, .65 + genes.curiosity * .65 + (roomDistance < 4 ? .35 : 0));
    }
  }

  // Furniture attracts cats according to inherited curiosity and preferences.
  for (const slot of slots) {
    const item = layout[slot.id];
    if (!item) continue;
    const [width, depth] = dimensions[item];
    const interest = (cats[id].favorites as readonly FurnitureId[]).includes(item) ? 1.35 : .35;
    const weight = .45 + genes.curiosity * interest + (item === 'toy' ? genes.playfulness * 1.6 : 0);
    const pose: CatIntent['pose'] = item === 'toy' && genes.playfulness > .58 ? 'play'
      : (item === 'pillow' || item === 'bed' || item === 'rug') && genes.energy < .48 ? 'rest' : 'idle';
    const offsetX = width / 2 + .48;
    const offsetZ = depth / 2 + .48;
    for (const [dx, dz] of [[offsetX, 0], [-offsetX, 0], [0, offsetZ], [0, -offsetZ]]) {
      add({ x: slot.x + dx, z: slot.z + dz }, weight, pose);
    }
  }

  // Social cats sometimes follow a housemate and settle nearby.
  for (const neighbor of neighbors) {
    for (const [dx, dz] of [[.68, 0], [-.68, 0], [0, .68], [0, -.68]]) {
      add({ x: neighbor.x + dx, z: neighbor.z + dz }, .2 + genes.sociability * 2.2);
    }
  }

  if (candidates.length === 0) return { ground: { x: from.x, z: from.z }, pose: 'idle' };
  const total = candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
  let roll = random() * total;
  for (const candidate of candidates) {
    roll -= candidate.weight;
    if (roll <= 0) return { ground: candidate.ground, pose: candidate.pose };
  }
  const last = candidates.at(-1)!;
  return { ground: last.ground, pose: last.pose };
}
