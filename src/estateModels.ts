import * as T from 'three';
import { areas, estateFeatures, houseWalls, type HouseFeatureId } from './house.ts';
import type { Models } from './houseModels.ts';
import type { PropertyId } from './properties.ts';

export function elevation(id: PropertyId, z: number) {
  const rise = id === 'tree' ? 1.45 : id === 'village' ? .88 : 0;
  return rise * T.MathUtils.clamp((1 - z) / 2, 0, 1);
}

export function makeEstate(m: Models, id: Exclude<PropertyId, 'home'>) {
  const g = new T.Group();
  const tree = id === 'tree', moon = id === 'moon', sea = id === 'island', town = id === 'village';
  const rise = elevation(id, -2);
  const timber = moon ? '#773f49' : tree ? '#834e32' : sea ? '#477e92' : '#a05a3c';
  const trim = moon ? '#37334e' : sea ? '#286697' : tree ? '#638543' : '#c25533';
  const cream = '#fff0cb', gold = '#ffbd54';
  const box = m.box.bind(m, g), orb = m.orb.bind(m, g), disc = m.disc.bind(m, g);
  const water = sea ? '#4dbecd' : moon ? '#526b99' : '#62abc0';
  const featureReact: Partial<Record<HouseFeatureId, (t: number, active: boolean) => void>> = {};
  g.userData.featureReact = featureReact;
  const base = sea || moon ? water : tree ? '#68844b' : '#bc8760';
  box(base, 0, -1.03, 0, 19.6, .68, 17.6);
  if (sea || moon) box(water, 0, -.59, 0, 19.55, .22, 17.55);
  const boards: [number, number, number, number, number, number][] = [];
  for (const room of Object.values(areas)) {
    const x = room.x + Math.sign(room.x) * .21, z = room.z + Math.sign(room.z) * .5;
    const y = elevation(id, z);
    const outside = x > 0 && z > 0;
    const floor = outside ? (tree ? '#98b860' : sea ? '#f3da99' : moon ? '#abc085' : '#deb290')
      : moon ? '#d6ba96' : sea ? '#fff0ce' : tree ? '#df9e60' : '#efb67d';
    box(timber, x, y - .24, z, 7.64, .42, 6.08);
    box(floor, x, y - .08, z, 7.6, .15, 6.04);
    if (!outside || town) {
      const cols = town ? 10 : moon ? 4 : 2;
      const rows = moon ? 3 : 12;
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        if (town && (i + j) % 2) continue;
        boards.push([x + ((j + .5) / cols - .5) * 7.56,  y, z + ((i + .5) / rows - .5) * 6, 7.56 / cols - .035, .018, 6 / rows - .035]);
      }
    }
    for (const dx of [-3.4, 3.4]) for (const dz of [-2.65, 2.65])
      disc(timber, x + dx, (y - .8) / 2, z + dz, .17, y + .8);
    if (!outside) {
      disc(trim, x, y + .019, z, 1.35, .03, .88);
      disc(moon ? '#ce797e' : '#ffdb98', x, y + .038, z, 1.22, .018, .76);
      disc(trim, x, y + .051, z, .28, .016);
    }
  }
  m.instanced(g, moon ? '#e6d7ab' : town ? '#f2cb99' : sea ? '#f6e5c7' : '#e9b475', boards);
  // The four crossings align with the openings in the navigation grid.
  for (const x of [-2.95, 2.95]) {
    for (let i = 0; i < 9; i++) {
      const z = (i - 4) * .225;
      box(moon ? '#b43e39' : timber, x, elevation(id, z) - .06, z, 2.76, .14, .219).rotation.x = Math.atan(rise / 2);
    }
    for (const dx of [-1.35, 1.35]) {
      for (const z of [-1, 1]) disc(timber, x + dx, elevation(id, z) + .32, z, .075, .7);
      m.tube(g, moon ? '#e85842' : '#f4cf91', [[x + dx, rise + .62, -1], [x + dx, rise / 2 + (moon ? .8 : .4), 0], [x + dx, .62, 1]], .055);
    }
  }
  for (const z of [-3.58, 3.58]) for (let i = -2; i <= 2; i++)
    box(timber, i * .18, elevation(id, z) - .05, z, .17, .11, 1.78);
  for (const wall of houseWalls) {
    if (wall.z === 0 && wall.halfDepth < 1) {
      for (const z of [-1, 1]) box(timber, wall.x, elevation(id, z) + .1, z, wall.halfWidth * 2, .21, .12);
    } else {
      for (const x of [-.4, .4]) for (const side of [-1, 1]) {
        const end = Math.abs(wall.z) + wall.halfDepth;
        const start = Math.max(1, Math.abs(wall.z) - wall.halfDepth);
        if (wall.z && Math.sign(wall.z) !== side) continue;
        box(timber, x, (side < 0 ? rise : 0) + .1, side * (start + end) / 2, .12, .2, end - start);
      }
    }
  }

  function facade(x: number, z: number, side: boolean, paint: string) {
    const wall = new T.Group();
    wall.position.set(x, elevation(id, z), z);
    if (side) wall.rotation.y = Math.PI / 2;
    g.add(wall);
    const b = m.box.bind(m, wall);
    const w = side ? 6 : 7.5;
    b(paint, 0, 1.32, 0, w, 2.65, .24);
    for (const dx of [-1.65, 1.65]) {
      b(timber, dx, 1.37, .14, 1.75, 1.63, .09);
      b(moon ? gold : '#a6d7de', dx, 1.37, .21, 1.55, 1.42, .07);
      for (const d of [-.42, 0, .42]) b(cream, dx + d, 1.37, .26, .05, 1.43, .05);
      b(cream, dx, 1.36, .26, 1.58, .055, .06);
      b(timber, dx, .6, .28, 1.93, .13, .37);
    }
    for (const dx of [-w / 2, 0, w / 2]) b(timber, dx, 1.35, .15, .17, 2.8, .21);
    b(trim, 0, 2.78, 0, w + .56, .2, 1.4).rotation.x = .28;
    for (let i = 0; i < 16; i++) {
      const dx = (i - 7.5) * w / 16;
      b(town && side && i % 2 ? cream : trim, dx, 2.9, 0, w / 16 - .015, .14, 1.48).rotation.x = .28;
    }
    for (const dx of [-2.7, 2.7]) {
      b(timber, dx, 2.34, .49, .045, .54, .045);
      m.orb(wall, gold, dx, 2.03, .49, .2, .3, .2);
    }
  }
  facade(-4.2, -7.15, false, town ? '#efa53c' : sea ? '#faf8e5' : tree ? '#ad7346' : '#e9b89b');
  facade(4.2, -7.15, false, town ? '#5c9ebe' : sea ? '#f7f6ea' : tree ? '#bc8652' : '#c796a0');
  if (!sea) facade(-8.12, 4, true, town ? '#e57a62' : tree ? '#ab7749' : '#d4a5a4');

  function crown(x: number, z: number, h: number, size: number) {
    disc(timber, x, (h - .75) / 2, z, size * .23, h + .75);
    const leaves = moon ? ['#ea91b1', '#ffcbcf', '#c46699'] : ['#759e46', '#aac95e', '#498258'];
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      orb(leaves[i % 3], x + Math.sin(a) * size * .59, h + i * .12, z + Math.cos(a) * size * .57, size * .78, size * .55, size * .75);
    }
  }
  if (tree) {
    crown(-7.6, -6.9, 4.8, 2.55);
    crown(-8.55, -.9, 3.2, 1.48);
    crown(6.8, -7.5, 4, 1.4);
    disc(timber, -7.55, 1.85, -7.4, 1.2, 5.25);
    for (const x of [-8.72, -7.9, -6.94]) {
      m.tube(g, timber, [[-7.55, 2.8, -7.4], [x, 3.92, -7.5], [x + .55, 4.95, -7.14]], .28);
    }
    for (const x of [8.25, 8.82, 9.39]) {
      orb('#688866', x, .42, -1.7, .72, 1.36, .87);
      m.tube(g, x === 8.82 ? '#bbf5ee' : '#66c8d3', [[x, 1.85, -1.72], [x, 1.56, -.94], [x, -.39, -.31]], .25);
    }
    orb(water, 8.74, -.54, .31, 1.1, .16, 1.56);
    const foam = Array.from({ length: 7 }, (_, i) => orb('#c7f8ee', 8.15 + i * .2, -.32, -.1, .22, .16, .23));
    g.userData.waves = (t: number) => foam.forEach((bubble, i) => {
      bubble.position.y = -.31 + .09 * Math.sin(t * 4 + i * 2);
      bubble.position.z = -.08 + .17 * Math.cos(t * 3 + i);
    });
    for (const x of [-6, -5.55, -2, 2, 5.8]) {
      m.tube(g, '#638546', [[x, 4.25, -6.55], [x + .16, 3.72, -6.48], [x, 3.2, -6.45]], .036);
      for (let i = 0; i < 4; i++) orb('#91be53', x + (i % 2) * .21, 4 - i * .24, -6.44, .13, .18, .09);
    }
  } else if (sea) {
    for (let i = 0; i < 9; i++) box('#b58350', -8.72, -.08, -4.94 + i * .57, 1.56, .16, .54);
    for (const z of [-4.9, -2.8, -.4]) disc(timber, -9.42, -.06, z, .1, 1.02);
    for (const x of [-7.4, -6.91, -6.42, -5.93, -5.44, -4.95]) {
      box(x === -7.4 || x === -6.42 || x === -5.44 ? trim : cream, x, 2.45, -6.54, .49, .13, 1.38).rotation.x = .3;
    }
    for (const [x, z] of [[-8.4, 5.5], [-8.55, 2], [8.6, -4]]) {
      disc('#cc9860', x, .93, z, .16, 2.9);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        orb(i % 2 ? '#5a9953' : '#95b955', x + Math.sin(a) * .72, 2.42, z + Math.cos(a) * .72, .29, .14, .98).rotation.set(.32, a, 0, 'YXZ');
      }
    }
    for (let i = 0; i < 6; i++) disc(i % 2 ? '#cf5340' : cream, -8.57, i * .68, -6.35, .98 - i * .084, .7);
    disc(trim, -8.57, 3.83, -6.35, .87, .18);
    disc(gold, -8.57, 4.25, -6.35, .48, .7);
    m.ear(g, '#d94e3c', -8.57, 4.87, -6.35, .99, .68, .99);
    const waves = Array.from({ length: 24 }, (_, i) => orb('#cef5e4', -8.6 + (i % 12) * 1.53, -.46, i < 12 ? 7.6 : 8.24, .48, .04, .055));
    g.userData.waves = (t: number) => waves.forEach((wave, i) => {
      wave.position.z = (i < 12 ? 7.6 : 8.24) + Math.sin(t * 1.3 + i) * .28;
      wave.scale.x = .38 + .2 * Math.cos(t + i);
    });
  } else if (moon) {
    const moonLight = new T.Mesh(m.trackGeometry(new T.SphereGeometry(.96, 24, 16)),
      m.trackMaterial(new T.MeshBasicMaterial({ color: '#ffe8b1' })));
    moonLight.position.set(-4.5, 4.35, -7.88);
    g.add(moonLight);
    for (let i = 0; i < 9; i++) {
      const x = -7.4 + i * 1.85;
      disc('#64845d', x, -.44, 8.03, .42, .04, .29);
      orb('#ffb1be', x, -.33, 8.03, .13, .11, .13);
    }
    crown(-8.25, -5.4, 3.28, 2.05);
    crown(8.5, -5.9, 2.9, 1.5);
    for (const x of [1.5, 6.6]) {
      for (const dx of [-.84, .84]) disc('#b63a34', x + dx, .85, 7.25, .105, 2.35);
      box('#d65844', x, 1.66, 7.25, 2.27, .15, .2);
      box(trim, x, 2.11, 7.25, 2.67, .23, .37);
      orb(gold, x, 1.39, 7.25, .2, .28, .2);
    }
  } else {
    // Café counter along the open side of the plaza.
    box('#8c5342', -6.25, .14, 7.64, 3.1, 1.56, .88);
    box(cream, -6.25, .96, 7.64, 3.28, .12, .98);
    for (const x of [-7.72, -4.78]) disc(timber, x, 1.05, 7.92, .065, 2.38);
    for (let i = 0; i < 10; i++) {
      const x = -7.78 + i * .34;
      box(i % 2 ? cream : '#e49a36', x, 2.16, 7.69, .34, .11, 1.33).rotation.x = .27;
      orb(i % 2 ? cream : '#e49a36', x, 1.95, 8.31, .17, .17, .09);
    }
    for (const x of [-7.13, -6.25, -5.37]) {
      disc('#ba794c', x, 1.06, 7.7, .3, .08);
      orb('#ffce7f', x, 1.18, 7.7, .25, .13, .17);
    }
    crown(-8.6, -4, 3.5, 1.3);
    for (const x of [-7, -2, 2, 7]) {
      disc(timber, x, .45, 7.39, .072, 2.4);
      orb(gold, x, 1.68, 7.39, .16, .24, .16);
    }
    for (const x of [-4.5, 4.5]) {
      m.tube(g, timber, [[x - 2.5, 1.6, 7.4], [x, 1.12, 7.4], [x + 2.5, 1.6, 7.4]], .022);
      for (let i = -5; i <= 5; i++) m.ear(g, ['#e25f48', cream, '#3796a7'][(i + 5) % 3], x + i * .44, .96 + .015 * i * i, 7.4, .21, .35, .05).rotation.z = Math.PI;
    }
  }
  for (let i = 0; i < 18; i++) {
    const x = -8.7 + i * 1.02, z = 7.52 + Math.sin(i) * .29;
    if (town && x < -4) continue;
    orb(sea ? '#f5db93' : '#6a9950', x, -.32, z, .65, .49, .52);
    orb(sea ? cream : i % 2 ? '#ef86a2' : gold, x, .14, z, .16, .12, .16);
  }

  const { flowerbed: f, pond: p } = estateFeatures;
  const cluster = new T.Group();
  cluster.position.set(f.x, 0, f.z);
  g.add(cluster);
  if (town) box(timber, f.x, .24, f.z, 1.43, .48, .95);
  for (let i = 0; i < 5; i++) {
    const x = (i % 3 - 1) * .4, z = Math.floor(i / 3) * .42 - .18;
    if (tree) m.disc(cluster, cream, x, .21, z, .09, .42);
    m.orb(cluster, tree ? '#df553a' : sea ? '#ffd5ac' : moon ? '#ffa5c4' : '#eda146', x, town ? .58 : tree ? .43 : .18, z, .21, .15, town ? .23 : .19);
    if (tree || moon) m.orb(cluster, cream, x, tree ? .56 : .32, z, .065, .045, .06);
  }
  featureReact.flowerbed = (t, active) => { cluster.rotation.y = active ? Math.sin(6 * t) * .21 : 0; };
  disc(town ? cream : '#817465', p.x, .09, p.z, .81, .18, .53);
  disc(water, p.x, .19, p.z, .72, .06, .45);
  if (town || tree) {
    disc(town ? cream : '#788773', p.x, .44, p.z - .16, .17, .8);
    disc(town ? cream : '#788773', p.x, .82, p.z - .16, .39, .1);
    for (const dx of [-.32, .32]) m.tube(g, '#9ae1ec', [[p.x, .85, p.z - .16], [p.x + dx, .95, p.z], [p.x + dx * 1.45, .2, p.z + .1]], .063);
  }
  const drops = Array.from({ length: 9 }, (_, i) => orb(moon ? i % 2 ? '#ffacbf' : '#ffdae2' : '#c2f3fa', p.x, .3, p.z, .064, .055, .045));
  const fish = moon && orb('#ff843d', p.x, .235, p.z, .155, .045, .07);
  const sway = featureReact.flowerbed;
  featureReact.flowerbed = (t, active) => {
    sway(t, active);
    if (moon) drops.forEach((drop, i) => {
      const phase = (t * .28 + i / drops.length) % 1;
      drop.position.set(f.x + Math.sin(i * 13 + t) * (active ? .85 : .48), .23 + (1 - phase) * (active ? 2 : 1.2), f.z + Math.cos(i * 5) * .4);
    });
  };
  featureReact.pond = (t, active) => {
    g.userData.waves?.(t);
    if (fish) {
      const angle = t + (active ? .65 * Math.sin(4 * t) : 0);
      fish.position.set(p.x + .46 * Math.sin(angle), .235, p.z + .23 * Math.cos(angle));
      fish.rotation.y = angle;
      return;
    }
    drops.forEach((drop, i) => {
      const phase = (t * .92 + i / drops.length) % 1;
      const spread = active ? .68 : .48;
      drop.position.set(p.x + spread * Math.sin(i * 7), .23 + (active ? 1.24 : sea ? .32 : .73) * (sea ? phase : 1 - phase), p.z + .26 * Math.cos(i * 7));
    });
  };
  return g;
}
