import type { AchievementId } from './game.ts';
import type { PropertyId } from './properties.ts';
import firstPurrClosed from './assets/conquistas/first-purr-closed.webp';
import firstPurr from './assets/conquistas/first-purr.webp';
import albumClosed from './assets/conquistas/album-closed.webp';
import album from './assets/conquistas/album.webp';
import bondsClosed from './assets/conquistas/bonds-closed.webp';
import bonds from './assets/conquistas/bonds.webp';
import visitorsClosed from './assets/conquistas/visitors-closed.webp';
import visitors from './assets/conquistas/visitors.webp';
import talentsClosed from './assets/conquistas/talents-closed.webp';
import talents from './assets/conquistas/talents.webp';
import homeExplorerClosed from './assets/conquistas/home-explorer-closed.webp';
import homeExplorer from './assets/conquistas/home-explorer.webp';
import mapExplorerClosed from './assets/conquistas/map-explorer-closed.webp';
import mapExplorer from './assets/conquistas/map-explorer.webp';
import home from './assets/conquistas/lugares/home.webp';
import tree from './assets/conquistas/lugares/tree.webp';
import island from './assets/conquistas/lugares/island.webp';
import moon from './assets/conquistas/lugares/moon.webp';
import village from './assets/conquistas/lugares/village.webp';
import glass from './assets/conquistas/lugares/glass.webp';
import snow from './assets/conquistas/lugares/snow.webp';

// Keep the two paintings together even when achievements are sorted by progress.
export const achievementArt: Record<AchievementId, { closed: string; revealed: string }> = {
  'first-purr': { closed: firstPurrClosed, revealed: firstPurr },
  album: { closed: albumClosed, revealed: album },
  bonds: { closed: bondsClosed, revealed: bonds },
  visitors: { closed: visitorsClosed, revealed: visitors },
  talents: { closed: talentsClosed, revealed: talents },
  'home-explorer': { closed: homeExplorerClosed, revealed: homeExplorer },
  'map-explorer': { closed: mapExplorerClosed, revealed: mapExplorer },
};

export const placeArt: Record<PropertyId, string> = {
  home, tree, island, moon, village, glass, snow,
};

// The locked album scenes cycle through the same unopened keepsakes.
export const sealedMemories = [
  firstPurrClosed, albumClosed, bondsClosed, talentsClosed, homeExplorerClosed, mapExplorerClosed, visitorsClosed,
];
