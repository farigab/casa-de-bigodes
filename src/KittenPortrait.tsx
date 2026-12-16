import kittenAtlas from './assets/filhotes.webp';
import type { KittenArt } from './kittenArt.ts';

const stages = { newborn: 'Recém-nascido', kitten: 'Filhote', juvenile: 'Jovem', adult: 'Adulto' };
export type KittenStage = keyof typeof stages;

export function KittenPortrait({ art, name, stage }: {
  art: KittenArt; name: string; stage: KittenStage;
}) {
  return <span className={`kitten-portrait kitten-portrait--${stage}`} role="img"
    aria-label={`${name}, ${stages[stage].toLowerCase()} ${art.description}`}
    style={{
      backgroundImage: `url("${kittenAtlas}")`,
      backgroundSize: '600% 300%',
      backgroundPosition: `${art.column * 20}% ${art.row * 50}%`,
      scale: art.mirrored ? '-1 1' : undefined,
    }} />;
}
