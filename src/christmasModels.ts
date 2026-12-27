import { festival } from './christmasCats.ts';
import { daisy, hasVillageTheme, paintedEgg, parasol, pumpkin, villageThemes } from './festivalVillage.ts';
import * as T from 'three';
import type { Models } from './houseModels.ts';
import type { ChristmasItem } from './christmasFurniture.ts';

export function makeChristmasFurniture(id: ChristmasItem, m: Models) {
  const g = new T.Group();
  const box = m.box.bind(m, g), ball = m.orb.bind(m, g), disc = m.disc.bind(m, g);
  const kind = festival();
  const bay = kind === 'newYear', spooky = kind === 'halloween';
  const easter = kind === 'pascoa', carnival = kind === 'carnaval';
  const theme = hasVillageTheme(kind) ? villageThemes[kind] : null;
  const pine = theme?.trim ?? (bay ? '#244569' : '#307056');
  const red = theme?.accent ?? (bay ? '#23386c' : '#c43a41'), cream = '#fff1d2', gold = '#ffbf50';
  let react: ((time: number, active: boolean) => void) | undefined;
  function bow(x: number, y: number, z: number, color: string) {
    for (const side of [-1, 1]) ball(color, x + side * .108, y, z, .12, .082, .05).rotation.z = side * .4;
    ball(gold, x, y, z + .04, .056, .061, .04);
  }
  switch (id) {
    case 'scratcher':
      disc(pine, 0, .09, 0, .57, .18);
      disc(gold, 0, .18, 0, .55, .03);
      for (let i = 0; i < 10; i++) {
        const rope = spooky ? '#9c6bae' : '#eec285';
        disc(i % 2 ? red : theme ? rope : cream, 0, .25 + i * .118, 0, .18, .12);
      }
      disc(pine, 0, 1.42, 0, .5, .17);
      m.ring(g, gold, .45, .036, 0, 1.51, 0).rotation.x = Math.PI / 2;
      disc(gold, .38, 1.1, 0, .018, .55);
      ball(theme ? red : cream, .38, .78, 0, .14, .14, .14);
      if (carnival) theme?.flags.forEach((color, i) => {
        const x = -.3 + i*.2;
        m.tube(g, color, [[x,1.46,.41], [x+.11,1.23,.46], [x,.87,.41]], .036);
      });
      if (easter) for (const x of [-.28, .28]) daisy(m, g, x, .23, .28, .19);
      if (kind === 'junina') theme?.flags.forEach((color, i) => {
        m.ear(g, color, -.34+i*.23, 1.31, .44, .1, .21, .03).rotation.z = Math.PI;
      });
      bow(.38, .89, .07, red);
      break;
    case 'pillow':
      ball(spooky || carnival ? pine : red, 0, .135, 0, .68, .15, .52);
      m.ring(g, cream, .54, .074, 0, .213, 0).rotation.x = Math.PI / 2;
      if (easter) daisy(m, g, 0, .3, 0, .33);
      else if (carnival) {
        for (const x of [-.2, .12]) {
          disc(gold, x, .3, .14, .09, .03);
          box(gold, x+.07, .3, -.03, .044, .032, .37);
        }
        box(gold, .03, .3, -.2, .36, .032, .08);
      } else if (theme) {
        disc(gold, 0, .29, 0, .24, .024);
        disc(spooky ? pine : '#874320', spooky ? .09 : 0, .31, 0, spooky ? .21 : .11, .02);
      } else for (let i = 0; i < 3; i++) box(gold, 0, .291, 0, .49, .018, .034).rotation.y = i * Math.PI / 3;
      bow(0, .15, .54, pine);
      break;
    case 'bed':
      if (carnival || easter) {
        ball(easter ? pine : '#e5ae65', 0, .61, 0, .71, easter ? .93 : .66, .68);
        ball('#513841', 0, .49, .59, .41, .45, .16);
        ball(cream, 0, .13, .58, .38, .11, .29);
        if (carnival) parasol(m, g, 0, 1.02, 0, .85);
        else {
          for (const side of [-1, 1]) ball(red, side*.22, 1.37, .39, .25, .15, .12).rotation.z = side*.42;
          ball(gold, 0, 1.35, .45, .12, .12, .08);
        }
        break;
      }
      if (spooky) {
        pumpkin(m, g, 0, .61, 0, .79);
        ball('#543452', 0, .46, .63, .41, .44, .17);
        ball('#c398ca', 0, .14, .62, .36, .1, .3);
        break;
      }
      if (kind === 'junina') {
        box('#b57140', 0, .47, -.52, 1.22, .92, .1);
        for (const side of [-1,1]) {
          box('#c79059', side*.54, .47, 0, .14, .94, 1.12);
          box('#edae46', side*.35, 1.08, 0, .9, .19, 1.32).rotation.z = -side*.56;
          for (let i=0; i<8; i++) box(gold, side*.35, 1.17, -.58+i*.16, .97, .09, .09).rotation.z = -side*.56;
        }
        ball(cream, 0, .09, 0, .58, .1, .53);
        break;
      }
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
      if (easter) {
        m.ear(bell, '#f38633', 0, -.53, 0, .15, .38, .14).rotation.z = Math.PI;
        for (const i of [-1, 0, 1]) m.orb(bell, '#67a458', i*.07, -.29, 0, .05, .11, .05).rotation.z = -i*.68;
      } else if (carnival) {
        for (const i of [-1, 0, 1]) m.orb(bell, i < 0 ? red : i > 0 ? pine : gold, i*.11, -.52, 0, .09, .21, .08).rotation.z = i*.51;
      } else if (theme) {
        const color = spooky ? '#432d53' : pine;
        m.orb(bell, color, 0, -.47, 0, spooky ? .11 : .22, .15, .11);
        if (spooky) {
          for (const side of [-1,1]) {
            m.ear(bell, color, side*.19, -.44, 0, .14, .29, .07).rotation.z = -side*1.15;
            m.orb(bell, gold, side*.046, -.44, .105, .025, .03, .02);
          }
        } else {
          m.ear(bell, gold, .2, -.47, 0, .14, .22, .055).rotation.z = Math.PI/2;
          m.orb(bell, cream, -.11, -.44, .1, .036, .036, .023);
        }
      } else if (bay) {
        for (let i=0;i<5;i++) {
          const a=i*2*Math.PI/5;
          m.ear(bell,gold,.105*Math.sin(a),-.46+.105*Math.cos(a),0,.14,.21,.09).rotation.z=-a;
        }
      }
      if (!theme) m.orb(bell, gold, 0, -.48, 0, bay ? .12 : .2, bay ? .12 : .19, bay ? .1 : .2);
      if (!theme && !bay) m.disc(bell, '#905429', 0, -.51, 0, .202, .024);
      react = (time, active) => { bell.rotation.z = active ? Math.sin(time * 7) * .54 : 0; };
      break;
    }
    case 'bowl':
      disc(theme && !carnival ? pine : red, 0, .12, 0, .39, .24);
      m.ring(g, cream, .35, .04, 0, .24, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ball('#db9351', .21 * Math.cos(a), .26, .21 * Math.sin(a), .115, .079, .11);
        ball(cream, .387 * Math.cos(a), .124, .387 * Math.sin(a), .036, .046, .036);
      }
      break;
    case 'bench':
      if (carnival) {
        disc(pine, 0, .29, 0, .76, .52, .46);
        for (const y of [.07,.53]) disc(gold, 0, y, 0, .8, .083, .49);
        disc(cream, 0, .58, 0, .75, .06, .46);
        for (let i = -2; i <= 2; i++) box(gold, i*.25, .31, .464-.055*i*i, .033, .51, .045).rotation.z = i%2 ? .45 : -.45;
        break;
      }
      if (easter) {
        const lilac = '#c3a1df';
        for (const x of [-.67, .67]) {
          box(lilac, x, .5, -.37, .13, 1, .13);
          box(lilac, x, .25, .32, .13, .5, .13);
          ball(red, x, 1, -.37, .12, .12, .12);
        }
        box(lilac, 0, .47, 0, 1.68, .17, .88);
        box(lilac, 0, .85, -.37, 1.44, .19, .11);
        bow(0, .86, -.29, red);
        break;
      }
      if (theme) {
        if (spooky) {
          for (const x of [-.69, .69]) for (const z of [-.31, .31]) box(pine, x, .25, z, .15, .5, .15);
          box(pine, 0, .43, 0, 1.67, .22, .87);
          ball('#b899ce', 0, .54, 0, .82, .13, .44);
          ball(gold, 0, .43, .44, .093, .09, .024);
        } else {
          box('#eeb04a', 0, .26, 0, 1.64, .53, .86);
          box(red, 0, .54, 0, 1.23, .08, .88);
          for (let i=-3; i<=3; i++) box(cream, i*.18, .58, 0, .042, .019, .88);
          for (let i=-2; i<=2; i++) box(cream, 0, .58, i*.18, 1.23, .02, .042);
        }
        break;
      }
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
      if (easter || carnival) {
        if (easter) paintedEgg(m, g, 0, .55, 0, .42, '#ffdb88');
        else {
          ball('#ffc84d', 0, .85, 0, .44, .46, .44);
          theme?.flags.forEach((color, i) => box(color, i*.13-.2, .26, 0, .08, .48, .06).rotation.z = (i-1.5)*.24);
        }
        const top = easter ? 1.1 : 1.31;
        disc(gold, 0, top, 0, .15, .1);
        m.ring(g, gold, .11, .025, 0, top+.13, 0);
        bow(0, top, .12, red);
        break;
      }
      if (spooky) {
        pumpkin(m, g, 0, .42, 0, .53);
        for (const side of [-1, 1]) m.ear(g, gold, side*.17, .52, .48, .1, .16, .055);
        m.tube(g, gold, [[-.22,.35,.44], [0,.27,.49], [.22,.35,.44]], .032);
        break;
      }
      if (kind === 'junina') {
        for (const side of [-1, 1]) m.ear(g, side === 1 ? gold : red, 0, .8+side*.25, 0, .46, .51, .46).rotation.z = side === 1 ? 0 : Math.PI;
        for (const dx of [-.11,0,.11]) box(dx ? pine : gold, dx, .16, 0, .06, .32, .05);
        m.ring(g, gold, .09, .02, 0, 1.36, 0);
        break;
      }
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
      if (easter) {
        for (let i = 0; i < 5; i++) disc(i%2 ? '#cc8a4c' : '#ebb067', 0, .05+i*.09, 0, .59+i*.034, .095, .45+i*.032);
        ball('#f2a8b1', 0, .47, 0, .68, .13, .54);
        bow(0, .36, .58, red);
        break;
      }
      if (carnival) {
        box(pine, 0, .22, 0, 1.34, .44, 1.13);
        ball(red, 0, .43, 0, .62, .15, .53);
        for (const side of [-1, 1]) {
          for (let i = -2; i <= 2; i++) {
            ball(gold, i*.25, i%2 ? .14 : .3, side*.57, .074, .074, .021);
            ball(gold, side*.67, i%2 ? .14 : .3, i*.205, .021, .074, .074);
          }
        }
        break;
      }
      if (theme) {
        const frame = spooky ? pine : '#af693d';
        box(frame, 0, .07, 0, 1.3, .14, 1.06);
        ball(spooky ? '#ad7eb9' : pine, 0, .23, 0, .6, .14, .49);
        for (const s of [-1,1]) for (const y of [.19,.4]) {
          box(frame, s*.62, y, 0, .09, .17, 1.1);
          box(frame, 0, y, s*.51, 1.27, .17, .085);
        }
        bow(0,.33,.58,gold);
        break;
      }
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
