import type { SongId } from './christmasAchievements.ts';
import type { Festival } from './christmasCats.ts';
import type { PropertyId } from './properties.ts';

export type MusicTrack = { songId?: SongId; src: string; title: string; cover: string; property?: PropertyId };

const christmasTracks: MusicTrack[] = [
  { songId: 'carol', src: '/bgm/Carol of the Bells.mp3', title: 'Carol of the Bells', cover: new URL('./assets/musica/carol-of-the-bells.webp', import.meta.url).href },
  { songId: 'deck', src: '/bgm/Deck the Halls.mp3', title: 'Deck the Halls', cover: new URL('./assets/musica/deck-the-halls.webp', import.meta.url).href },
  { songId: 'jingle', src: '/bgm/Jingle Bells.mp3', title: 'Jingle Bells', cover: new URL('./assets/musica/jingle-bells.webp', import.meta.url).href },
  { songId: 'silent', src: '/bgm/Silent Night.mp3', title: 'Silent Night', cover: new URL('./assets/musica/silent-night.webp', import.meta.url).href },
  { songId: 'wish', src: '/bgm/We Wish You a Merry Christmas.mp3', title: 'We Wish You a Merry Christmas', cover: new URL('./assets/musica/we-wish-you-a-merry-christmas.webp', import.meta.url).href },
];

export function shuffledChristmasTracks() {
  const tracks = [...christmasTracks];
  for (let i = tracks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
  }
  return tracks;
}

const regularTracks: MusicTrack[] = [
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
  { src: '/bgm/Afternoon_on_the_Branch.mp3', title: 'Afternoon on the Branch', cover: new URL('./assets/musica/afternoon-on-the-branch.webp', import.meta.url).href, property: 'tree' },
  { src: '/bgm/Gold_Tones_at_Twilight.mp3', title: 'Gold Tones at Twilight', cover: new URL('./assets/musica/gold-tones-at-twilight.webp', import.meta.url).href, property: 'village' },
  { src: '/bgm/Koi_Beneath_the_Moon.mp3', title: 'Koi Beneath the Moon', cover: new URL('./assets/musica/koi-beneath-the-moon.webp', import.meta.url).href, property: 'moon' },
  { src: '/bgm/Light Through Glass and Leaves.mp3', title: 'Light Through Glass and Leaves', cover: new URL('./assets/musica/light-through-glass-and-leaves.webp', import.meta.url).href, property: 'glass' },
  { src: '/bgm/Morning_in_the_Chalet.mp3', title: 'Morning in the Chalet', cover: new URL('./assets/musica/morning-in-the-chalet.webp', import.meta.url).href, property: 'snow' },
  { src: '/bgm/Morning_in_the_Greenhouse.mp3', title: 'Morning in the Greenhouse', cover: new URL('./assets/musica/morning-in-the-greenhouse.webp', import.meta.url).href, property: 'glass' },
  { src: '/bgm/Petals_On_Still_Water.mp3', title: 'Petals On Still Water', cover: new URL('./assets/musica/petals-on-still-water.webp', import.meta.url).href, property: 'moon' },
  { src: '/bgm/Petals_Under_Glass.mp3', title: 'Petals Under Glass', cover: new URL('./assets/musica/petals-under-glass.webp', import.meta.url).href, property: 'glass' },
  { src: '/bgm/Soft_Paws_on_Velvet_Snow.mp4', title: 'Soft Paws on Velvet Snow', cover: new URL('./assets/musica/soft-paws-on-velvet-snow.webp', import.meta.url).href, property: 'snow' },
  { src: '/bgm/Sunlight_on_the_Branch.mp4', title: 'Sunlight on the Branch', cover: new URL('./assets/musica/sunlight-on-the-branch.webp', import.meta.url).href, property: 'tree' },
  { src: '/bgm/Sunlight_Through_the_Leaves.mp4', title: 'Sunlight Through the Leaves', cover: new URL('./assets/musica/sunlight-through-the-leaves.webp', import.meta.url).href, property: 'tree' },
  { src: '/bgm/Sunlight_Through_the_Greenhouse.mp3', title: 'Sunlight Through the Greenhouse', cover: new URL('./assets/musica/sunlight-through-the-greenhouse.webp', import.meta.url).href, property: 'glass' },
  { src: '/bgm/The_Quiet_Shared_Secret.mp3', title: 'The Quiet Shared Secret', cover: new URL('./assets/musica/the-quiet-shared-secret.webp', import.meta.url).href },
  { src: '/bgm/Tide_Pools_and_Whiskers.mp3', title: 'Tide Pools and Whiskers', cover: new URL('./assets/musica/tide-pools-and-whiskers.webp', import.meta.url).href, property: 'island' },
  { src: '/bgm/Warm_Breath_on_Glass.mp3', title: 'Warm Breath on Glass', cover: new URL('./assets/musica/warm-breath-on-glass.webp', import.meta.url).href, property: 'snow' },
  { src: '/bgm/Where_the_Snow_Settles.mp4', title: 'Where the Snow Settles', cover: new URL('./assets/musica/where-the-snow-settles.webp', import.meta.url).href, property: 'snow' },
  { src: '/bgm/Wooden_Bridges_Golden_Hours.mp3', title: 'Wooden Bridges Golden Hours', cover: new URL('./assets/musica/wooden-bridges-golden-hours.webp', import.meta.url).href, property: 'village' },
  { src: '/bgm/Woven_Willow_Paths.mp3', title: 'Woven Willow Paths', cover: new URL('./assets/musica/woven-willow-paths.webp', import.meta.url).href, property: 'moon' },
];

export const bayTracks: MusicTrack[] = [
  { src: '/bgm/Baia-da-Virada.mp3', title: 'Baía da Virada', cover: new URL('./assets/virada/capa.webp', import.meta.url).href },
];
export const festivalTracks: Record<Exclude<Festival, 'christmas'>, MusicTrack[]> = {
  newYear: bayTracks,
  carnaval: [{ src: '/bgm/Bloco-dos-Bigodes.mp3', title: 'Bloco dos Bigodes', cover: new URL('./assets/carnaval/capa.webp', import.meta.url).href }],
  pascoa: [{ src: '/bgm/Jardim-de-Pascoa.mp3', title: 'Jardim de Páscoa', cover: new URL('./assets/pascoa/capa.webp', import.meta.url).href }],
  junina: [{ src: '/bgm/Arraia-dos-Bigodes.mp3', title: 'Arraiá dos Bigodes', cover: new URL('./assets/junina/capa.webp', import.meta.url).href }],
  halloween: [{ src: '/bgm/Vila-das-Aboboras.mp3', title: 'Vila das Abóboras', cover: new URL('./assets/halloween/capa.webp', import.meta.url).href }],
};
export const backgroundTracks = [...regularTracks, ...christmasTracks, ...Object.values(festivalTracks).flat()];

export function tracksForProperty(property: PropertyId) {
  return regularTracks.filter(track => !track.property || track.property === property);
}

export function exclusiveTracksForProperty(property: PropertyId) {
  return regularTracks.filter(track => track.property === property);
}
