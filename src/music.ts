import type { PropertyId } from './properties.ts';

export type MusicTrack = { src: string; title: string; cover: string; property?: PropertyId };

export const backgroundTracks: MusicTrack[] = [
  { src: '/bgm/Sunlight_on_the_Rug.mp4', title: 'Sunlight on the Rug', cover: new URL('./assets/musica/tapete.webp', import.meta.url).href },
  { src: '/bgm/Dew_on_the_Porch.mp4', title: 'Dew on the Porch', cover: new URL('./assets/musica/orvalho.webp', import.meta.url).href },
  { src: '/bgm/A_Soft_Gray_Room.mp4', title: 'A Soft Gray Room', cover: new URL('./assets/musica/poltrona.webp', import.meta.url).href },
  { src: '/bgm/Embers_of_December.mp4', title: 'Embers of December', cover: new URL('./assets/musica/lareira.webp', import.meta.url).href },
  { src: '/bgm/Paws_in_the_Canopy - Refúgio na Árvore.mp4', title: 'Paws in the Canopy', cover: new URL('./assets/musica/arvore.webp', import.meta.url).href, property: 'tree' },
  { src: '/bgm/Lighthouse_at_Noon - Ilha das Patinhas.mp4', title: 'Lighthouse at Noon', cover: new URL('./assets/musica/farol.webp', import.meta.url).href, property: 'island' },
  { src: '/bgm/Petals_on_the_Pond - Jardim da Lua.mp4', title: 'Petals on the Pond', cover: new URL('./assets/musica/cerejeira.webp', import.meta.url).href, property: 'moon' },
  { src: '/bgm/Sun_Over_the_Cobblestones - Vila dos Bigodes.mp4', title: 'Sun Over the Cobblestones', cover: new URL('./assets/musica/padaria.webp', import.meta.url).href, property: 'village' },
  { src: '/bgm/Orchids_Under_Glass - Estufa das Orquídeas.mp4', title: 'Orchids Under Glass', cover: new URL('./assets/musica/orquidea.webp', import.meta.url).href, property: 'glass' },
  { src: '/bgm/Warmth_Behind_Glass - Chalé da Neve.mp4', title: 'Warmth Behind Glass', cover: new URL('./assets/musica/chale.webp', import.meta.url).href, property: 'snow' },
];

export function tracksForProperty(property: PropertyId) {
  return backgroundTracks.filter(track => !track.property || track.property === property);
}

export function exclusiveTracksForProperty(property: PropertyId) {
  return backgroundTracks.filter(track => track.property === property);
}
