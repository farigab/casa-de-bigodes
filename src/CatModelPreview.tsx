import type { CSSProperties } from 'react';
import type { CatId } from './catalog.ts';
import { catSpriteAtlas, catSpriteCell, catWalkingAtlas, catWalkingRow } from './catArt.ts';

export function CatModelPreview({ id, pose = 'sit' }: { id: CatId; pose?: 'sit' | 'walk' }) {
  const [column, row] = catSpriteCell[id];
  const style = {
    backgroundImage: `url(${pose === 'walk' ? catWalkingAtlas : catSpriteAtlas})`,
    backgroundSize: pose === 'walk' ? '400% 600%' : '300% 200%',
    backgroundPosition: pose === 'walk' ? `0% ${(catWalkingRow[id] / 5) * 100}%` : `${column * 50}% ${row * 100}%`,
  } as CSSProperties;

  return <span className={`cat-model-preview cat-model-preview--illustrated cat-model-preview--${pose}`} role="img"
    aria-label={`Ilustração 2D de ${id}${pose === 'walk' ? ' andando' : ' sentado'}`} style={style} />;
}
