import { newYearActive } from './christmasCats.ts';
import * as T from 'three';
import type { Models } from './houseModels.ts';
import type { ChristmasItem } from './christmasFurniture.ts';

export function makeChristmasFurniture(id: ChristmasItem, m: Models) {
  const g = new T.Group();
  const box = m.box.bind(m, g), ball = m.orb.bind(m, g), disc = m.disc.bind(m, g);
  const bay = newYearActive();
  const pine = bay ? '#244569' : '#307056', red = bay ? '#23386c' : '#c43a41', cream = '#fff1d2', gold = '#ffbf50';
  let react: ((time: number, active: boolean) => void) | undefined;
  function bow(x: number, y: number, z: number, color: string) {
    for (const side of [-1, 1]) ball(color, x + side * .108, y, z, .12, .082, .05).rotation.z = side * .4;
    ball(gold, x, y, z + .04, .056, .061, .04);
  }
  switch (id) {
    case 'scratcher':
      disc(pine, 0, .09, 0, .57, .18);
      disc(gold, 0, .18, 0, .55, .03);
      for (let i = 0; i < 10; i++) disc(i % 2 ? red : cream, 0, .25 + i * .118, 0, .18, .12);
      disc(pine, 0, 1.42, 0, .5, .17);
      m.ring(g, gold, .45, .036, 0, 1.51, 0).rotation.x = Math.PI / 2;
      disc(gold, .38, 1.1, 0, .018, .55);
      ball(cream, .38, .78, 0, .14, .14, .14);
      bow(.38, .89, .07, red);
      break;
    case 'pillow':
      ball(red, 0, .135, 0, .68, .15, .52);
      m.ring(g, cream, .54, .074, 0, .213, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) box(gold, 0, .291, 0, .49, .018, .034).rotation.y = i * Math.PI / 3;
      bow(0, .15, .54, pine);
      break;
    case 'bed':
      if (bay) {
        ball(cream, 0, .08, 0, .62, .09, .53);
        for (let i = -5; i <= 5; i++) {
          const a = i * Math.PI / 7;
          disc(cream, .55*Math.sin(a), .47, -.55*Math.cos(a), .14, .94);
        }
        ball(red, 0, .95, 0, .72, .49, .72);
        disc(gold, 0, .93, 0, .74, .07);
        ball(gold, 0, 1.47, 0, .09, .09, .09);
        break;
      }
      box('#a95a2f', 0, .48, -.47, 1.24, .94, .14);
      ball(cream, 0, .08, 0, .62, .09, .53);
      for (const s of [-1,1]) {
        box('#c27b40', s * .55, .47, 0, .17, .94, 1.12);
        box('#b96332', s * .35, 1.08, 0, .9, .13, 1.29).rotation.z = -s * .56;
        box(cream, s * .35, 1.16, 0, .9, .105, 1.3).rotation.z = -s * .56;
        for (let i = 0; i < 6; i++) disc(i % 2 ? cream : red, s * .46, .085 + i * .15, .56, .064, .15);
        for (let i = 1; i <= 3; i++) ball(red, s * i * .19, 1.43 - i * .12, .53, .064, .064, .064);
      }
      bow(0, 1.35, .66, pine);
      break;
    case 'toy': {
      disc(pine, 0, .08, 0, .37, .16);
      m.tube(g, red, [[-.23,.13,0],[-.17,.8,0],[.09,1.12,0],[.34,1.05,0]], .052);
      const bell = new T.Group();
      bell.position.set(.34, 1.05, 0);
      g.add(bell);
      m.disc(bell, gold, 0, -.18, 0, .02, .36);
      if (bay) {
        for (let i=0;i<5;i++) {
          const a=i*2*Math.PI/5;
          m.ear(bell,gold,.105*Math.sin(a),-.46+.105*Math.cos(a),0,.14,.21,.09).rotation.z=-a;
        }
      }
      m.orb(bell, gold, 0, -.48, 0, bay ? .12 : .2, bay ? .12 : .19, bay ? .1 : .2);
      if (!bay) m.disc(bell, '#905429', 0, -.51, 0, .202, .024);
      react = (time, active) => { bell.rotation.z = active ? Math.sin(time * 7) * .54 : 0; };
      break;
    }
    case 'bowl':
      disc(red, 0, .12, 0, .39, .24);
      m.ring(g, cream, .35, .04, 0, .24, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ball('#db9351', .21 * Math.cos(a), .26, .21 * Math.sin(a), .115, .079, .11);
        ball(cream, .387 * Math.cos(a), .124, .387 * Math.sin(a), .036, .046, .036);
      }
      break;
    case 'bench':
      if (bay) {
        ball(cream,0,.31,0,.92,.32,.5);
        ball(gold,0,.55,0,.76,.13,.37);
        for (const side of [-1,1]) {
          m.tube(g,red,[[-.88,.74,0],[-.58,.5,side*.37],[.58,.5,side*.37],[.88,.74,0]],.075);
          ball(gold,side*.88,.75,0,.1,.1,.1);
        }
        break;
      }
      for (const side of [-1, 1]) {
        const z = side * .34;
        m.tube(g, gold, [[-.84,.28,z],[-.71,.07,z],[.68,.07,z],[.86,.21,z],[.79,.3,z]], .048);
        for (const x of [-.49,.49]) box(gold,x,.23,z,.08,.37,.08);
        m.tube(g, red, [[-.74,.78,z],[-.49,.53,z],[.4,.54,z],[.75,1.06,z]], .085);
      }
      box(red,0,.435,0,1.45,.2,.77);
      box(pine,0,.59,0,1.24,.15,.65);
      box(red,.66,.78,0,.15,.67,.78).rotation.z = -.23;
      bow(0,.45,.42,gold);
      break;
    case 'lantern': {
      if (bay) {
        disc(cream,0,.39,0,.32,.78);
        for (const y of [.12,.79,1.21]) disc(red,0,y,0,.36,.1);
        disc(gold,0,1,0,.23,.36);
        ball(pine,0,1.24,0,.31,.22,.31);
        ball(gold,0,1.5,0,.07,.07,.07);
        break;
      }
      disc(gold,0,.08,0,.36,.15);
      const candle = box('#ffd776',0,.52,0,.45,.78,.45);
      candle.material = m.trackMaterial(new T.MeshToonMaterial({ color: gold, emissive: '#ffb537', emissiveIntensity: 1.7 }));
      for (const x of [-.24,.24]) for (const z of [-.24,.24]) box('#996334',x,.52,z,.065,.84,.065);
      m.ear(g,gold,0,1.02,0,.51,.37,.51).rotation.y = Math.PI / 4;
      m.ring(g,gold,.12,.033,0,1.26,0);
      bow(0,1,.31,red);
      break;
    }
    case 'cardboard':
      box(bay ? cream : red,0,.07,0,1.3,.14,1.06);
      for (const s of [-1,1]) {
        box(pine,s*.62,.27,0,.09,.54,1.12);
        box(pine,0,.24,s*.51,1.27,.48,.085);
        box(gold,0,.25,s*.56,.12,.51,.018);
        box(gold,s*.67,.27,0,.018,.55,.12);
      }
      bow(0,.4,.58,gold);
      break;
  }
  return Object.assign(g, { react });
}
