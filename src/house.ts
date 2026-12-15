import type { FurnitureId } from './catalog.ts';

export const areas = {
  living: { name: 'Sala', x: -4, z: 3.5, color: '#ce9863' },
  kitchen: { name: 'Cozinha', x: -4, z: -3.5, color: '#d69c7b' },
  bedroom: { name: 'Quarto', x: 4, z: -3.5, color: '#a7a2c7' },
  garden: { name: 'Quintal', x: 4, z: 3.5, color: '#87a969' },
} as const;

export type AreaId = keyof typeof areas;
export const areaIds = Object.keys(areas) as AreaId[];
export type HouseView = AreaId | 'all';
type Feature = 'sun' | 'quiet';

const originalSlots = [
  { id: 'window', name: 'Junto da janela', dx: -2.35, dz: -2.05, feature: 'sun' },
  { id: 'back', name: 'Fundo da sala', dx: 0, dz: -2.05 },
  { id: 'quiet', name: 'Canto tranquilo', dx: 2.35, dz: -2.05, feature: 'quiet' },
  { id: 'left', name: 'Frente à esquerda', dx: -2.35, dz: 2.03 },
  { id: 'middle', name: 'Centro da sala', dx: 0, dz: 2.03 },
  { id: 'right', name: 'Frente à direita', dx: 2.35, dz: 2.03 },
  { id: 'living-left', name: 'Lateral esquerda', dx: -2.35, dz: 0 },
  { id: 'living-right', name: 'Lateral direita', dx: 2.35, dz: 0 },
] as const;

type OtherArea = Exclude<AreaId, 'living'>;
export type SlotId = typeof originalSlots[number]['id'] | `${OtherArea}-${number}`;
export type Slot = { id: SlotId; area: AreaId; name: string; x: number; z: number; feature?: Feature };

function otherSlots(area: OtherArea): Slot[] {
  return originalSlots.map((slot, index) => {
    const feature = index === 0 && area !== 'garden' ? 'sun' : index === 2 && area === 'bedroom' ? 'quiet' : undefined;
    const names = ['Fundo à esquerda', 'Fundo ao centro', 'Fundo à direita', 'Frente à esquerda', 'Frente ao centro', 'Frente à direita', 'Lateral esquerda', 'Lateral direita'];
    return { id: `${area}-${index}`, area, name: feature === 'sun' ? 'Junto da janela' : feature === 'quiet' ? 'Canto tranquilo' : names[index],
      x: areas[area].x + slot.dx, z: areas[area].z + slot.dz, feature };
  });
}

export const slotTemplates: Slot[] = [
  ...originalSlots.map(slot => ({
    id: slot.id, area: 'living' as const, name: slot.name,
    x: areas.living.x + slot.dx, z: areas.living.z + slot.dz, feature: 'feature' in slot ? slot.feature : undefined,
  })),
  ...otherSlots('kitchen'), ...otherSlots('bedroom'), ...otherSlots('garden'),
];

const homeAreas = {
  living: { ...areas.living, x: -7, z: 4.5 },
  kitchen: { ...areas.kitchen, x: -6, z: -4.5 },
  bedroom: { ...areas.bedroom, x: 6, z: -4.5 },
  garden: { ...areas.garden, x: 5, z: 4.5 },
};

// Preserve saved IDs and bonuses when changing the floor plan.
export const slots: Slot[] = slotTemplates.map(slot => {
  if (slot.id === 'garden-7') return { ...slot, x: 10.3, z: 4.95 };
  const old = areas[slot.area];
  const room = homeAreas[slot.area];
  const span = slot.area === 'living' ? 3.4 : slot.area === 'garden' ? 4.5 : 4;
  return { ...slot, x: room.x + Math.sign(slot.x - old.x) * span,
    z: room.z + Math.sign(slot.z - old.z) * 2.55 };
});

export const slotById = new Map(slots.map(slot => [slot.id, slot]));

export type Point = { x: number; z: number };
export type Obstacle = { x: number; z: number; halfWidth: number; halfDepth: number };
export const houseFeatures = {
  flowerbed: { name: 'Canteiro de flores', x: 10.7, z: 3.35, width: 1.45, depth: 1.04, height: .82 },
  pond: { name: 'Lago', x: 7.65, z: 5.1, width: 2.8, depth: 1.8, height: .48 },
} as const;
export type HouseFeatureId = keyof typeof houseFeatures;
export const islandCounter = { x: -6, z: -4.5, halfWidth: 1.55, halfDepth: .65 };
export const verandaPosts = [.35, 8.65].map(z => ({ x: 1.15, z, halfWidth: .08, halfDepth: .08 }));

export const homeWalls: Obstacle[] = [
  { x: -10.6, z: 0, halfWidth: 1.4, halfDepth: .12 },
  { x: -3.3, z: 0, halfWidth: 2.1, halfDepth: .12 },
  { x: 2.3, z: 0, halfWidth: 1.1, halfDepth: .12 },
  { x: 9.8, z: 0, halfWidth: 2.2, halfDepth: .12 },
  { x: 0, z: -7.55, halfWidth: .12, halfDepth: 1.45 },
  { x: 0, z: -1.25, halfWidth: .12, halfDepth: 1.25 },
  { x: -2, z: 1.15, halfWidth: .12, halfDepth: 1.15 },
  { x: -2, z: 7.9, halfWidth: .12, halfDepth: 1.1 },
];

export type FloorPlan = {
  areas: Record<AreaId, Point & { name: string; color: string }>;
  slots: Slot[];
  slotById: Map<SlotId, Slot>;
  halfWidth: number;
  halfDepth: number;
  features: Record<HouseFeatureId, Point & { width: number; depth: number; height: number }>;
  obstacles: Obstacle[];
  roomAt: (point: Point) => AreaId;
};

export const homePlan: FloorPlan = {
  areas: homeAreas, slots, slotById, halfWidth: 12, halfDepth: 9, features: houseFeatures,
  obstacles: [...homeWalls, islandCounter, ...verandaPosts, { x: 0, z: -8.55, halfWidth: 12, halfDepth: .45 }],
  roomAt: ({ x, z }) => z < 0 ? (x < 0 ? 'kitchen' : 'bedroom') : (x < -2 ? 'living' : 'garden'),
};

// Overall model footprint on the floor and height of any usable resting surface.
export const dimensions = {
  scratcher: [1.22, 1.2, 1.47], pillow: [1.35, 1.05, .25], bed: [1.36, 1.23, .12], toy: [.73, .66, 0],
  bowl: [.76, .74, 0], steps: [1.42, 1.05, .73], tunnel: [1.62, .94, 0], rug: [1.65, 1.18, .04],
  puzzle: [.86, .78, 0], grass: [1.14, .63, 0], bench: [1.64, .74, .66], water: [.84, .74, 0],
  crate: [1.16, .89, .56], lantern: [.57, .6, 0], planter: [1.38, .8, 0], stool: [.86, .84, .68],
  cardboard: [1.37, 1.12, .12], yarn: [.78, .68, 0], hammock: [1.57, 1.08, .44], mat: [1.36, .94, 0],
  track: [1.36, 1.36, 0], feeder: [1.24, .70, 0], tower: [1.50, 1.15, 1.52], bell: [.92, .76, 0],
} as const satisfies Record<FurnitureId, readonly [number, number, number]>;
