import type { CatId } from './catalog.ts';
import catAtlas from './assets/cats-watercolor.png';
import type { CSSProperties } from 'react';

export const catSpriteAtlas = catAtlas;
export const catSpriteCell: Record<CatId, [number, number]> = {
  canela: [0, 0], nina: [1, 0], bento: [2, 0], eclipse: [3, 0],
  nuvem: [0, 1], pingo: [1, 1], moka: [2, 1], salem: [3, 1],
};
export type CatPose = 'sit' | 'walk' | 'paw' | 'sniff' | 'eat' | 'curl' | 'lie';

export function catPoseStyle(id: CatId, _pose: CatPose, _frame = 0): CSSProperties {
  const [column, row] = catSpriteCell[id];
  return {
    backgroundImage: `url("${catSpriteAtlas}")`,
    backgroundSize: '400% 200%',
    backgroundPosition: `${column * (100 / 3)}% ${row * 100}%`,
  };
}
