import type { CatId, FurnitureId } from './catalog.ts';
import { dimensions, type HouseFeatureId, type Obstacle, type Point, type Slot } from './house.ts';
import { passable } from './houseNavigation.ts';

type UseKind = 'rest' | 'climb' | 'play' | 'sniff' | 'drink' | 'eat' | 'tunnel';
export type FurnitureRequest = { cat: CatId; item: FurnitureId };
export type FeatureRequest = { feature: HouseFeatureId; nonce: number; cat?: CatId };
export type HouseRequest = FurnitureRequest | FeatureRequest;

const useByItem = {
  scratcher: 'climb', pillow: 'rest', bed: 'rest', toy: 'play', bowl: 'eat', steps: 'climb',
  tunnel: 'tunnel', rug: 'rest', puzzle: 'sniff', grass: 'sniff', bench: 'rest', water: 'drink',
  crate: 'climb', lantern: 'sniff', planter: 'sniff', stool: 'rest', cardboard: 'rest', yarn: 'play',
  hammock: 'rest', mat: 'sniff', track: 'play', feeder: 'eat', tower: 'climb', bell: 'play',
} as const satisfies Record<FurnitureId, UseKind>;

const usableSurfaces: Partial<Record<FurnitureId, number>> = {
  scratcher: 1.5, pillow: .25, bed: .12, steps: .73, rug: .04, bench: .66, stool: .68,
  cardboard: .12, hammock: .44, crate: .56, tower: 1.61,
};

const restingPoseByItem: Partial<Record<FurnitureId, 'curl' | 'lie' | 'sit'>> = {
  bed: 'curl', cardboard: 'curl', pillow: 'lie', rug: 'lie', hammock: 'lie', bench: 'sit', stool: 'sit',
};

export function restingPose(item: FurnitureId): 'curl' | 'lie' | 'sit' {
  return restingPoseByItem[item] ?? 'sit';
}

const labels: Record<UseKind, { action: string; activity: string; duration: number }> = {
  rest: { action: 'Convidar para descansar', activity: 'Descansando', duration: 7 },
  climb: { action: 'Convidar para subir', activity: 'No alto', duration: 4 },
  play: { action: 'Convidar para brincar', activity: 'Brincando', duration: 5 },
  sniff: { action: 'Convidar para farejar', activity: 'Farejando', duration: 4 },
  drink: { action: 'Convidar para beber', activity: 'Bebendo água', duration: 4 },
  eat: { action: 'Convidar para comer', activity: 'Comendo petiscos', duration: 4 },
  tunnel: { action: 'Convidar para atravessar', activity: 'Atravessando o túnel', duration: 2 },
};

export function furnitureUse(item: FurnitureId) {
  const kind = useByItem[item];
  return { kind, ...labels[kind] };
}

export type FurnitureVisit = {
  item: FurnitureId;
  ground: Point;
  focus: Point;
  landing?: Point & { y: number };
  exit?: Point;
};

export function furnitureVisits(item: FurnitureId, slot: Slot, obstacles: readonly Obstacle[]): FurnitureVisit[] {
  const interactionGap = .42;
  const [width, depth] = dimensions[item];
  const focus = { x: slot.x, z: slot.z };
  const sides = [
    { x: slot.x, z: slot.z + depth / 2 + interactionGap },
    { x: slot.x, z: slot.z - depth / 2 - interactionGap },
    { x: slot.x + width / 2 + interactionGap, z: slot.z },
    { x: slot.x - width / 2 - interactionGap, z: slot.z },
  ];
  const surfaceY = usableSurfaces[item];
  const landing = surfaceY === undefined ? undefined
    : { x: slot.x + (item === 'steps' ? .42 : 0), z: slot.z + (item === 'bench' ? .12 : 0), y: surfaceY };
  const candidates = item === 'tunnel' && sides.slice(2).every(side => passable(side, obstacles))
    ? [{ ground: sides[2], exit: sides[3] }, { ground: sides[3], exit: sides[2] }]
    : (item === 'bed' || item === 'cardboard'
      ? [sides[0], ...sides.slice(2)]
      : sides).map(ground => ({ ground }));
  return candidates.filter(({ ground }) => passable(ground, obstacles))
    .map(candidate => ({ item, focus, landing, ...candidate }));
}
