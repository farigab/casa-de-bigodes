import type { CSSProperties } from 'react';
import type { CatId, FurnitureId } from './catalog.ts';
import { furnitureAtlas, furnitureCell } from './furnitureArt.ts';
import { catSpriteAtlas, catSpriteCell } from './catArt.ts';

export function hasPoseSheet(id: CatId) {
  return id === 'canela' || id === 'nina';
}

export function artFor(id: CatId | FurnitureId) {
  const paintedFurniture = Object.hasOwn(furnitureCell, id);
  const paintedCat = Object.hasOwn(catSpriteCell, id);
  const [catColumn, catRow] = paintedCat ? catSpriteCell[id as CatId] : [0, 0];
  const [furnitureColumn, furnitureRow] = paintedFurniture ? furnitureCell[id as FurnitureId] : [0, 0];
  const position = paintedFurniture ? `${furnitureColumn * 100 / 3}% ${furnitureRow * 20}%`
    : `${catColumn * (100 / 3)}% ${catRow * 100}%`;
  return {
    paintedFurniture,
    paintedCat,
    style: {
      '--sprite-position': position,
      backgroundImage: `url("${paintedFurniture ? furnitureAtlas : catSpriteAtlas}")`,
      ...(paintedFurniture ? {} : { backgroundSize: '400% 200%' }),
    } as CSSProperties & { '--sprite-position': string },
  };
}

export function Sprite({ id, className = '' }: { id: CatId | FurnitureId; className?: string }) {
  const { paintedFurniture, paintedCat, style } = artFor(id);
  return <span aria-hidden="true" className={`sprite ${paintedFurniture ? 'sprite--painted-furniture' : ''} ${paintedCat ? 'sprite--painted-cat' : ''} ${className}`} style={style} />;
}
