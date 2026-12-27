import { christmasItems, initialDecor, readDecor } from './christmasFurniture.ts';
import { christmasActive, nextChristmasChange, sceneryTime } from './christmasCats.ts';
import { catIds } from './catalog.ts';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { bayTracks, backgroundTracks, shuffledChristmasTracks, tracksForProperty } from './music.ts';

const read = (path: string) => readFileSync(path, 'utf8');
const files = (dir: string) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).map(name => name.replaceAll('\\', '/'));
const sources = files('src').filter(name => /\.(tsx?|css)$/.test(name) && !name.endsWith('.test.ts'));
const code = sources.map(name => read('src/' + name)).join('\n');
const inventory = read('MAPA-ARTES-2D.md').split('<!-- fim do inventário ativo -->')[0];

test('a caminhada sincroniza a cabeça, as patas e a cauda no mapa e na tela ligada', async t => {
  // Substitute image URLs for Vite's asset imports when running in Node.
  const assets = registerHooks({
    load(url, context, next) {
      if (!/\.(webp|png)$/.test(url)) return next(url, context);
      return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(url)}` };
    },
  });
  t.after(() => assets.deregister());
  const { catPoseStyle } = await import('./catArt.ts');
  let now = 0;
  t.mock.method(Date, 'now', () => now);
  const outfits = [
    [1, 1, 'virada/'], [2, 9, 'carnaval/'], [3, 28, 'pascoa/'], [5, 1, ''],
    [6, 15, 'junina/'], [10, 20, 'halloween/'], [12, 20, 'natal/'],
  ] as const;
  for (const [month, day, folder] of outfits) {
    now = +new Date(2027, month - 1, day);
    for (const [index, id] of catIds.entries()) {
      const cycle = catPoseStyle(id, 'walk');
      assert.ok('--stride-1' in cycle);
      const positions = [cycle.backgroundPosition, cycle['--stride-1'], cycle['--stride-2'], cycle['--stride-3']];
      assert.deepEqual(positions, [0, 1, 2, 3].map(i => catPoseStyle(id, 'walk', i).backgroundPosition));
      assert.equal(new Set(positions).size, 4);
      assert.equal(cycle.backgroundSize, '800% 800%, 400% 600%, 800% 800%, 400% 800%');
      assert.ok(cycle.backgroundImage?.includes(`/assets/${folder}balanco-caminhada.webp"`));
      assert.ok(cycle.backgroundImage?.endsWith('/caudas-caminhada.webp")'));
      const column = index % 4;
      const row = Math.floor(index / 4);
      const body = (y: number) => `${column / 3 * 100}% ${(row + y) / 5 * 100}%`;
      const paws = (x: number, y: number) => `${x / 7 * 100}% ${(row + y) / 7 * 100}%`;
      const tail = (y: number) => `${column / 3 * 100}% ${(row + y) / 7 * 100}%`;
      const phases = [[0, 4, 0], [2, 6, 2], [4, 0, 0], [6, 2, 4]];
      assert.deepEqual(positions, phases.map(([near, far, head]) =>
        [paws(column, near), body(head), paws(column + 4, far), tail(near)].join(', ')));
      assert.ok(!catPoseStyle(id, 'sit').backgroundImage?.includes('-caminhada.webp'));
      assert.equal(catPoseStyle(id, 'walk', 4).backgroundPosition, positions[0]);
      assert.equal(catPoseStyle(id, 'walk', -1).backgroundPosition, positions[3]);
    }
  }
});

test('cada pintura, ícone e modelo em uso tem entrada própria no inventário', () => {
  const actual = new Set<string>();
  const extensions = /\.(?:png|webp|jpe?g|avif|gif|svg|glb)$/i;
  for (const file of files('src/assets')) {
    if (extensions.test(file) && code.includes('assets/' + file)) actual.add('src/assets/' + file);
  }
  for (const file of files('public')) {
    if (extensions.test(file)) actual.add('public/' + file);
  }

  const documented = new Set<string>();
  for (const [, file] of inventory.matchAll(/(?:\(|`)((?:src\/assets|public)\/[\w./-]+)(?:\)|`)/g)) {
    if (extensions.test(file)) documented.add(file);
  }
  assert.deepEqual([...actual].sort(), [...documented].sort(), 'Confira os arquivos ativos e os estudos em MAPA-ARTES-2D.md');
});

test('cada faixa de música tem uma capa própria cadastrada', () => {
  const tracks = files('public/bgm').filter(name => /\.mp[34]$/i.test(name)).map(name => '/bgm/' + name);
  assert.deepEqual(backgroundTracks.map(track => track.src).sort(), tracks.sort());
  assert.equal(new Set(backgroundTracks.map(track => track.cover)).size, tracks.length);
  for (const track of backgroundTracks) assert.ok(existsSync(new URL(track.cover)), track.title);
});

test('as pinturas de Natal ficam ativas de 1 a 25 de dezembro todos os anos desde 2026 no horário local', () => {
  const start = +new Date(2026, 11, 1);
  const end = +new Date(2026, 11, 26);
  assert.equal(christmasActive(start - 1), false);
  assert.equal(nextChristmasChange(start - 1), start);
  assert.equal(christmasActive(start), true);
  assert.equal(nextChristmasChange(start), end);
  assert.equal(christmasActive(end - 1), true);
  assert.equal(christmasActive(end), false);
  assert.equal(nextChristmasChange(end), +new Date(2027, 11, 1));
  assert.equal(christmasActive(+new Date(2027, 11, 25)), true);
});

test('as cinco faixas de Natal ficam separadas das playlists regulares', () => {
  const seasonal = shuffledChristmasTracks();
  assert.equal(new Set(seasonal.map(track => track.src)).size, 5);
  for (const property of ['home', 'snow', 'tree', 'moon', 'glass', 'village', 'island'] as const) {
    assert.ok(tracksForProperty(property).every(track => !seasonal.includes(track) && !bayTracks.includes(track)));
  }
});

test('a vila mantém luz de noite até o fim do Natal e depois retoma o horário local', () => {
  for (const hour of [0, 6, 12, 18, 23]) {
    const now = +new Date(2026, 11, 25, hour, 59);
    assert.equal(new Date(sceneryTime(now, christmasActive(now))).getHours(), 21);
  }
  const morning = +new Date(2026, 11, 26, 9, 30);
  assert.equal(sceneryTime(morning, christmasActive(morning)), morning);
});

test('o inventário de Natal só aceita itens da coleção e não repete objetos', () => {
  assert.equal(christmasItems.length, 8);
  assert.deepEqual(Object.values(initialDecor.layout).sort(), [...christmasItems].sort());
  assert.deepEqual(readDecor(JSON.stringify(initialDecor)), initialDecor);
  assert.deepEqual(readDecor(JSON.stringify({
    layout: { window: 'rug', left: 'bench', right: 'bench', nowhere: 'toy' },
    rotations: { bench: 2, rug: 1 },
  })), { layout: { left: 'bench' }, rotations: { bench: 2 } });
  assert.deepEqual(readDecor('{"layout":{}}').layout, {});
});
