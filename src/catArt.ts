import { catIds, type CatId } from './catalog.ts';
import catAtlas from './assets/retratos.webp';
import walkAtlas from './assets/cats-walk-cycle.png';
import actionAtlas from './assets/cats-action-poses.png';
import eatingAtlas from './assets/cats-eating-poses.png';
import type { CSSProperties } from 'react';

const catSpriteCell: Record<CatId, [number, number]> = {
  canela: [0, 0], nina: [1, 0], bento: [2, 0], eclipse: [3, 0],
  nuvem: [0, 1], pingo: [1, 1], moka: [2, 1], salem: [3, 1],
};
export type CatPose = 'sit' | 'walk' | 'paw' | 'sniff' | 'eat' | 'curl' | 'lie';

// Pixel boundaries between the silhouettes. The action rows aren't equal.
// Row three contains another sleeping pose, not part of the current cycle.
const actionRows = {
  paw: [0, 239], sniff: [239, 479], curl: [664, 820], lie: [820, 992],
} as const;
const actionColumns = [0, 201, 394, 598, 792, 997, 1189, 1391, 1585];
const pawColumns = [0, 201, 394, 614, 792, 997, 1189, 1391, 1585];
const walkColumns = [0, 228, 449, 677, 886, 1135, 1333, 1559, 1774];

function percent(n: number) { return `${n * 100}%`; }

export function catPoseStyle(id: CatId, pose: CatPose, frame = 0): CSSProperties {
  const [column, row] = catSpriteCell[id];
  if (pose === 'sit' || pose === 'eat') {
    return {
      backgroundImage: `url("${pose === 'sit' ? catAtlas : eatingAtlas}")`,
      backgroundSize: '400% 200%',
      backgroundPosition: `${percent(column / 3)} ${percent(row)}`,
      clipPath: 'none',
    };
  }

  const walking = pose === 'walk';
  const i = catIds.indexOf(id);
  const columns = walking ? walkColumns : pose === 'paw' ? pawColumns : actionColumns;
  const width = columns[columns.length - 1];
  const height = walking ? 887 : 992;
  const stride = height / 4;
  const step = ((Math.floor(frame) % 4) + 4) % 4;
  const [top, bottom] = walking ? [stride * step, stride * (step + 1)] : actionRows[pose];
  const left = columns[i], right = columns[i + 1];
  // Use the widest stride for every walk frame and align paws to the bottom.
  const size = walking ? 249 : Math.max(right - left, bottom - top);
  const margin = (size - right + left) / 2;
  const inset = size - bottom + top;
  // Neighbouring tails and noses overlap by up to four pixels across strides.
  const trim = walking ? 5 : 1;
  return {
    backgroundImage: `url("${walking ? walkAtlas : actionAtlas}")`,
    backgroundSize: `${percent(width / size)} ${percent(height / size)}`,
    backgroundPosition: `${percent((left - margin) / (width - size))} ${percent((top - inset) / (height - size))}`,
    clipPath: `inset(${percent(inset / size)} ${percent((margin + trim) / size)} 0)`,
  };
}
