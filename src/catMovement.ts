import { catGenes, type CatGenes } from './catalog.ts';
import type { CatId } from './catalog.ts';
import { walkableSegment } from './houseNavigation.ts';
import type { Obstacle, Point } from './house.ts';

export type MotionProfile = { speed: number; acceleration: number; braking: number; turnSpeed: number; personalSpace: number };
export type Velocity = { x: number; z: number };

export function motionProfile(genes: CatGenes): MotionProfile {
  return {
    speed: 1.16 + genes.agility * .76 + genes.energy * .25,
    acceleration: 3.2 + genes.energy * 2.4,
    braking: 3.0 + (1 - genes.energy) * 1.2,
    turnSpeed: 3.5 + genes.agility * 2.8,
    personalSpace: 1.02 - genes.sociability * .22,
  };
}

export function profileForCat(id: CatId, inheritedGenes?: CatGenes): MotionProfile {
  return motionProfile(inheritedGenes ?? catGenes[id]);
}

export function steerAlongPath(position: Point, velocity: Velocity, path: Point[], dt: number,
  profile: MotionProfile, obstacles: readonly Obstacle[], neighbors: readonly Point[]) {
  while (path.length && Math.hypot(path[0].x - position.x, path[0].z - position.z) < .10
    && (!path[1] || walkableSegment(position, path[1], obstacles))) path.shift();
  const waypoint = path[0];
  let desiredX = 0;
  let desiredZ = 0;
  let speed = 0;

  if (waypoint) {
    const dx = waypoint.x - position.x;
    const dz = waypoint.z - position.z;
    const distance = Math.max(.001, Math.hypot(dx, dz));
    let directionX = dx / distance;
    let directionZ = dz / distance;
    let awayX = 0;
    let awayZ = 0;
    for (const neighbor of neighbors) {
      const nx = position.x - neighbor.x;
      const nz = position.z - neighbor.z;
      const gap = Math.hypot(nx, nz);
      if (gap <= .001 || gap >= profile.personalSpace) continue;
      const strength = (profile.personalSpace - gap) / profile.personalSpace;
      awayX += nx / gap * strength;
      awayZ += nz / gap * strength;
    }
    directionX += awayX * 1.7;
    directionZ += awayZ * 1.7;
    const length = Math.hypot(directionX, directionZ) || 1;
    directionX /= length;
    directionZ /= length;
    speed = Math.min(profile.speed, Math.sqrt(Math.max(0, 2 * profile.braking * distance)));
    desiredX = directionX * speed;
    desiredZ = directionZ * speed;
  }

  const response = 1 - Math.exp(-(speed < Math.hypot(velocity.x, velocity.z) ? profile.braking : profile.acceleration) * dt);
  velocity.x += (desiredX - velocity.x) * response;
  velocity.z += (desiredZ - velocity.z) * response;
  const next = { x: position.x + velocity.x * dt, z: position.z + velocity.z * dt };
  if (Math.hypot(velocity.x, velocity.z) < .035) { velocity.x = 0; velocity.z = 0; }
  if (!walkableSegment(position, next, obstacles)) {
    velocity.x *= Math.exp(-10 * dt);
    velocity.z *= Math.exp(-10 * dt);
    return { moving: false, blocked: true, heading: Math.atan2(desiredX || velocity.x, desiredZ || velocity.z) };
  }
  position.x = next.x;
  position.z = next.z;
  return {
    moving: Math.hypot(velocity.x, velocity.z) > .08,
    blocked: false,
    heading: Math.atan2(velocity.x, velocity.z),
  };
}
