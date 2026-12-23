import type { villageLights } from './villageLights.ts';
import * as T from 'three';
import { bounds, type estatePlan } from './estatePlans.ts';
import type { Models } from './houseModels.ts';

export function buildChristmasVillage(m: Models, g: T.Group, plan: ReturnType<typeof estatePlan>, bulb: ReturnType<typeof villageLights>['bulb']) {
  const box = m.box.bind(m, g), orb = m.orb.bind(m, g), disc = m.disc.bind(m, g);
  const snow = '#fff7e8', gold = '#ffc55d', red = '#b6373e', wood = '#7f4938', pine = '#225849';
  const cone = m.trackGeometry(new T.ConeGeometry(1, 1, 14));
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? .44 : 1;
    if (!i) star.moveTo(0, 1);
    else star.lineTo(r * Math.sin(a), r * Math.cos(a));
  }
  star.closePath();
  const starShape = m.trackGeometry(new T.ExtrudeGeometry(star, { depth: .14, bevelSize: .03, bevelThickness: .03 }));
  function gildedStar(x: number, y: number, z: number, size: number) {
    bulb(x, y, z + .12, size * 2.6, '#ffcf62');
    box(gold, x, y, z, size, size, size).geometry = starShape;
  }

  // Snow-capped gables and a clock tower above the central hall.
  for (const x of plan.facades) {
    const peak = x === 0 ? 5.65 : 4.85;
    const slope = (peak - 2.85) / 4;
    const paint = x === 0 ? red : x < 0 ? pine : '#4e6682';
    const wall = new T.Shape();
    wall.moveTo(-4, 0); wall.lineTo(4, 0); wall.lineTo(0, peak - 2.85); wall.closePath();
    box(paint, x, 2.85, -10.65, 1, 1, 1).geometry =
      m.trackGeometry(new T.ExtrudeGeometry(wall, { depth: .96, bevelEnabled: false }));
    for (const side of [-1, 1]) {
      const angle = -side * Math.atan(slope);
      for (const [i, color] of [wood, snow].entries()) {
        box(color, x + side * 2.05, peak - slope * 2.05 + i * .19, -10.15,
          4.65 / Math.cos(angle), .24, 2.1).rotation.z = angle;
      }
      for (let i = 1; i <= 5; i++) {
        const dx = .76 * i;
        bulb(x + side * dx, peak - slope * dx - .14, -9.02, .82,
          ['#ffb64e', '#ff5b48', '#8bffdc', '#ffe8ac'][i % 4], i * 1.42 + side + (x + 10) * .19);
        orb(i % 2 ? gold : snow, x + side * dx, peak - slope * dx - .14, -9.09, .085, .115, .085);
      }
      const post = x + side * 3.66;
      for (let i = 0; i < 8; i++) disc(i % 2 ? snow : red, post, .18 + i * .34, -9.94, .14, .35);
    }
    if (x === 0) {
      disc(snow, x, 4.05, -9.56, .67, .16).rotation.x = Math.PI / 2;
      m.ring(g, gold, .68, .085, x, 4.05, -9.44);
      box(wood, x, 4.29, -9.41, .075, .5, .07);
      box(wood, x + .15, 4.16, -9.4, .42, .08, .07).rotation.z = .6;
      gildedStar(x, peak + .83, -9.2, .54);
    } else {
      gildedStar(x, 3.65, -9.42, .51);
      const cx = x + Math.sign(x) * 2.63;
      box('#964b3d', cx, 4.42, -10.55, .76, 1.95, .76);
      box(snow, cx, 5.42, -10.55, .98, .23, .98);
    }
  }

  // The breaks in the icy channel are the four crossing points in the plan.
  box('#70abc5', 0, .025, 0, 30, .055, 1.8, true);
  for (const bank of plan.obstacles.filter(b => b.z === 0)) {
    for (const side of [-1, 1]) {
      box('#f1f8ff', bank.x, .09, side * .92, bank.halfWidth * 2, .18, .28);
      for (let i = -1; i <= 1; i++) {
        orb('#b6dfed', bank.x + i * .89, .061, side * (.5 + i * .16), .29, .012, .075);
      }
    }
  }
  for (const rect of plan.bridges) {
    const { x, halfWidth: w } = bounds(rect);
    for (let i = -3; i <= 3; i++) {
      box(i % 2 ? '#ba7551' : '#cc8959', x, .06, i * .32, 2 * w, .12, .3, true);
    }
    for (const side of [-1, 1]) {
      const px = x + side * w;
      box(red, px, .6, 0, .14, .15, 2.22);
      for (const z of [-1, 1]) {
        disc(wood, px, .39, z, .11, .86);
        bulb(px, .92, z, .78, '#ffd78a');
        orb(gold, px, .87, z, .145, .15, .145);
      }
    }
  }

  // A circular paved square surrounds the spruce.
  for (const [i, color] of ['#96b6cf', snow, '#b0c9da'].entries()) {
    disc(color, 0, .016 + i * .015, 5, 3.08 - i * .17, .02);
  }
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    box(snow, 2.38 * Math.sin(a), .064, 5 + 2.38 * Math.cos(a), .22, .02, .22).rotation.y = a + Math.PI / 4;
  }
  disc(wood, 0, .5, 5, .24, 1.2);
  for (let tier = 0; tier < 4; tier++) {
    const r = 1.73 - tier * .32, y = 1.97 + tier * .88;
    const branch = box([pine, '#276554', '#307962', '#49866a'][tier], 0, y, 5, r, 2.28, r);
    branch.geometry = cone;
    const cord: [number, number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const a = i * Math.PI / 12;
      const drop = .18 * Math.sin(a * 3) ** 2;
      const radius = r * (.75 + drop / 2.28) + .03;
      const point: [number, number, number] = [radius * Math.cos(a), y - .57 - drop, 5 + radius * Math.sin(a)];
      cord.push(point);
      if (i % 2 === 0 && (tier < 3 || i % 4 === 0)) bulb(point[0], point[1], point[2] + .13, .63 - tier * .055,
        ['#ffd269', '#ff4b3e', '#82ffc7', '#ffdf95', '#87caff'][(i + tier) % 5], i * 1.37 + tier * 2.3);
      if (i % 2) orb([red, gold, snow][(i + tier) % 3], ...point, .126, .14, .126);
    }
    m.tube(g, gold, cord, .025);
  }
  gildedStar(0, 5.97, 5, .56);
  for (const [x, z, h, color] of [[-1.1, 5.92, .58, red], [-.36, 6.2, .46, '#518395'],
    [.42, 6.1, .76, red], [1.1, 5.73, .49, pine]] as const) {
    box(color, x, h / 2 + .07, z, .7, h, .56);
    box(gold, x, h / 2 + .07, z, .115, h + .025, .59);
    box(gold, x, h + .09, z, .72, .055, .12);
    for (const side of [-1, 1]) orb(gold, x + side * .1, h + .17, z, .13, .085, .07).rotation.z = side * .5;
  }

  // Paving and paw prints sit below furniture and do not obstruct walking.
  const pavers: Array<[number, number, number, number, number, number]> = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const angle = i / 11 * Math.PI / 2;
      const x = side * (3 + 7 * Math.sin(angle)), z = 1.52 + 6.12 * Math.cos(angle);
      pavers.push([x, .009, z, .78, .018, .62]);
      pavers.push([x - side * .62 * Math.sin(angle), .009, z - .63 * Math.cos(angle), .64, .018, .55]);
    }
    for (let i = 0; i < 7; i++) {
      const x = side * (3.2 + i * .76), z = 1.65 + .22 * (i % 2) + .17 * i;
      disc('#97b3c9', x, .014, z, .135, .018, .11);
      for (const offset of [-1, 0, 1]) disc('#97b3c9', x + side * (.19 - .05 * Math.abs(offset)), .014, z + .135 * offset, .053, .018);
    }
    for (const x of [side * 6, side * 13.9]) {
      disc(wood, x, .45, 10.49, .11, 1.46);
      disc(pine, x, 1.17, 10.49, .31, .14);
      bulb(x, 1.56, 10.74, 1.55, '#ffc15b');
      box('#ffcb70', x, 1.56, 10.49, .43, .68, .43);
      m.ear(g, red, x, 2.08, 10.49, .47, .43, .47).rotation.y = Math.PI / 4;
      orb(gold, x, 2.36, 10.49, .095, .095, .095);
    }
  }
  m.instanced(g, '#c4d5e0', pavers);

  // Snowmen mark both ends of the promenade, outside the navigation grid.
  for (const side of [-1, 1]) {
    const x = side * 15.8;
    for (const z of [-7, -3, 3, 8]) m.plant(g, 'pine', x, -.48, z, 3.45, z === -7 ? 5.4 : 3.2);
    orb(snow, x, .41, .1, .79, .91, .79);
    orb(snow, x, 1.65, .1, .59, .6, .59);
    disc(red, x, 1.2, .1, .56, .19);
    disc('#39475e', x, 2.16, .1, .72, .12);
    disc('#39475e', x, 2.47, .1, .47, .61);
    disc(red, x, 2.29, .1, .48, .14);
    for (const dx of [-.21, .21]) orb(wood, x + dx, 1.78, .64, .065, .065, .065);
    orb('#ed8a36', x, 1.6, .77, .09, .09, .25);
  }
}
