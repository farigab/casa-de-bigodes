import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindMapGestures, maxZoom, minZoom, moveCamera } from './mapCamera.ts';

test('o arrasto acompanha o dedo mesmo com câmera inclinada e zoom', () => {
  const right = { x: .8, z: -.6 };
  const from = { x: 0, y: 0, distance: 0 };
  const result = moveCamera(from, { x: 60, y: -30, distance: 0 }, 2, .1, right, .5);
  const horizontal = result.dx * right.x + result.dz * right.z;
  const vertical = -result.dx * right.z + result.dz * right.x;
  assert.ok(Math.abs(horizontal + 3) < 1e-9);
  assert.ok(Math.abs(vertical - 3) < 1e-9);
  assert.equal(result.zoom, 2);
});

test('a pinça mantém o ponto sob os dedos ao ampliar, mover e reduzir', () => {
  const right = { x: 1, z: 0 };
  const start = { x: 80, y: -30, distance: 60 };
  const end = { x: 90, y: -20, distance: 120 };
  const offset = moveCamera(start, end, 1, .1, right, .5);
  assert.deepEqual(offset, { dx: 3.5, dz: -4, zoom: 2 });
  const back = moveCamera(end, start, offset.zoom, .1, right, .5);
  assert.deepEqual(back, { dx: -3.5, dz: 4, zoom: 1 });
  assert.equal(moveCamera(start, end, 2, .1, right, .5).zoom, maxZoom);
  assert.equal(moveCamera(end, start, 1, .1, right, .5).zoom, minZoom);
});

test('um toque preserva a seleção e a pinça cancela o arrasto de móvel sem saltar ao soltar', () => {
  const host = Object.assign(new EventTarget(), {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }),
    setPointerCapture: () => {},
  });
  const send = (type: string, pointerId: number, clientX: number) =>
    host.dispatchEvent(Object.assign(new Event(type), { pointerId, clientX, clientY: 100, button: 0 }));
  let cancels = 0;
  let furniture = false;
  const shifts: number[] = [];
  const dispose = bindMapGestures(host as unknown as HTMLElement, () => furniture, () => cancels++,
    (from, to) => shifts.push(to.x - from.x));
  send('pointerdown', 1, 30);
  send('pointermove', 1, 33);
  send('pointerup', 1, 33);
  assert.equal(cancels, 0);
  furniture = true;
  send('pointerdown', 2, 40);
  send('pointermove', 2, 50);
  assert.equal(cancels, 0);
  send('pointerdown', 3, 120);
  send('pointermove', 3, 150);
  send('pointerup', 3, 150);
  send('pointermove', 2, 70);
  send('pointercancel', 2, 70);
  assert.equal(cancels, 1);
  assert.deepEqual(shifts, [15, 20]);
  dispose();
});
