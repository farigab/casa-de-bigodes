import bayAtlas from './assets/virada/objetos.webp';
import holidayAtlas from './assets/natal/objetos.webp';
import { christmasItems } from './christmasFurniture.ts';
import { festival } from './christmasCats.ts';
import type { CSSProperties } from 'react';
import type { CatId, FurnitureId } from './catalog.ts';
import { furnitureAtlas, furnitureCell } from './furnitureArt.ts';
import { catPoseStyle } from './catArt.ts';

export function artFor(id: CatId | FurnitureId) {
  if (!Object.hasOwn(furnitureCell, id)) {
    return { paintedFurniture: false, paintedCat: true, style: catPoseStyle(id as CatId, 'sit') };
  }
  const index = christmasItems.findIndex(item => item === id);
  if (festival() && index >= 0) {
    return { paintedFurniture: true, paintedCat: false, style: {
      backgroundImage: 'url("' + (festival() === 'newYear' ? bayAtlas : holidayAtlas) + '")',
      backgroundSize: '400% 200%',
      backgroundPosition: (index % 4 * 100 / 3) + '% ' + Math.floor(index / 4) * 100 + '%',
      mixBlendMode: 'normal',
    } as CSSProperties };
  }
  const [column, row] = furnitureCell[id as FurnitureId];
  return {
    paintedFurniture: true,
    paintedCat: false,
    style: {
      backgroundImage: `url("${furnitureAtlas}")`,
      backgroundPosition: `${column * 100 / 3}% ${row * 20}%`,
    } as CSSProperties,
  };
}

export function Sprite({ id, className = '' }: { id: CatId | FurnitureId; className?: string }) {
  const { paintedFurniture, paintedCat, style } = artFor(id);
  return <span aria-hidden="true" className={`sprite ${paintedFurniture ? 'sprite--painted-furniture' : ''} ${paintedCat ? 'sprite--painted-cat' : ''} ${className}`} style={style} />;
}
