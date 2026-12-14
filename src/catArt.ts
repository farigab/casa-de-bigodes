import type { CatId } from './catalog.ts';
import catAtlas from './assets/cats-painted.png';
import walkingAtlas from './assets/cats-walking-frames.png';
import actionAtlas from './assets/cats-actions.png';
import restingAtlas from './assets/cats-resting.png';
import newCatAtlas from './assets/cats-new-painted.png';
import newWalkingAtlas from './assets/cats-new-walking.png';
import newActionAtlas from './assets/cats-new-actions.png';
import newRestingAtlas from './assets/cats-new-resting.png';
import type { CSSProperties } from 'react';

export const catSpriteAtlas = catAtlas;
export const catWalkingAtlas = walkingAtlas;
export const catSpriteCell: Record<CatId, [number, number]> = {
  canela: [0, 0], nina: [1, 0], bento: [2, 0],
  eclipse: [0, 1], nuvem: [1, 1], pingo: [2, 1],
  moka: [0, 0], salem: [1, 0],
};
export const catWalkingRow: Record<CatId, number> = {
  canela: 0, nina: 1, bento: 2, eclipse: 3, nuvem: 4, pingo: 5,
  moka: 0, salem: 1,
};
export const catActionAtlas = actionAtlas;
export const catActionRow = catWalkingRow;
export const catActionColumn = { paw: 0, sniff: 1, eat: 2 } as const;
export const catRestAtlas = restingAtlas;
export const catRestRow = catWalkingRow;
export const catRestColumn = { curl: 0, lie: 1 } as const;
export type CatPose = 'sit' | 'walk' | 'paw' | 'sniff' | 'eat' | 'curl' | 'lie';

export const newCatIds = ['moka', 'salem'] as const;
export function isNewCat(id: CatId) { return (newCatIds as readonly string[]).includes(id); }

export function catPoseStyle(id: CatId, pose: CatPose, frame = 0): CSSProperties {
  const fresh = isNewCat(id);
  const cell = fresh ? (id === 'moka' ? 0 : 1) : undefined;
  const image = pose === 'walk' ? fresh ? newWalkingAtlas : catWalkingAtlas
    : pose === 'paw' || pose === 'sniff' || pose === 'eat' ? fresh ? newActionAtlas : catActionAtlas
      : pose === 'curl' || pose === 'lie' ? fresh ? newRestingAtlas : catRestAtlas
        : fresh ? newCatAtlas : catSpriteAtlas;
  const size = pose === 'walk' ? fresh ? '400% 200%' : '400% 600%'
    : pose === 'paw' || pose === 'sniff' || pose === 'eat' ? fresh ? '300% 200%' : '300% 600%'
      : pose === 'curl' || pose === 'lie' ? fresh ? '200% 200%' : '200% 600%'
        : fresh ? '200% 100%' : '300% 200%';
  let position: string;
  if (fresh) {
    const seated = pose === 'sit';
    const walking = pose === 'walk';
    const action = pose === 'paw' || pose === 'sniff' || pose === 'eat';
    const column = walking ? frame : seated || pose === 'curl' || pose === 'lie' ? cell!
      : pose === 'paw' ? 0 : pose === 'sniff' ? 1 : 2;
    const row = walking || action ? cell! : pose === 'lie' ? 1 : 0;
    const gridWidth = walking ? 4 : seated || pose === 'curl' || pose === 'lie' ? 2 : 3;
    position = `${column * (100 / (gridWidth - 1))}% ${row * 100}%`;
  } else {
    const row = catWalkingRow[id];
    const action = pose === 'paw' || pose === 'sniff' || pose === 'eat';
    const resting = pose === 'curl' || pose === 'lie';
    const [column, seatedRow] = catSpriteCell[id];
    position = pose === 'walk' ? `${frame * (100 / 3)}% ${(row / 5) * 100}%`
      : action ? `${({ paw: 0, sniff: 1, eat: 2 }[pose]) * 50}% ${(row / 5) * 100}%`
        : resting ? `${(pose === 'lie' ? 1 : 0) * 100}% ${(row / 5) * 100}%`
          : `${column * 50}% ${seatedRow * 100}%`;
  }
  return { backgroundImage: `url("${image}")`, backgroundSize: size, backgroundPosition: position };
}
