import type { CSSProperties } from 'react';
import type { CatId, FurnitureId } from './catalog.ts';

const original = {
  canela: '0% 0%', nina: '50% 0%', scratcher: '100% 0%',
  pillow: '0% 100%', bed: '50% 100%', toy: '100% 100%',
};

const catalog = {
  bento: '0% 0%', eclipse: '25% 0%', nuvem: '50% 0%', pingo: '75% 0%', bowl: '100% 0%',
  steps: '0% 100%', tunnel: '25% 100%', rug: '50% 100%', puzzle: '75% 100%', grass: '100% 100%',
};

export function hasPoseSheet(id: CatId) {
  return id === 'canela' || id === 'nina';
}

export function artFor(id: CatId | FurnitureId) {
  const fromCatalog = Object.hasOwn(catalog, id);
  const position = fromCatalog ? catalog[id as keyof typeof catalog] : original[id as keyof typeof original];
  return { fromCatalog, style: { '--sprite-position': position } as CSSProperties };
}

export function Sprite({ id, className = '' }: { id: CatId | FurnitureId; className?: string }) {
  const { fromCatalog, style } = artFor(id);
  return <span aria-hidden="true" className={`sprite ${fromCatalog ? 'sprite--catalog' : ''} ${className}`} style={style} />;
}
