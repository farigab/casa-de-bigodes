import { areaIds, areas, slotTemplates, type AreaId, type FloorPlan, type Obstacle } from './house.ts';
import type { PropertyId } from './properties.ts';

type Estate = Exclude<PropertyId, 'home'> | 'christmas';
type Rect = [left: number, back: number, right: number, front: number];
type Design = {
  rooms: Record<AreaId, Rect>;
  borders: Rect[];
  bridges: Rect[];
  facades: number[];
};

const designs: Record<Estate, Design> = {
  tree: {
    rooms: { kitchen: [-15,-10,-3,0], bedroom: [-3,-10,15,0], living: [-15,0,4,10], garden: [4,0,15,10] },
    borders: [[-15,-1,-11,1],[-7,-1,-2,1],[2,-1,8,1],[12,-1,15,1],[-3.2,-10,-2.8,-7],[3.8,6,4.2,10]],
    bridges: [[-11,-1,-7,1],[-2,-1,2,1],[8,-1,12,1]], facades: [-9,6],
  },
  island: {
    rooms: { garden: [-15,-10,-5,10], kitchen: [-5,-10,5,0], bedroom: [5,-10,15,0], living: [-5,0,15,10] },
    borders: [[-6,-10,-4,-7],[-6,-3,-4,3],[-6,7,-4,10],[5,-.25,11,.25]],
    bridges: [[-6,-7,-4,-3],[-6,3,-4,7]], facades: [0,10],
  },
  moon: {
    rooms: { kitchen: [-15,-10,-5,0], living: [-15,0,-5,10], garden: [-5,-10,5,10], bedroom: [5,-10,15,10] },
    borders: [[-5.8,-10,-4.2,-7],[-5.8,-3,-4.2,3],[-5.8,7,-4.2,10],[4.2,-10,5.8,-2],[4.2,2,5.8,10]],
    bridges: [[-5.8,-7,-4.2,-3],[-5.8,3,-4.2,7],[4.2,-2,5.8,2]], facades: [-10,10],
  },
  village: {
    rooms: { kitchen: [-15,-10,-5,0], living: [-5,-10,5,0], bedroom: [5,-10,15,0], garden: [-15,0,15,10] },
    borders: [[-15,-.4,-12,.4],[-8,-.4,-2,.4],[2,-.4,8,.4],[12,-.4,15,.4],[-5.3,-10,-4.7,-6],[4.7,-10,5.3,-6]],
    bridges: [], facades: [-10,0,10],
  },
  glass: {
    rooms: { garden: [-15,-10,15,0], bedroom: [-15,0,-5,10], living: [-5,0,5,10], kitchen: [5,0,15,10] },
    borders: [[-12,-.55,-7,.55],[7,-.55,12,.55],[-5.5,0,-4.5,3],[-5.5,7,-4.5,10],[4.5,0,5.5,3],[4.5,7,5.5,10]],
    bridges: [], facades: [],
  },
  christmas: {
    rooms: { kitchen: [-15,-10,-5,0], living: [-5,-10,5,0], bedroom: [5,-10,15,0], garden: [-15,0,15,10] },
    borders: [
      [-15,-.9,-12,.9], [-8,-.9,-5,.9], [-1.5,-.9,1.5,.9], [5,-.9,8,.9], [12,-.9,15,.9],
      [-5.25,-10,-4.75,-6.6], [4.75,-10,5.25,-6.6], [-1.55,3.6,1.55,6.4],
    ],
    bridges: [[-12,-.9,-8,.9], [-5,-.9,-1.5,.9], [1.5,-.9,5,.9], [8,-.9,12,.9]],
    facades: [-10,0,10],
  },
  snow: {
    rooms: { living: [-15,-10,-4,10], bedroom: [-4,-10,6,0], kitchen: [-4,0,6,10], garden: [6,-10,15,10] },
    borders: [[-4.3,-10,-3.7,-3],[-4.3,3,-3.7,10],[-4,-.3,-1,.3],[3,-.3,6,.3],[5.4,-6,6.6,6]],
    bridges: [], facades: [-9.5,1],
  },
};

export function bounds([left, back, right, front]: Rect): Obstacle {
  return { x: (left + right) / 2, z: (back + front) / 2, halfWidth: (right - left) / 2, halfDepth: (front - back) / 2 };
}

function buildPlan(id: Estate) {
  const design = designs[id];
  const rooms = Object.fromEntries(areaIds.map(id => [id, { ...areas[id], ...bounds(design.rooms[id]) }])) as
    Record<AreaId, Obstacle & { name: string; color: string }>;
  const sites = slotTemplates.map(slot => {
    const room = rooms[slot.area], template = areas[slot.area];
    if (id === 'christmas' && slot.area === 'garden') {
      // Reserve the centre of the square for the spruce and its presents.
      const x = [-12, -3.4, 12, -10, 3.4, 10, -13, 13][Number(slot.id.split('-')[1])];
      return { ...slot, x, z: room.z + Math.sign(slot.z - template.z) * 2.6 };
    }
    // Leave room for the pond on the shorter garden deck.
    const edge = slot.id === 'garden-7' && id === 'tree' ? 1.65 : 2.25;
    return { ...slot, x: room.x + Math.sign(slot.x - template.x) * (room.halfWidth - edge),
      z: room.z + Math.sign(slot.z - template.z) * (room.halfDepth - 2.25) };
  });
  const garden = rooms.garden;
  const site = (side: number) => id === 'tree'
    ? { x: garden.x + side * 1.55, z: garden.z + side * .65 }
    : garden.halfWidth > garden.halfDepth
    ? { x: garden.x + side * garden.halfWidth * .4, z: garden.z }
    : { x: garden.x, z: garden.z + side * garden.halfDepth * .37 };
  return {
    ...design, areas: rooms, halfWidth: 15, halfDepth: 10, slots: sites,
    slotById: new Map(sites.map(slot => [slot.id, slot])),
    obstacles: design.borders.map(bounds),
    features: {
      flowerbed: { ...site(-1), width: 1.5, depth: 1.05, height: .85 },
      pond: { ...site(1), width: 2.5, depth: 1.8, height: 1 },
    },
    roomAt: ({ x, z }) => areaIds.find(id => {
      const room = rooms[id];
      return Math.abs(x - room.x) <= room.halfWidth && Math.abs(z - room.z) <= room.halfDepth;
    }) ?? 'garden',
  } satisfies FloorPlan & Design;
}

const plans = new Map<Estate, ReturnType<typeof buildPlan>>();
export function estatePlan(id: Estate) {
  const plan = plans.get(id) ?? buildPlan(id);
  plans.set(id, plan);
  return plan;
}
