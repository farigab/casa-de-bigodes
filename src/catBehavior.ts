import { cats, catGenes, type CatGenes, type CatId, type FurnitureId } from './catalog.ts';
import { areaIds, homePlan, type FloorPlan, type Obstacle, type Point } from './house.ts';
import type { Layout } from './game.ts';
import { passable } from './houseNavigation.ts';
import { furnitureUse, furnitureVisits, type FurnitureVisit } from './furnitureUse.ts';

export type CatIntent = { ground: Point; visit?: FurnitureVisit };

export function chooseAutonomousIntent(id: CatId, from: Point, layout: Layout, obstacles: readonly Obstacle[],
  random: () => number, neighbors: readonly Point[], genes: CatGenes = catGenes[id],
  busy: ReadonlySet<FurnitureId> = new Set(), plan: FloorPlan = homePlan): CatIntent {
  const { areas, slots } = plan;
  const candidates: Array<CatIntent & { weight: number }> = [];
  const add = (ground: Point, weight: number, visit?: FurnitureVisit) => {
    const gap = Math.hypot(ground.x - from.x, ground.z - from.z);
    if (gap < 1.15 || !passable(ground, obstacles)) return;
    candidates.push({ ground, visit, weight: Math.max(.1, weight) });
  };

  // A shared set of room waypoints gives every cat a connected home to explore.
  for (const areaId of areaIds) {
    const area = areas[areaId];
    for (const [dx, dz] of [[-1.35, -.95], [1.2, -.8], [-1.05, 1.05], [1.25, 1.1], [0, .15]]) {
      const roomDistance = Math.hypot(area.x - from.x, area.z - from.z);
      add({ x: area.x + dx * plan.halfWidth / 8, z: area.z + dz * plan.halfDepth / 7 }, .65 + genes.curiosity * .65 + (roomDistance < 4 ? .35 : 0));
    }
  }

  // Furniture attracts cats according to inherited curiosity and preferences.
  for (const slot of slots) {
    const item = layout[slot.id];
    if (!item || busy.has(item)) continue;
    const interest = (cats[id].favorites as readonly FurnitureId[]).includes(item) ? 1.35 : .35;
    const { kind } = furnitureUse(item);
    const affinity = kind === 'play' ? genes.playfulness : kind === 'rest' ? 1 - genes.energy
      : kind === 'climb' ? genes.agility : genes.curiosity;
    const visits = furnitureVisits(item, slot, obstacles);
    for (const visit of visits) {
      const destination = visit.landing ?? visit.focus;
      if (Math.hypot(destination.x - from.x, destination.z - from.z) < .7) continue;
      add(visit.ground, (1.7 + genes.curiosity * interest + affinity * 2) / visits.length, visit);
    }
  }

  // Social cats sometimes follow a housemate and settle nearby.
  for (const neighbor of neighbors) {
    for (const [dx, dz] of [[.68, 0], [-.68, 0], [0, .68], [0, -.68]]) {
      add({ x: neighbor.x + dx, z: neighbor.z + dz }, .2 + genes.sociability * 2.2);
    }
  }

  if (candidates.length === 0) return { ground: { x: from.x, z: from.z } };
  const total = candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
  let roll = random() * total;
  for (const candidate of candidates) {
    roll -= candidate.weight;
    if (roll <= 0) return { ground: candidate.ground, visit: candidate.visit };
  }
  const last = candidates.at(-1)!;
  return { ground: last.ground, visit: last.visit };
}
