import type { PropertyId } from './properties.ts';

export type MusicTrack = { src: string; title: string; property?: PropertyId };

export const backgroundTracks: MusicTrack[] = [
  { src: '/bgm/Sunlight_on_the_Rug.mp4', title: 'Sunlight on the Rug' },
  { src: '/bgm/Dew_on_the_Porch.mp4', title: 'Dew on the Porch' },
  { src: '/bgm/A_Soft_Gray_Room.mp4', title: 'A Soft Gray Room' },
  { src: '/bgm/Embers_of_December.mp4', title: 'Embers of December' },
  { src: '/bgm/Paws_in_the_Canopy - Refúgio na Árvore.mp4', title: 'Paws in the Canopy', property: 'tree' },
  { src: '/bgm/Lighthouse_at_Noon - Ilha das Patinhas.mp4', title: 'Lighthouse at Noon', property: 'island' },
  { src: '/bgm/Petals_on_the_Pond - Jardim da Lua.mp4', title: 'Petals on the Pond', property: 'moon' },
  { src: '/bgm/Sun_Over_the_Cobblestones - Vila dos Bigodes.mp4', title: 'Sun Over the Cobblestones', property: 'village' },
  { src: '/bgm/Orchids_Under_Glass - Estufa das Orquídeas.mp4', title: 'Orchids Under Glass', property: 'glass' },
  { src: '/bgm/Warmth_Behind_Glass - Chalé da Neve.mp4', title: 'Warmth Behind Glass', property: 'snow' },
];

export function tracksForProperty(property: PropertyId) {
  return backgroundTracks.filter(track => !track.property || track.property === property);
}

export function exclusiveTracksForProperty(property: PropertyId) {
  return backgroundTracks.filter(track => track.property === property);
}
