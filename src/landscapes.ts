import { festival } from './christmasCats.ts';
import junina from './assets/junina/arraia.webp';
import carnaval from './assets/carnaval/bloco.webp';
import pascoa from './assets/pascoa/jardim.webp';
import halloween from './assets/halloween/vila.webp';
import bay from './assets/virada/baia.webp';
import type { CSSProperties } from 'react';
import type { PropertyId } from './properties.ts';
import home from './assets/vale.webp';
import tree from './assets/paisagens/refugio-na-arvore.webp';
import island from './assets/paisagens/ilha-das-patinhas.webp';
import moon from './assets/paisagens/jardim-da-lua.webp';
import village from './assets/paisagens/vila-dos-bigodes.webp';
import glass from './assets/paisagens/estufa-das-orquideas.webp';
import christmas from './assets/paisagens/vila-de-natal.webp';
import snow from './assets/paisagens/chale-da-neve.webp';

// The stage, the shop and the windows all use the same painting per property.
export const landscapes: Record<PropertyId, string> = {
  home, tree, island, moon, village, glass, snow,
};

const festiveLandscapes = { christmas, newYear: bay, carnaval, pascoa, junina, halloween };

export function landscapeStyle(id: PropertyId, festive = false) {
  const kind = festive ? festival() : null;
  return { '--painting': `url("${kind ? festiveLandscapes[kind] : landscapes[id]}")` } as CSSProperties;
}
