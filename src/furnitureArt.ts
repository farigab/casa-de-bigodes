import furnitureAtlas from './assets/furniture-watercolor.png';
import type { FurnitureId } from './catalog.ts';

export { furnitureAtlas };

export const furnitureCell: Record<FurnitureId, [number, number]> = {
  scratcher: [0, 0], pillow: [1, 0], bed: [2, 0], toy: [3, 0],
  bowl: [0, 1], steps: [1, 1], tunnel: [2, 1], rug: [3, 1],
  puzzle: [0, 2], grass: [1, 2], bench: [2, 2], water: [3, 2],
  crate: [0, 3], lantern: [1, 3], planter: [2, 3], stool: [3, 3],
  cardboard: [0, 4], yarn: [1, 4], hammock: [2, 4], mat: [3, 4],
  track: [0, 5], feeder: [1, 5], tower: [2, 5], bell: [3, 5],
};
