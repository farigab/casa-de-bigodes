import { catIds } from './catalog.ts';
import { Sprite } from './Art.tsx';
import type { KittenAppearance } from './game.ts';

export function KittenPortrait({ appearance, name, stage = 'newborn' }: {
  appearance: KittenAppearance; name: string; stage?: 'newborn' | 'growing' | 'ready';
}) {
  const stageLabel = stage === 'newborn' ? 'recém-nascido' : stage === 'growing' ? 'crescendo' : 'pronto para adoção';
  // Reuse the painted cat atlas: each saved seed gives the kitten a stable portrait
  // without needing a separate image asset for every litter.
  const portrait = catIds[appearance.seed % catIds.length];

  return <div className={`kitten-portrait kitten-portrait--${stage}`} role="img" aria-label={`Filhote ${name}, ${stageLabel}`}>
    <span className="kitten-portrait-wash" aria-hidden="true" />
    <Sprite id={portrait} className="kitten-portrait-cat" />
    <span className="kitten-portrait-ground" aria-hidden="true" />
  </div>;
}
