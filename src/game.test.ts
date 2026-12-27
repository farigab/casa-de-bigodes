import { festival, festivalDeadline, festivalYear, nextFestivalChange } from './christmasCats.ts';
import { christmasAchievements, festivalAchievements, newYearAchievements } from './christmasAchievements.ts';
import { christmasItems, furnitureInfo } from './christmasFurniture.ts';
import { festivalTracks } from './music.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { furniture, scenes } from './catalog.ts';
import {
  advanceGame, affectionProgress, applyAction, cafeUnlockRequirements, CARE_MS, CYCLE_MS, catProgress, gameAchievements, houseProgress,
  knownFavorites, MAX_AWAY_MS, memoryFor, newGame, personalizeCatNames, residentLimit, restoreGame, type GameState,
} from './game.ts';
import { propertyIds, propertyMemoryFeatures } from './properties.ts';

const start = 10 * MAX_AWAY_MS;

test('property memories persist per map and only count toward exploration achievements', () => {
  const visitHome = { type: 'visit-feature', property: 'home', feature: 'flowerbed' } as const;
  const empty = newGame(start);
  assert.equal(applyAction(empty, visitHome), empty);

  const oldSave = restoreGame(twoResidents())!;
  let state = { ...oldSave, otherHomes: Object.fromEntries(propertyIds.slice(1).map(id => [id, {}])) } as GameState;
  assert.equal(state.propertyMemories, undefined);
  for (const property of propertyIds) {
    state = applyAction(state, { type: 'move-home', id: property });
    for (const feature of propertyMemoryFeatures) {
      const visit = { type: 'visit-feature', property, feature } as const;
      state = applyAction(state, visit, start);
      assert.equal(applyAction(state, visit, start + 1), state);
    }
  }
  assert.equal(applyAction(state, visitHome), state);
  const loaded = restoreGame(JSON.parse(JSON.stringify(state)))!;
  for (const property of propertyIds) {
    assert.deepEqual(loaded.propertyMemories?.[property], { flowerbed: start, pond: start });
  }
  assert.equal(gameAchievements(loaded).find(item => item.id === 'home-explorer')?.complete, true);
  assert.equal(gameAchievements(loaded).find(item => item.id === 'map-explorer')?.complete, true);
  assert.deepEqual(houseProgress(loaded), houseProgress(oldSave));
  assert.equal(cafeUnlockRequirements(loaded).album, false);
});

function twoResidents() {
  const first = applyAction(newGame(start), { type: 'adopt-first-cat', cat: 'canela', appearance: 'canela', name: 'Canela' });
  return applyAction({ ...first, visitors: ['nina'] }, { type: 'adopt', cat: 'nina' });
}

test('a new home starts empty and allows exactly one first adoption', () => {
  const empty = newGame(start);
  assert.deepEqual(empty.residents, []);
  const waiting = advanceGame(empty, start + 2 * CYCLE_MS, true);
  assert.equal(waiting.coins, empty.coins);
  assert.equal(waiting.recap, null);
  const adopt = { type: 'adopt-first-cat', cat: 'nina', appearance: 'bento', name: ' Amora ' } as const;
  const adopted = applyAction(waiting, adopt);
  assert.deepEqual(adopted.residents, ['nina']);
  assert.deepEqual(adopted.attributes, { nina: 1 });
  assert.equal(adopted.customNames.nina, 'Amora');
  assert.equal(adopted.customLooks.nina, 'bento');
  assert.equal(applyAction(adopted, { ...adopt, cat: 'canela' }), adopted);
});

test('moving the cushion by the window unlocks a new scene on the next cycle', () => {
  const initial = twoResidents();
  const before = advanceGame(initial, start + CYCLE_MS);
  assert.equal(before.album.sun, undefined);
  assert.ok(before.album.high);

  const arranged = applyAction(before, { type: 'place', item: 'pillow', slot: 'window' });
  assert.equal(arranged.layout.left, undefined);
  const after = advanceGame(arranged, start + 2 * CYCLE_MS);
  assert.equal(after.album.sun, after.processedAt);
  assert.equal(after.attributes.nina, (before.attributes.nina ?? 0) + 1);
  const repeated = advanceGame(after, start + 3 * CYCLE_MS);
  assert.equal(repeated.album.sun, after.album.sun);
  assert.equal(repeated.coins, after.coins);
  assert.equal(advanceGame(repeated, start + 4 * CYCLE_MS).coins, after.coins + 3);
});

test('an offline interval is credited once across reloads and recap dismissal', () => {
  const initial = twoResidents();
  const now = start + 10 * CYCLE_MS + 2_000;
  const after = advanceGame(initial, now, true);
  assert.deepEqual(after.recap, { elapsedMs: 10 * CYCLE_MS, coins: 20, gains: { canela: 10, nina: 10 }, scenes: ['high'] });

  const reloaded = restoreGame(JSON.parse(JSON.stringify(after)));
  assert.ok(reloaded);
  assert.equal(advanceGame(reloaded, now, true), reloaded);
  const dismissed = applyAction(reloaded, { type: 'dismiss-recap' });
  assert.equal(advanceGame(dismissed, now + 1_000, true).recap, null);
  assert.equal(advanceGame(dismissed, now + 1_000, true).coins, after.coins);
});

test('long absences are capped without leaking the excess into a subsequent sync', () => {
  const now = start + MAX_AWAY_MS * 3 + 5_000;
  const after = advanceGame(twoResidents(), now, true);
  assert.equal(after.recap?.elapsedMs, MAX_AWAY_MS);
  assert.equal(after.cycle, MAX_AWAY_MS / CYCLE_MS);
  assert.equal(after.processedAt, now - 5_000);
  assert.equal(advanceGame(after, now, true), after);
});

test('purchase, placement, swapping and storage preserve ownership and balance', () => {
  const initial = { ...newGame(start), coins: furniture.toy.cost + 5 };
  assert.equal(applyAction(initial, { type: 'buy', item: 'bed' }), initial);
  const bought = applyAction(initial, { type: 'buy', item: 'toy' });
  assert.equal(bought.coins, 5);
  assert.equal(applyAction(bought, { type: 'buy', item: 'toy' }), bought);
  assert.equal(applyAction(bought, { type: 'place', item: 'toy', slot: 'back' }), bought);
  const placed = applyAction(bought, { type: 'place', item: 'toy', slot: 'window' });
  const swapped = applyAction(placed, { type: 'place', item: 'toy', slot: 'back' });
  assert.equal(swapped.layout.window, 'scratcher');
  assert.equal(swapped.layout.back, 'toy');
  const stored = applyAction(swapped, { type: 'store', item: 'toy' });
  assert.equal(stored.layout.back, undefined);
  assert.ok(stored.owned.includes('toy'));
  assert.equal(stored.coins, 5);
});

test('discoveries, including the first pet, unlock furniture at the next house level', () => {
  const initial = { ...twoResidents(), coins: 100 };
  assert.equal(applyAction(initial, { type: 'buy', item: 'steps' }), initial);
  const petted = applyAction(initial, { type: 'care', cat: 'nina', activity: 'pet' }, start);
  assert.equal(petted.album.bond, start);
  assert.equal(houseProgress(petted).level, 1);
  const second = advanceGame(petted, start + CYCLE_MS);
  assert.equal(houseProgress(second).level, 1);
  assert.equal(applyAction(second, { type: 'buy', item: 'steps' }), second);
  const arranged = applyAction(second, { type: 'place', item: 'pillow', slot: 'window' });
  const found = advanceGame(arranged, start + 2 * CYCLE_MS);
  assert.equal(houseProgress(found).points, 3);
  assert.equal(houseProgress(found).level, 2);
  const bought = applyAction(found, { type: 'buy', item: 'steps' });
  assert.ok(bought.owned.includes('steps'));
  assert.equal(bought.coins, found.coins - furniture.steps.cost);
});

test('training requires a placed favorite and shares a cooldown with petting', () => {
  const initial = { ...twoResidents(), attributes: { canela: 11, nina: 1 } };
  const practice = { type: 'care', cat: 'canela', activity: 'practice', item: 'scratcher' } as const;
  const stored = applyAction(initial, { type: 'store', item: 'scratcher' });
  assert.equal(applyAction(stored, practice, start), stored);
  assert.equal(applyAction(initial, { ...practice, item: 'pillow' }, start), initial);
  const trained = applyAction(initial, practice, start);
  assert.equal(trained.attributes.canela, 14);
  assert.equal(catProgress(trained.attributes.canela).level, 1);
  const pet = { type: 'care', cat: 'canela', activity: 'pet' } as const;
  assert.equal(applyAction(trained, pet, start + CARE_MS - 1), trained);
  const petted = applyAction(trained, pet, start + CARE_MS);
  assert.equal(petted.attributes.canela, 15);
  assert.equal(catProgress(petted.attributes.canela).level, 2);
});

test('passive income pays on even cycles for both favorite and ordinary activities', () => {
  const initial: GameState = {
    ...twoResidents(),
    attributes: { canela: 45, nina: 1 },
    owned: ['scratcher', 'pillow', 'toy'],
    album: { home: start, high: start, play: start },
    layout: { back: 'scratcher', left: 'pillow', right: 'toy' },
  };
  const second = advanceGame(initial, start + 2 * CYCLE_MS);
  assert.equal(second.coins, initial.coins + 3);
  const fifth = advanceGame(second, start + 5 * CYCLE_MS);
  assert.equal(fifth.coins, initial.coins + 6);
  const sixth = advanceGame(fifth, start + 6 * CYCLE_MS);
  assert.equal(sixth.coins, fifth.coins + 4);
  assert.deepEqual(sixth.attributes, { canela: 51, nina: 7 });
});

test('matching furniture attracts visitors offline and adoption checks house capacity', () => {
  const initial: GameState = {
    ...newGame(start),
    residents: ['canela', 'nina', 'bento', 'nuvem', 'moka'],
    attributes: { canela: 45, nina: 20, bento: 15, nuvem: 13, moka: 13 },
    affection: { canela: 36, nina: 36, bento: 36, nuvem: 36, moka: 36 },
    album: { home: start, high: start, sun: start, hide: start, play: start, bond: start,
      climb: start, snack: start, rug: start, chase: start, 'memory-canela': start, 'memory-nina': start,
      'memory-bento': start, 'memory-nuvem': start, 'memory-moka': start },
    owned: ['pillow', 'scratcher', 'grass', 'tunnel', 'toy'],
    layout: { window: 'grass', quiet: 'tunnel', middle: 'toy' },
  };
  assert.equal(houseProgress(initial).level, 4);
  assert.equal(residentLimit(initial) - initial.residents.length, 1);
  const now = start + 3 * CYCLE_MS;
  const wrong = advanceGame({ ...initial, layout: { middle: 'tunnel', left: 'grass', back: 'toy' } }, now, true);
  assert.deepEqual(wrong.visitors, []);
  assert.deepEqual(advanceGame({ ...initial, affection: {} }, now, true).visitors, []);
  const attracted = advanceGame(initial, now, true);
  assert.ok(attracted.visitors.includes('eclipse'));
  assert.ok(attracted.visitors.includes('pingo'));
  assert.ok(attracted.recap?.visitors?.includes('eclipse'));
  assert.ok(attracted.recap?.visitors?.includes('pingo'));
  const adopted = applyAction(attracted, { type: 'adopt', cat: 'eclipse' });
  assert.ok(adopted.residents.includes('eclipse'));
  assert.equal(adopted.attributes.eclipse, 1);
  assert.ok(adopted.visitors.includes('pingo'));
  assert.equal(adopted.residents.length, residentLimit(adopted));
  assert.equal(applyAction(adopted, { type: 'adopt', cat: 'pingo' }), adopted);
  assert.ok(advanceGame(adopted, start + 4 * CYCLE_MS).album.tunnel);
});

test('version one saves retain their layout, wallet, experience and offline recap', () => {
  const old = {
    version: 1, coins: 89, processedAt: start, cycle: 4, owned: ['pillow', 'scratcher'],
    layout: { window: 'pillow' }, attributes: { canela: 4, nina: 12 }, album: { home: start - 5, sun: start },
    recap: { elapsedMs: CYCLE_MS, coins: 10, scenes: ['sun'], gains: { nina: 1 } },
  };
  const migrated = restoreGame(JSON.parse(JSON.stringify(old)));
  assert.ok(migrated);
  assert.equal(migrated.version, 11);
  assert.deepEqual(migrated.affection, {});
  assert.deepEqual(migrated.residents, ['canela', 'nina']);
  assert.equal(migrated.coins, 89);
  assert.deepEqual(migrated.layout, old.layout);
  assert.deepEqual(migrated.attributes, old.attributes);
  assert.deepEqual(migrated.album, old.album);
  assert.deepEqual(migrated.recap, old.recap);
});

test('version two saves retain adopted cats and cooldowns while initializing affection', () => {
  const { affection: _affection, ...base } = newGame(start);
  const old = { ...base, version: 2, residents: ['canela', 'nina', 'bento'], attributes: { bento: 32 },
    lastCare: { bento: start }, visitors: ['eclipse'] };
  const migrated = restoreGame(old);
  assert.ok(migrated);
  assert.equal(migrated.version, 11);
  assert.deepEqual(migrated.residents, old.residents);
  assert.deepEqual(migrated.visitors, old.visitors);
  assert.deepEqual(migrated.attributes, old.attributes);
  assert.deepEqual(migrated.lastCare, old.lastCare);
  assert.deepEqual(migrated.affection, {});
});

test('manual affection reveals the favorites gradually without idle cycles earning affection', () => {
  const initial = twoResidents();
  const pet = { type: 'care', cat: 'canela', activity: 'pet' } as const;
  const first = applyAction(initial, pet, start);
  assert.equal(first.affection.canela, 3);
  assert.deepEqual(knownFavorites(first, 'canela'), []);
  const second = applyAction(first, pet, start + CARE_MS);
  assert.deepEqual(knownFavorites(second, 'canela'), ['scratcher']);
  assert.deepEqual(knownFavorites(second, 'nina'), []);
  const offline = advanceGame(second, start + 8 * CYCLE_MS, true);
  assert.ok((offline.attributes.canela ?? 0) > (second.attributes.canela ?? 0));
  assert.equal(offline.affection.canela, 6);
  let game = offline;
  for (let step = 0; step < 3; step++) {
    game = applyAction(game, pet, offline.processedAt + step * CARE_MS);
    assert.deepEqual(knownFavorites(game, 'canela'), ['scratcher']);
  }
  const trusted = applyAction(game, pet, offline.processedAt + 3 * CARE_MS);
  assert.equal(trusted.affection.canela, 18);
  assert.deepEqual(knownFavorites(trusted, 'canela'), ['scratcher', 'steps']);
});

test('experiments require a placed object and award XP only when the cat likes it', () => {
  const initial = twoResidents();
  const experiment = { type: 'care', cat: 'canela', activity: 'explore' } as const;
  assert.equal(applyAction(initial, { ...experiment, item: 'toy' }, start), initial);
  const neutral = applyAction(initial, { ...experiment, item: 'pillow' }, start);
  assert.equal(neutral.affection.canela, 1);
  assert.equal(neutral.attributes.canela, initial.attributes.canela);
  assert.equal(applyAction(neutral, { ...experiment, item: 'scratcher' }, start), neutral);
  const favorite = applyAction(neutral, { ...experiment, item: 'scratcher' }, start + CARE_MS);
  assert.equal(favorite.affection.canela, 3);
  assert.equal(favorite.attributes.canela, 4);
});

test('a bonded cat unlocks one distinct album reward at affection level four', () => {
  let game = twoResidents();
  const record = { type: 'care', cat: 'nina', activity: 'memory' } as const;
  assert.equal(applyAction(game, record), game);
  for (let step = 0; step < 11; step++) {
    game = applyAction(game, { type: 'care', cat: 'nina', activity: 'pet' }, start + step * CARE_MS);
  }
  assert.equal(affectionProgress(game, 'nina').level, 3);
  assert.equal(applyAction(game, record, start + 10 * CARE_MS), game);
  const now = start + 11 * CARE_MS;
  game = applyAction(game, { type: 'care', cat: 'nina', activity: 'pet' }, now);
  assert.equal(affectionProgress(game, 'nina').level, 4);
  const recorded = applyAction(game, record, now);
  assert.equal(recorded.album[memoryFor('nina')], now);
  assert.equal(recorded.album[memoryFor('canela')], undefined);
  assert.equal(recorded.coins, game.coins + 12);
  assert.equal(applyAction(recorded, record), recorded);
});

test('album captions and hints use the resident name independently of model and other aliases', () => {
  const game = newGame(start);
  game.customLooks.bento = 'nina';
  game.customNames.bento = 'Nina';
  game.customNames.nina = 'Flor de Lua';
  assert.equal(personalizeCatNames(game, scenes.snack.text), scenes.snack.text.replace('Bento', 'Nina'));
  assert.equal(personalizeCatNames(game, scenes.sun.hint), scenes.sun.hint.replace('Nina', 'Flor de Lua'));
  assert.equal(personalizeCatNames(game, scenes.grass.text), scenes.grass.text);
});

test('Christmas album keeps only earned paintings after local midnight', () => {
  const now = +new Date(2026, 11, 25, 23, 59);
  const game = twoResidents();
  game.christmas2026 = { earned: { arrival: now, gift: now }, songs: { wish: true } };
  const album = christmasAchievements(game, now);
  assert.equal(album.length, 8);
  assert.equal(album.find(item => item.id === 'music')?.progress, 1);
  assert.equal(album.find(item => item.id === 'star')?.progress, 2);
  const restored = restoreGame(JSON.parse(JSON.stringify(game)))!;
  assert.deepEqual(christmasAchievements(restored, now + 60000).map(item => item.id), ['arrival', 'gift']);
  assert.equal(christmasAchievements(newGame(now), now + 60000).length, 0);
});

test('each Christmas starts fresh and preserves previous paintings', () => {
  const now = +new Date(2027, 11, 1);
  const game = twoResidents();
  game.christmas2026 = { earned: { arrival: now - 31536000000 }, songs: { wish: true } };
  const album = christmasAchievements(game, now);
  assert.equal(album.length, 9);
  assert.equal(album[0].complete, false);
  assert.equal(album[8].year, 2026);
  assert.equal(album.find(item => item.id === 'music')?.progress, 0);
  game.christmas2027 = { earned: { arrival: now } };
  const restored = restoreGame(JSON.parse(JSON.stringify(game)))!;
  assert.deepEqual(christmasAchievements(restored, +new Date(2027, 11, 26)).map(item => item.year), [2027, 2026]);
  assert.equal(christmasAchievements(restored, +new Date(2032, 11, 25)).length, 10);
});

test('a Virada começa após o Natal e mantém uma só edição até o fim de 1º de janeiro', () => {
  const start = +new Date(2026, 11, 26);
  const end = +new Date(2027, 0, 2);
  assert.equal(festival(start - 1), 'christmas');
  assert.equal(nextFestivalChange(start - 1), start);
  assert.equal(festival(start), 'newYear');
  assert.equal(festivalYear(start), 2027);
  assert.equal(festivalYear(end - 1), 2027);
  assert.equal(nextFestivalChange(start), end);
  assert.equal(festival(end), null);
  const game = newGame(start);
  game.christmas2026 = { earned: { arrival: start - 1 } };
  const objectives = newYearAchievements(game, start);
  assert.equal(objectives.length, 8);
  assert.ok(objectives.some(item => item.id === 'fountain'));
  assert.ok(!objectives.some(item => item.id === 'music'));
  assert.equal(newYearAchievements(game, start)[0].complete, false);
  game.newYear2027 = { earned: { arrival: start } };
  const saved = restoreGame(JSON.parse(JSON.stringify(game)))!;
  assert.equal(newYearAchievements(saved, end - 1)[0].complete, true);
  assert.equal(newYearAchievements(saved, end).length, 1);
  assert.equal(christmasAchievements(saved, end).length, 1);
  assert.equal(newYearAchievements(saved, +new Date(2027, 11, 26)).length, 9);
});

for (const [kind, month, day, last, next, nextEdition] of [
  ['carnaval', 1, 5, 9, +new Date(2027, 2, 21), +new Date(2028, 1, 25)],
  ['pascoa', 2, 21, 28, +new Date(2027, 5, 1), +new Date(2028, 3, 9)],
  ['junina', 5, 1, 24, +new Date(2027, 9, 15), +new Date(2028, 5, 1)],
  ['halloween', 9, 15, 31, +new Date(2027, 11, 1), +new Date(2028, 9, 15)],
] as const) {
  test(`${kind} abre e fecha à meia-noite local, preservando só as pinturas ganhas`, () => {
    const start = +new Date(2027, month, day);
    const end = +new Date(2027, month, last + 1);
    assert.equal(festival(+new Date(2026, month, day)), null);
    assert.equal(festival(start - 1), null);
    assert.equal(nextFestivalChange(start - 1), start);
    assert.equal(festival(start), kind);
    assert.equal(nextFestivalChange(start), end);
    assert.equal(festival(end - 1), kind);
    assert.equal(festival(end), null);
    assert.equal(nextFestivalChange(end), next);
    const state = twoResidents();
    state[`${kind}2027`] = { earned: { arrival: start, fountain: end - 1 }, pets: { canela: true } };
    const album = festivalAchievements(state, end - 1);
    assert.equal(album.length, 8);
    assert.equal(album.some(item => item.id === 'music'), false);
    assert.equal(album.find(item => item.id === 'family')?.progress, 1);
    assert.equal(album.find(item => item.id === 'star')?.progress, 2);
    const saved = restoreGame(JSON.parse(JSON.stringify(state)))!;
    assert.deepEqual(festivalAchievements(saved, end).map(item => item.id), ['arrival', 'fountain']);
    const following = festivalAchievements(saved, nextEdition);
    assert.equal(following.length, 10);
    assert.ok(following.slice(0, 8).every(item => item.year === 2028 && item.progress === 0));
  });
}

test('os prazos das festas móveis acompanham a Páscoa, inclusive no ano bissexto', () => {
  assert.equal(festivalDeadline('carnaval', 2027), '9 de fevereiro');
  assert.equal(festivalDeadline('pascoa', 2027), '28 de março');
  assert.equal(festivalDeadline('carnaval', 2028), '29 de fevereiro');
  assert.equal(festivalDeadline('pascoa', 2028), '16 de abril');
  assert.equal(festivalDeadline('pascoa', 2029), '1º de abril');
  assert.equal(festival(+new Date(2028, 1, 29, 23, 59)), 'carnaval');
  assert.equal(festival(+new Date(2028, 2, 1)), null);
  assert.equal(festival(+new Date(2029, 2, 25)), 'pascoa');
  assert.equal(nextFestivalChange(+new Date(2029, 2, 25)), +new Date(2029, 3, 2));
  assert.equal(festival(+new Date(2285, 0, 30)), 'carnaval');
  assert.equal(festival(+new Date(2026, 3, 5)), null);
});

test('as seis festas do ano têm álbuns, objetos e músicas independentes', () => {
  const game = twoResidents();
  const now = +new Date(2027, 11, 25);
  for (const kind of ['newYear', 'carnaval', 'pascoa', 'junina', 'halloween', 'christmas'] as const) {
    game[`${kind}2027`] = { earned: { arrival: now } };
  }
  const album = festivalAchievements(game, now);
  assert.deepEqual(album.filter(item => item.complete).map(item => item.kind), ['christmas', 'halloween', 'junina', 'pascoa', 'carnaval', 'newYear']);
  assert.equal(album.length, 13);
  const names = new Set<string>();
  for (const kind of ['carnaval', 'pascoa', 'junina', 'halloween'] as const) {
    for (const item of christmasItems) {
      const info = furnitureInfo(item, kind);
      assert.equal(info.cost, 0);
      assert.equal(info.level, 1);
      names.add(info.name);
    }
  }
  assert.equal(names.size, 32);
  assert.equal(new Set(Object.values(festivalTracks).map(tracks => tracks[0].src)).size, 5);
  assert.equal(nextFestivalChange(+new Date(2027, 0, 2)), +new Date(2027, 1, 5));
  assert.equal(nextFestivalChange(+new Date(2026, 0, 2)), +new Date(2026, 11, 1));
});
