import type { SceneId } from './catalog.ts';
import home from './assets/album/home.webp';
import high from './assets/album/high.webp';
import sun from './assets/album/sun.webp';
import hide from './assets/album/hide.webp';
import play from './assets/album/play.webp';
import bond from './assets/album/bond.webp';
import climb from './assets/album/climb.webp';
import snack from './assets/album/snack.webp';
import tunnel from './assets/album/tunnel.webp';
import puzzle from './assets/album/puzzle.webp';
import rug from './assets/album/rug.webp';
import grass from './assets/album/grass.webp';
import chase from './assets/album/chase.webp';
import memoryCanela from './assets/album/memory-canela.webp';
import memoryNina from './assets/album/memory-nina.webp';
import memoryBento from './assets/album/memory-bento.webp';
import memoryEclipse from './assets/album/memory-eclipse.webp';
import memoryNuvem from './assets/album/memory-nuvem.webp';
import memoryPingo from './assets/album/memory-pingo.webp';
import memoryMoka from './assets/album/memory-moka.webp';
import memorySalem from './assets/album/memory-salem.webp';

// One URL per scene keeps the full print sheet out of the game bundle.
export const albumArt: Record<SceneId, string> = {
  home, high, sun, hide, play, bond, climb, snack, tunnel, puzzle, rug, grass, chase,
  'memory-canela': memoryCanela,
  'memory-nina': memoryNina,
  'memory-bento': memoryBento,
  'memory-eclipse': memoryEclipse,
  'memory-nuvem': memoryNuvem,
  'memory-pingo': memoryPingo,
  'memory-moka': memoryMoka,
  'memory-salem': memorySalem,
};
