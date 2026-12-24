import arrivalBay from './assets/virada/arrival.webp';
import arrivalHint from './assets/virada/arrival-closed.webp';
import bellBay from './assets/virada/bell.webp';
import bellHint from './assets/virada/bell-closed.webp';
import cookiesBay from './assets/virada/cookies.webp';
import cookiesHint from './assets/virada/cookies-closed.webp';
import giftBay from './assets/virada/gift.webp';
import giftHint from './assets/virada/gift-closed.webp';
import sleighBay from './assets/virada/sleigh.webp';
import sleighHint from './assets/virada/sleigh-closed.webp';
import fountainBay from './assets/virada/fountain.webp';
import fountainHint from './assets/virada/fountain-closed.webp';
import familyBay from './assets/virada/family.webp';
import familyHint from './assets/virada/family-closed.webp';
import starBay from './assets/virada/star.webp';
import starHint from './assets/virada/star-closed.webp';
import type { ChristmasGoal } from './christmasAchievements.ts';
import arrival2027 from './assets/conquistas/natal/2027/arrival.webp';
import bell2027 from './assets/conquistas/natal/2027/bell.webp';
import cookies2027 from './assets/conquistas/natal/2027/cookies.webp';
import gift2027 from './assets/conquistas/natal/2027/gift.webp';
import sleigh2027 from './assets/conquistas/natal/2027/sleigh.webp';
import music2027 from './assets/conquistas/natal/2027/music.webp';
import family2027 from './assets/conquistas/natal/2027/family.webp';
import star2027 from './assets/conquistas/natal/2027/star.webp';
import arrivalClosed from './assets/conquistas/natal/arrival-closed.webp';
import arrivalRevealed from './assets/conquistas/natal/arrival.webp';
import bellClosed from './assets/conquistas/natal/bell-closed.webp';
import bellRevealed from './assets/conquistas/natal/bell.webp';
import cookiesClosed from './assets/conquistas/natal/cookies-closed.webp';
import cookiesRevealed from './assets/conquistas/natal/cookies.webp';
import giftClosed from './assets/conquistas/natal/gift-closed.webp';
import giftRevealed from './assets/conquistas/natal/gift.webp';
import sleighClosed from './assets/conquistas/natal/sleigh-closed.webp';
import sleighRevealed from './assets/conquistas/natal/sleigh.webp';
import musicClosed from './assets/conquistas/natal/music-closed.webp';
import musicRevealed from './assets/conquistas/natal/music.webp';
import familyClosed from './assets/conquistas/natal/family-closed.webp';
import familyRevealed from './assets/conquistas/natal/family.webp';
import starClosed from './assets/conquistas/natal/star-closed.webp';
import starRevealed from './assets/conquistas/natal/star.webp';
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
  arrival: { closed: arrivalClosed, revealed: arrivalRevealed },
  bell: { closed: bellClosed, revealed: bellRevealed },
  cookies: { closed: cookiesClosed, revealed: cookiesRevealed },
  gift: { closed: giftClosed, revealed: giftRevealed },
  sleigh: { closed: sleighClosed, revealed: sleighRevealed },
  fountain: { closed: fountainHint, revealed: fountainBay },
  music: { closed: musicClosed, revealed: musicRevealed },
  family: { closed: familyClosed, revealed: familyRevealed },
  star: { closed: starClosed, revealed: starRevealed },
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

const editions: Record<number, Record<ChristmasGoal, string>> = {
  2027: { arrival: arrival2027, bell: bell2027, cookies: cookies2027, gift: gift2027, sleigh: sleigh2027, music: music2027, family: family2027, star: star2027 },
};

const bay2027 = {
  arrival: { closed: arrivalHint, revealed: arrivalBay },
  bell: { closed: bellHint, revealed: bellBay },
  cookies: { closed: cookiesHint, revealed: cookiesBay },
  gift: { closed: giftHint, revealed: giftBay },
  sleigh: { closed: sleighHint, revealed: sleighBay },
  fountain: { closed: fountainHint, revealed: fountainBay },
  family: { closed: familyHint, revealed: familyBay },
  star: { closed: starHint, revealed: starBay },
};

const bayEditions: Record<number, typeof bay2027> = { 2027: bay2027 };

export function artFor(item: { id: AchievementId } | { id: ChristmasGoal | 'fountain'; year: number; kind: string }) {
  if ('kind' in item && item.kind === 'newYear' && item.id !== 'music') return (bayEditions[item.year] ?? bay2027)[item.id];
  const base = achievementArt[item.id];
  if (!('year' in item) || item.year === 2026 || item.id === 'fountain') return base;
  return { ...base, revealed: (editions[item.year] ?? editions[2027])[item.id] };
}
