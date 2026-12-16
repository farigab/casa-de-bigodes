import { catIds, type CatId } from './catalog.ts';
import catAtlas from './assets/cats-watercolor-clean.png';
import walkAtlas from './assets/cats-walk-cycle.png';
import actionAtlas from './assets/cats-action-poses.png';
import eatingAtlas from './assets/cats-eating-poses.png';
import type { CSSProperties } from 'react';

export const catSpriteAtlas = catAtlas;
export const catSpriteCell: Record<CatId, [number, number]> = {
  canela: [0, 0], nina: [1, 0], bento: [2, 0], eclipse: [3, 0],
  nuvem: [0, 1], pingo: [1, 1], moka: [2, 1], salem: [3, 1],
};
export type CatPose = 'sit' | 'walk' | 'paw' | 'sniff' | 'eat' | 'curl' | 'lie';

function position(index: number, count: number) {
  return count < 2 ? '0%' : `${index / (count - 1) * 100}%`;
}

export function catPoseStyle(id: CatId, pose: CatPose, frame = 0): CSSProperties {
  const [column, row] = catSpriteCell[id];
  let atlas = catSpriteAtlas;
  let columns = 4;
  let rows = 2;
  let spriteColumn = column;
  let spriteRow = row;

  if (pose === 'walk') {
    atlas = walkAtlas;
    columns = 8;
    rows = 4;
    spriteColumn = catIds.indexOf(id);
    spriteRow = ((Math.floor(frame) % rows) + rows) % rows;
  } else if (pose === 'eat') {
    atlas = eatingAtlas;
  } else if (pose !== 'sit') {
    atlas = actionAtlas;
    columns = 8;
    rows = 5;
    spriteColumn = catIds.indexOf(id);
    spriteRow = pose === 'paw' ? 0 : pose === 'sniff' ? 1 : pose === 'curl' ? 3 : 4;
  }

  return {
    backgroundImage: `url("${atlas}")`,
    backgroundSize: `${columns * 100}% ${rows * 100}%`,
    backgroundPosition: `${position(spriteColumn, columns)} ${position(spriteRow, rows)}`,
  };
}
