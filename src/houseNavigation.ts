import { dimensions, estateFeatures, houseFeatures, houseWalls, slots, type Obstacle, type Point } from './house.ts';
import type { Layout } from './game.ts';

const columns = 32;
const rows = 28;
const step = .5;
const origin = { x: -7.75, z: -6.75 };
export const catBodyRadius = .22;

export function houseObstacles(layout: Layout, estate = false): Obstacle[] {
  const obstacles = [...houseWalls.map(wall => !estate ? wall : wall.halfWidth > wall.halfDepth
    ? { ...wall, halfDepth: 1 } : { ...wall, halfWidth: .42 }), ...Object.values(estate ? estateFeatures : houseFeatures).map(feature => ({
    x: feature.x, z: feature.z, halfWidth: feature.width / 2, halfDepth: feature.depth / 2,
  }))];
  for (const slot of slots) {
    const item = layout[slot.id];
    if (!item || item === 'rug' || item === 'mat') continue;
    const [width, depth] = dimensions[item];
    obstacles.push({ x: slot.x, z: slot.z, halfWidth: width / 2, halfDepth: depth / 2 });
  }
  return obstacles;
}

export function passable(point: Point, obstacles: readonly Obstacle[]): boolean {
  return Math.abs(point.x) <= 7.74 && Math.abs(point.z) <= 6.74 && !obstacles.some(wall =>
    Math.abs(point.x - wall.x) < wall.halfWidth + catBodyRadius &&
    Math.abs(point.z - wall.z) < wall.halfDepth + catBodyRadius);
}

function cellPoint(cell: number): Point {
  return { x: origin.x + (cell % columns) * step, z: origin.z + Math.floor(cell / columns) * step };
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

export function walkableSegment(a: Point, b: Point, obstacles: readonly Obstacle[]): boolean {
  if (Math.max(Math.abs(a.x), Math.abs(b.x)) > 7.74 || Math.max(Math.abs(a.z), Math.abs(b.z)) > 6.74) return false;
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  return !obstacles.some(obstacle => {
    const x = a.x - obstacle.x;
    const z = a.z - obstacle.z;
    const width = obstacle.halfWidth + catBodyRadius;
    const depth = obstacle.halfDepth + catBodyRadius;
    if ((!dx && Math.abs(x) >= width) || (!dz && Math.abs(z) >= depth)) return false;
    const xStart = dx ? (-width - x) / dx : -Infinity;
    const xEnd = dx ? (width - x) / dx : Infinity;
    const zStart = dz ? (-depth - z) / dz : -Infinity;
    const zEnd = dz ? (depth - z) / dz : Infinity;
    // Overlap of the two axis intervals means the path enters the obstacle's padded interior.
    const enter = Math.max(0, Math.min(xStart, xEnd), Math.min(zStart, zEnd));
    const leave = Math.min(1, Math.max(xStart, xEnd), Math.max(zStart, zEnd));
    return enter < leave;
  });
}

export function nearestFloor(point: Point, obstacles: readonly Obstacle[]): Point {
  if (passable(point, obstacles)) return point;
  let nearest = point;
  let cost = Infinity;
  for (let cell = 0; cell < columns * rows; cell++) {
    const candidate = cellPoint(cell);
    const gap = distance(candidate, point);
    if (gap < cost && passable(candidate, obstacles)) {
      nearest = candidate;
      cost = gap;
    }
  }
  return nearest;
}

export function walkingRoute(from: Point, to: Point, obstacles: readonly Obstacle[]): Point[] {
  const target = nearestFloor(to, obstacles);
  if (walkableSegment(from, target, obstacles)) return [target];

  const grid = Array.from({ length: columns * rows }, (_, cell) => cellPoint(cell));
  const floor = grid.map(point => passable(point, obstacles));
  function nearestCell(point: Point) {
    let best = -1;
    let cost = Infinity;
    grid.forEach((position, index) => {
      const gap = distance(position, point);
      if (floor[index] && gap < cost && walkableSegment(point, position, obstacles)) {
        best = index;
        cost = gap;
      }
    });
    return best;
  }
  const start = nearestCell(from);
  const goal = nearestCell(target);
  if (start === -1 || goal === -1) return [];

  const open = new Set([start]);
  const parent = new Int32Array(grid.length).fill(-1);
  const costs = new Float64Array(grid.length).fill(Infinity);
  costs[start] = 0;
  while (open.size > 0) {
    let current = -1;
    let estimated = Infinity;
    for (const candidate of open) {
      const score = costs[candidate] + distance(grid[candidate], grid[goal]);
      if (score < estimated) { estimated = score; current = candidate; }
    }
    if (current === goal) {
      const raw = [target];
      for (let at = goal; at !== -1; at = parent[at]) raw.push(grid[at]);
      raw.reverse();
      const route: Point[] = [];
      let previous = from;
      for (let at = 0; at < raw.length;) {
        let far = raw.length - 1;
        while (far > at && !walkableSegment(previous, raw[far], obstacles)) far--;
        previous = raw[far];
        route.push(previous);
        at = far + 1;
      }
      return route;
    }
    open.delete(current);
    const col = current % columns;
    const row = Math.floor(current / columns);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if ((!dx && !dz) || col + dx < 0 || col + dx >= columns || row + dz < 0 || row + dz >= rows) continue;
      const next = current + dx + dz * columns;
      if (!floor[next] || !walkableSegment(grid[current], grid[next], obstacles)) continue;
      const cost = costs[current] + Math.hypot(dx, dz) * step;
      if (cost >= costs[next]) continue;
      parent[next] = current;
      costs[next] = cost;
      open.add(next);
    }
  }
  return [];
}
