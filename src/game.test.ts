import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceGame, affectionProgress, applyAction, CARE_MS, CYCLE_MS, catProgress, houseProgress,
  knownFavorites, MAX_AWAY_MS, memoryFor, newGame, restoreGame,
} from './game.ts';

const start = 10 * MAX_AWAY_MS;

test('moving the cushion by the window unlocks a new scene on the next cycle', () => {
  const initial = newGame(start);
  const before = advanceGame(initial, start + CYCLE_MS);
  assert.equal(before.album.sun, undefined);
  assert.ok(before.album.high);

  const arranged = applyAction(before, { type: 'place', item: 'pillow', slot: 'window' });
  assert.equal(arranged.layout.left, undefined);
  const after = advanceGame(arranged, start + 2 * CYCLE_MS);
  assert.equal(after.album.sun, after.processedAt);
  assert.equal(after.attributes.nina, (before.attributes.nina ?? 0) + 1);
  assert.equal(advanceGame(after, start + 3 * CYCLE_MS).coins, after.coins + 2);
});

test('an offline interval is credited once across reloads and recap dismissal', () => {
  const initial = newGame(start);
  const now = start + 10 * CYCLE_MS + 2_000;
  const after = advanceGame(initial, now, true);
  assert.deepEqual(after.recap, { elapsedMs: 10 * CYCLE_MS, coins: 26, gains: { canela: 10, nina: 10 }, scenes: ['high'] });

  const reloaded = JSON.parse(JSON.stringify(after));
  assert.equal(advanceGame(reloaded, now, true), reloaded);
  const dismissed = applyAction(reloaded, { type: 'dismiss-recap' });
  assert.equal(advanceGame(dismissed, now + 1_000, true).recap, null);
  assert.equal(advanceGame(dismissed, now + 1_000, true).coins, after.coins);
});

test('long absences are capped without leaking the excess into a subsequent sync', () => {
  const now = start + MAX_AWAY_MS * 3 + 5_000;
  const after = advanceGame(newGame(start), now, true);
  assert.equal(after.recap?.elapsedMs, MAX_AWAY_MS);
  assert.equal(after.cycle, MAX_AWAY_MS / CYCLE_MS);
  assert.equal(after.processedAt, now - 5_000);
  assert.equal(advanceGame(after, now, true), after);
});

test('purchase, placement, swapping and storage preserve ownership and balance', () => {
  const initial = newGame(start);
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
  const initial = { ...newGame(start), coins: 100 };
  assert.equal(applyAction(initial, { type: 'buy', item: 'steps' }), initial);
  const petted = applyAction(initial, { type: 'care', cat: 'nina', activity: 'pet' }, start);
  assert.equal(petted.album.bond, start);
  assert.equal(houseProgress(petted).level, 1);
  const found = advanceGame(petted, start + CYCLE_MS);
  assert.equal(houseProgress(found).level, 2);
  const bought = applyAction(found, { type: 'buy', item: 'steps' });
  assert.ok(bought.owned.includes('steps'));
  assert.equal(bought.coins, found.coins - 50);
});

test('training requires a placed favorite and shares a cooldown with petting', () => {
  const initial = newGame(start);
  const practice = { type: 'care', cat: 'canela', activity: 'practice', item: 'scratcher' } as const;
  const stored = applyAction(initial, { type: 'store', item: 'scratcher' });
  assert.equal(applyAction(stored, practice, start), stored);
  assert.equal(applyAction(initial, { ...practice, item: 'pillow' }, start), initial);
  const trained = applyAction(initial, practice, start);
  assert.equal(trained.attributes.canela, 6);
  const pet = { type: 'care', cat: 'canela', activity: 'pet' } as const;
  assert.equal(applyAction(trained, pet, start + CARE_MS - 1), trained);
  const petted = applyAction(trained, pet, start + CARE_MS);
  assert.equal(catProgress(petted.attributes.canela ?? 0).level, 2);
});

test('a mastered favorite pays extra coins while other activities earn the normal rate', () => {
  const initial = {
    ...newGame(start),
    attributes: { canela: 25, nina: 1 },
    album: { home: start, high: start, play: start },
    layout: { back: 'scratcher', left: 'pillow', right: 'toy' } as const,
  };
  const advanced = advanceGame(initial, start + 3 * CYCLE_MS);
  assert.equal(advanced.coins, initial.coins + 8);
});

test('matching furniture attracts visitors offline and adoption checks house capacity', () => {
  const initial = newGame(start);
  const wrong = advanceGame({ ...initial, layout: { middle: 'tunnel' } }, start + 3 * CYCLE_MS, true);
  assert.deepEqual(wrong.visitors, []);
  const attracted = advanceGame({
    ...initial,
    layout: { window: 'grass', quiet: 'tunnel', middle: 'toy' },
  }, start + 3 * CYCLE_MS, true);
  assert.ok(attracted.visitors.includes('eclipse'));
  assert.ok(attracted.visitors.includes('pingo'));
  assert.ok(attracted.recap?.visitors?.includes('eclipse'));
  const adopted = applyAction(attracted, { type: 'adopt', cat: 'eclipse' });
  assert.ok(adopted.residents.includes('eclipse'));
  assert.equal(adopted.attributes.eclipse, 1);
  assert.ok(adopted.visitors.includes('pingo'));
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
  assert.equal(migrated.version, 3);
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
  assert.equal(migrated.version, 3);
  assert.deepEqual(migrated.residents, old.residents);
  assert.deepEqual(migrated.visitors, old.visitors);
  assert.deepEqual(migrated.attributes, old.attributes);
  assert.deepEqual(migrated.lastCare, old.lastCare);
  assert.deepEqual(migrated.affection, {});
});

test('manual affection reveals the favorites gradually without idle cycles earning affection', () => {
  const initial = newGame(start);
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
  const third = applyAction(offline, pet, start + 8 * CYCLE_MS);
  const fourth = applyAction(third, pet, start + 8 * CYCLE_MS + CARE_MS);
  assert.deepEqual(knownFavorites(fourth, 'canela'), ['scratcher', 'steps']);
});

test('experiments require a placed object and award XP only when the cat likes it', () => {
  const initial = newGame(start);
  const experiment = { type: 'care', cat: 'canela', activity: 'explore' } as const;
  assert.equal(applyAction(initial, { ...experiment, item: 'toy' }, start), initial);
  const neutral = applyAction(initial, { ...experiment, item: 'pillow' }, start);
  assert.equal(neutral.affection.canela, 1);
  assert.equal(neutral.attributes.canela, initial.attributes.canela);
  assert.equal(applyAction(neutral, { ...experiment, item: 'scratcher' }, start), neutral);
  const favorite = applyAction(neutral, { ...experiment, item: 'scratcher' }, start + CARE_MS);
  assert.equal(favorite.affection.canela, 3);
  assert.equal(favorite.attributes.canela, 6);
});

test('a bonded cat unlocks one distinct album reward at affection level four', () => {
  let game = newGame(start);
  const record = { type: 'care', cat: 'nina', activity: 'memory' } as const;
  assert.equal(applyAction(game, record), game);
  for (let step = 0; step < 6; step++) {
    game = applyAction(game, { type: 'care', cat: 'nina', activity: 'pet' }, start + step * CARE_MS);
  }
  assert.equal(affectionProgress(game, 'nina').level, 4);
  const recorded = applyAction(game, record, start + 5 * CARE_MS);
  assert.equal(recorded.album[memoryFor('nina')], start + 5 * CARE_MS);
  assert.equal(recorded.album[memoryFor('canela')], undefined);
  assert.equal(recorded.coins, game.coins + 12);
  assert.equal(applyAction(recorded, record), recorded);
});
