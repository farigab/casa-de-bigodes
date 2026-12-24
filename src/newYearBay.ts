import type { villageLights } from './villageLights.ts';
import * as T from 'three';
import { bounds, type estatePlan } from './estatePlans.ts';
import type { Models } from './houseModels.ts';

export function buildBay(m: Models, g: T.Group, plan: ReturnType<typeof estatePlan>, bulb: ReturnType<typeof villageLights>['bulb']) {
  const box = m.box.bind(m, g), orb = m.orb.bind(m, g), disc = m.disc.bind(m, g);
  const navy = '#223d68', cream = '#fff1d5', gold = '#ffcb60', wood = '#896445';
  box('#277198', 0, .025, 0, 30, .055, 1.8, true);
  for (const bank of plan.obstacles.filter(b => b.z === 0)) {
    for (const side of [-1, 1]) {
      box(cream, bank.x, .09, side * .92, bank.halfWidth * 2, .18, .28);
      for (let i = -1; i <= 1; i++) orb('#97dfde', bank.x + i * .85, .061, side * (.5 + i * .16), .28, .012, .05);
    }
  }
  for (const rect of plan.bridges) {
    const { x, halfWidth: w } = bounds(rect);
    for (let i = -3; i <= 3; i++) {
      box(i % 2 ? '#ba7551' : '#cc8959', x, .06, i * .32, 2 * w, .12, .3, true);
    }
    for (const side of [-1, 1]) {
      const px = x + side * w;
      box(navy, px, .6, 0, .14, .15, 2.22);
      for (const z of [-1, 1]) {
        disc(wood, px, .39, z, .11, .86);
        bulb(px, .92, z, .78, '#ffd78a');
        orb(gold, px, .87, z, .145, .15, .145);
      }
    }
  }

  // The lighthouse occupies the central plaza's existing exclusion zone.
  for (const [i, color] of [navy, gold, cream].entries()) disc(color, 0, .018 + i * .016, 5, 2.8 - i * .16, .02);
  for (let i = 0; i < 8; i++) {
    disc(i === 1 || i === 6 ? navy : cream, 0, .31 + i * .45, 5, 1.15 - i * .053, .46);
    if (i === 3 || i === 5) {
      box(navy, 0, .31 + i * .45, 5.96 - i * .04, .42, .58, .16);
      bulb(0, .31 + i * .45, 6.1 - i * .04, .85, '#ffc462');
    }
  }
  disc(navy, 0, 3.75, 5, 1.17, .2);
  disc(gold, 0, 4.36, 5, .74, 1.05);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const x = Math.cos(a), z = Math.sin(a);
    disc(navy, .79*x, 4.36, 5+.79*z, .04, 1.12);
    bulb(.81*x, 4.35, 5+.81*z, 1.72, '#ffdd80', a);
    bulb(2.5*x, .14, 5+2.5*z, .75, '#ffcf62', a);
  }
  disc(navy, 0, 4.94, 5, 1, .16);
  orb(navy, 0, 5, 5, .9, .66, .9);
  bulb(0, 5.72, 5, 1.2, '#fff0ba');
  for (const side of [-1, 1]) {
    for (const z of [-7, -2, 3, 8]) m.plant(g, 'palm', side * 15.8, -.45, z, -side * 3.6, 4.3);
    for (const x of [5, 10, 14]) {
      disc(navy, side*x, .42, 10.5, .13, 1.46);
      orb(cream, side*x, 1.36, 10.5, .25, .32, .25);
      bulb(side*x, 1.36, 10.7, 1.46, '#ffd781');
    }
    // Light trails above the waterfront, batched with the window lights.
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      for (let k = 1; k <= 5; k++) {
        bulb(side*9 + k*.43*Math.cos(a), 5.8+k*.45*Math.sin(a)-k*k*.028, -10, .36,
          i%2 ? '#ffce77' : '#acfaff', k*.38 + side);
      }
    }
  }
  const waves = Array.from({ length: 38 }, (_, i) =>
    orb('#97dedc', -15+i*.81, -.31, 10.76, .34, .025, .06));
  g.userData.waves = (t: number) => waves.forEach((wave, i) => {
    wave.position.z = 10.8 + Math.sin(t + i*.7)*.19;
  });
  for (const x of [-7.8, 7.8]) {
    orb(navy, x, -.12, 10.78, 1.26, .41, .5);
    orb(cream, x, .06, 10.78, 1.19, .27, .46);
    disc(wood, x, 1.29, 10.78, .05, 2.6);
    for (const side of [-1, 1]) {
      const sail = new T.Shape();
      sail.moveTo(0, 0);
      sail.lineTo(.98*side, 0);
      sail.lineTo(0, side === 1 ? 1.65 : 2);
      sail.closePath();
      const mesh = box(side === 1 ? '#e5ad51' : cream, x+.07*side, .45, 10.78, 1, 1, 1);
      mesh.geometry = m.trackGeometry(new T.ExtrudeGeometry(sail, { depth: .045, bevelEnabled: false }));
    }
    bulb(x, 2.62, 10.78, .84, '#fff4ab');
  }
  for (const x of plan.facades) {
    disc(navy, x, 3.06, -10.2, 2.18, .18);
    orb('#34618b', x, 3.12, -10.2, 2.05, 1.42, 2.05);
    orb(gold, x, 4.63, -10.2, .18, .23, .18);
    bulb(x, 4.77, -10.2, 1.2, '#ffd66c');
  }
}
