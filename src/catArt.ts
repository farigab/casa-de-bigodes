import type { CatId } from './catalog.ts';
import catAtlas from './assets/cats-painted.png';
import walkingAtlas from './assets/cats-walking-frames.png';
import actionAtlas from './assets/cats-actions.png';
import restingAtlas from './assets/cats-resting.png';

export const catSpriteAtlas = catAtlas;
export const catWalkingAtlas = walkingAtlas;
export const catSpriteCell: Record<CatId, [number, number]> = {
  canela: [0, 0], nina: [1, 0], bento: [2, 0],
  eclipse: [0, 1], nuvem: [1, 1], pingo: [2, 1],
};
export const catWalkingRow: Record<CatId, number> = {
  canela: 0, nina: 1, bento: 2, eclipse: 3, nuvem: 4, pingo: 5,
};
export const catActionAtlas = actionAtlas;
export const catActionRow = catWalkingRow;
export const catActionColumn = { paw: 0, sniff: 1, eat: 2 } as const;
export const catRestAtlas = restingAtlas;
export const catRestRow = catWalkingRow;
export const catRestColumn = { curl: 0, lie: 1 } as const;
