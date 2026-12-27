import * as T from 'three';
import type { Festival } from './christmasCats.ts';
import { bounds, type estatePlan } from './estatePlans.ts';
import type { Models } from './houseModels.ts';
import type { villageLights } from './villageLights.ts';

export const villageThemes = {
  carnaval: {
    trim: '#158c94', accent: '#ed6351', base: '#609796', water: '#4299b3',
    floors: ['#ecad84', '#89cac0', '#c88091', '#baa67a'],
    walls: ['#ee9071', '#58bec5', '#f3c15b'], flags: ['#f34f41', '#ffca35', '#167cb5', '#38b776'],
  },
  pascoa: {
    trim: '#78b69b', accent: '#ec86a4', base: '#8fab7c', water: '#62b3ba',
    floors: ['#edbfad', '#a3cbb7', '#c9afd6', '#aed18b'],
    walls: ['#c5a8cf', '#e6a4ab', '#83bfab'], flags: ['#efa4bb', '#fbdd86', '#86cfb5', '#c2a7e4'],
  },
  junina: {
    trim: '#267676', accent: '#d84c36', base: '#608355', water: '#418aa0',
    floors: ['#e4b579', '#8db6a1', '#d7976c', '#b0bf70'],
    walls: ['#61afae', '#f8cf80', '#dc7252'], flags: ['#e65840', '#ffcd53', '#49b4a9', '#7894c9'],
  },
  halloween: {
    trim: '#593766', accent: '#ee842b', base: '#41465d', water: '#48bace',
    floors: ['#b58473', '#b1909e', '#9994b9', '#738571'],
    walls: ['#7170a6', '#916594', '#48777c'], flags: ['#ff9b38', '#43355e', '#bc86ce'],
  },
};
export type VillageTheme = keyof typeof villageThemes;
type Bulb = ReturnType<typeof villageLights>['bulb'];

export function hasVillageTheme(kind: Festival | null): kind is VillageTheme {
  return kind !== null && Object.hasOwn(villageThemes, kind);
}

// The same eight panels top both the float and the small cat shelter.
export function parasol(m: Models, g: T.Group, x: number, y: number, z: number, r: number) {
  const panel = m.trackGeometry(new T.SphereGeometry(1, 4, 6, 0, Math.PI/4, 0, Math.PI/2));
  const colors = villageThemes.carnaval.flags;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI/4;
    const cloth = m.orb(g, colors[i%4], x, y, z, r, .57*r, r);
    cloth.geometry = panel;
    cloth.rotation.y = a;
    m.orb(g, '#ffe177', x + r*Math.sin(a), y, z + r*Math.cos(a), .045*r, .067*r, .045*r);
  }
  m.orb(g, '#ffd257', x, y+.6*r, z, .088*r, .11*r, .088*r);
}

export function daisy(m: Models, g: T.Group, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const a = i*Math.PI/3;
    m.orb(g, '#fff9e9', x+.6*r*Math.sin(a), y, z+.6*r*Math.cos(a), .25*r, .11*r, .44*r).rotation.y = a;
  }
  m.orb(g, '#ffb83e', x, y+.085*r, z, .33*r, .17*r, .33*r);
}

export function paintedEgg(m: Models, g: T.Group, x: number, y: number, z: number, r: number, color: string) {
  m.orb(g, color, x, y, z, r, 1.28*r, r);
  for (const sign of [-1, 1]) {
    m.disc(g, '#ffe294', x, y+sign*.45*r, z, .97*r, .09*r);
  }
  for (let i = 0; i < 8; i++) {
    const a = i*Math.PI/4;
    m.orb(g, i%2 ? '#f7799c' : '#fffad9', x+r*Math.sin(a), y, z+r*Math.cos(a), .15*r, .18*r, .15*r);
  }
}

export function pumpkin(m: Models, g: T.Group, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    m.orb(g, i % 2 ? '#ec772a' : '#ff902e', x + Math.cos(a)*r*.46, y, z + Math.sin(a)*r*.46, r*.53, r*.79, r*.53);
  }
  m.disc(g, '#63834e', x, y+r*.83, z, r*.13, r*.37).rotation.z = -.26;
}

export function buildFestivalVillage(m: Models, g: T.Group, plan: ReturnType<typeof estatePlan>, bulb: Bulb, kind: VillageTheme) {
  const box = m.box.bind(m, g), orb = m.orb.bind(m, g), disc = m.disc.bind(m, g);
  const { trim, accent, water, flags } = villageThemes[kind];
  const wood = '#885438', gold = '#ffce62', spooky = kind === 'halloween';
  box(water, 0, .016, 0, 30, .05, 1.8, true);
  for (const bank of plan.obstacles.filter(b => b.z === 0)) {
    for (const side of [-1, 1]) {
      box(wood, bank.x, .08, .94*side, bank.halfWidth*2, .18, .28);
      orb('#a8e2ce', bank.x + side*.66, .05, side*.35, .44, .01, .055);
    }
  }
  for (const rect of plan.bridges) {
    const { x, halfWidth: w } = bounds(rect);
    for (let i = -3; i <= 3; i++) box(i % 2 ? '#bb8057' : '#d49861', x, .055, i*.32, 2*w, .11, .3, true);
    for (const side of [-1, 1]) {
      const px = x + side*w;
      box(trim, px, .54, 0, .12, .14, 2.2);
      for (const z of [-1, 1]) {
        disc(wood, px, .38, z, .11, .8);
        orb(gold, px, .83, z, .13, .15, .13);
        bulb(px, .87, z, .75, '#ffd78a');
      }
    }
  }

  // The central obstacle and both banks use the same footprint as the Christmas village.
  for (const [i, color] of [trim, gold, wood].entries()) disc(color, 0, .02+i*.016, 5, 2.65-i*.17, .02);
  if (kind === 'carnaval') {
    disc(trim, 0, .55, 5, 1.28, .99);
    for (const y of [.15, 1.06]) disc(gold, 0, y, 5, 1.34, .13);
    disc('#fff2d5', 0, 1.14, 5, 1.25, .06);
    disc(gold, 0, 1.91, 5, .1, 1.54);
    parasol(m, g, 0, 2.65, 5, 2.13);
    for (let i = 0; i < 8; i++) {
      const a = i*Math.PI/4, x = Math.sin(a), z = Math.cos(a);
      box('#ffefbb', 1.27*x, .59, 5+1.27*z, .085, .95, .085).rotation.z = i%2 ? .36 : -.36;
      m.tube(g, flags[(i+1)%4], [[2.1*x,2.65,5+2.1*z], [1.9*x+.23,2,5+1.9*z], [2*x,1.48,5+2*z]], .052);
      bulb(2.13*x, 2.63, 5+2.13*z, .86, gold, i);
    }
  } else if (kind === 'pascoa') {
    paintedEgg(m, g, 0, 1.83, 5, 1.38, trim);
    for (const side of [-1, 1]) {
      orb(accent, side*.53, 3.61, 5, .65, .34, .31).rotation.z = side*.38;
      orb('#ffd6d8', side*.47, 3.2, 5.67, .2, .53, .14).rotation.z = side*.58;
    }
    orb(gold, 0, 3.54, 5.18, .32, .31, .28);
    for (let i = 0; i < 8; i++) {
      const a = i*Math.PI/4, x = Math.sin(a), z = Math.cos(a);
      daisy(m, g, 1.6*x, .15, 5+1.6*z, .54);
      bulb(1.49*x, 1.83, 5+1.49*z, 1.25, '#ffda89', i);
    }
  } else if (spooky) {
    pumpkin(m, g, 0, 1.22, 5, 1.55);
    for (const side of [-1, 1]) {
      m.ear(g, gold, side*.55, 1.57, 6.4, .28, .45, .12);
      bulb(side*.55, 1.51, 6.5, 1.12, '#ffdb64');
    }
    m.tube(g, gold, [[-.68,1.11,6.33], [0,.84,6.5], [.68,1.11,6.33]], .085);
    disc(trim, 0, 2.42, 5, 1.62, .16);
    m.ear(g, trim, 0, 3.36, 5, 1.08, 2.18, 1.08).rotation.z = -.13;
    disc(accent, 0, 2.67, 5, .94, .27);
    box(gold, 0, 2.67, 5.97, .46, .34, .08);
  } else {
    for (let i = 0; i < 5; i++) {
      for (const side of [-1, 1]) {
        const d = side*(.81-i*.1);
        box(wood, i%2 ? 0 : d, .21+i*.24, 5+(i%2 ? d : 0), i%2 ? 2.3 : .26, .27, i%2 ? .26 : 2.3);
      }
    }
    for (let i = -3; i <= 3; i++) {
      const h = 3.4-Math.abs(i)*.62;
      m.ear(g, i%2 ? '#ff8626' : gold, i*.31, .96+h/2, 5, .43, h, .57).rotation.z = -i*.12;
      bulb(i*.28, .95+h*.48, 5.5, 1.18, '#ff952d', i);
    }
    for (let i = 0; i < 12; i++) bulb(Math.sin(i*4)*.94, 2+i*.22, 5+Math.cos(i*4)*.69, .26, gold, i);
  }

  for (const side of [-1, 1]) {
    for (const z of [-7, -1, 6]) m.plant(g, 'orchard', side*15.85, -.46, z, -side*3.3, 4.15);
    for (const x of [side*4.6, side*12.4]) {
      if (kind === 'carnaval') {
        disc(wood, x, .1, 10.64, .055, 1.03);
        parasol(m, g, x, .63, 10.64, .85);
      } else if (kind === 'pascoa') {
        for (const i of [-1, 0, 1]) paintedEgg(m, g, x+i*.71, i ? -.01 : .17, 10.64, i ? .34 : .48, flags[i+1]);
      } else if (spooky) {
        pumpkin(m, g, x, .12, 10.65, .62);
        pumpkin(m, g, x-side*.75, -.06, 10.89, .35);
        pumpkin(m, g, x+side*.82, -.03, 10.55, .42);
      } else {
        box('#dea447', x, -.04, 10.64, 1.62, .87, .85);
        for (const offset of [-.5, .5]) box(wood, x+offset, -.04, 10.64, .08, .89, .87);
        for (let i = -1; i <= 1; i++) {
          const y = .87 - Math.abs(i)*.18;
          disc('#478353', x+i*.47, .42, 10.68, .035, .8);
          orb(gold, x+i*.47, y, 10.68, .26, .26, .11);
          orb(wood, x+i*.47, y, 10.76, .13, .13, .06);
        }
      }
      bulb(x, .45, 10.64, .71, gold);
    }
    for (const x of [side*2, side*8, side*14]) m.plant(g, 'meadow', x, -.5, 10.48, 2.64, 1.05);
  }
  for (const x of plan.facades) {
    for (let i = -7; i <= 7; i++) {
      const y = 2.43 + .011*i*i;
      const color = flags[(i+7)%flags.length];
      if (kind === 'pascoa') orb(color, x+i*.5, y-.22, -9.49, .13, .19, .13);
      else if (kind === 'carnaval') box(color, x+i*.5, y-.29, -9.49, .13, i%2 ? .49 : .68, .05).rotation.z = i%2 ? .31 : -.31;
      else m.ear(g, color, x+i*.5, y-.24, -9.49, .21, .42, .035).rotation.z = Math.PI;
      if (i%2) bulb(x+i*.5, y, -9.4, .58, gold, i);
    }
    m.tube(g, wood, [[x-3.6,3,-9.5], [x,2.43,-9.5], [x+3.6,3,-9.5]], .035);
    if (kind === 'carnaval') parasol(m, g, x, 3.75, -10.23, 1.18);
    else if (kind === 'pascoa') paintedEgg(m, g, x, 3.81, -10.23, .59, accent);
    else if (spooky) {
      for (const dx of [-2.9, 2.9]) m.ear(g, trim, x+dx, 3.73, -10.25, .85, 2, .85);
    } else {
      for (const side of [-1, 1]) m.ear(g, side === 1 ? accent : gold, x, 3.81+side*.39, -10.23, .66, .81, .66).rotation.z = side === 1 ? 0 : Math.PI;
      bulb(x, 3.8, -9.62, 1.32, gold);
    }
  }
  const p = plan.features.pond;
  for (const dx of [-.72, .61]) {
    if (kind === 'pascoa') daisy(m, g, p.x+dx, .26, p.z+.22, .24);
    else if (kind === 'carnaval') {
      disc(gold, p.x+dx, .57, p.z-.12, .038, .78);
      for (const side of [-1, 1]) {
        m.tube(g, side > 0 ? accent : gold, [[p.x+dx,.97,p.z-.12], [p.x+dx+.2*side,.75,p.z], [p.x+dx+.08*side,.38,p.z+.22]], .035);
      }
    } else if (spooky) orb(gold, p.x+dx, .26, p.z+.22, .18, .028, .09);
    else {
      box('#fff5de', p.x+dx, .31, p.z+.22, .42, .11, .18);
      m.ear(g, accent, p.x+dx, .48, p.z+.22, .17, .27, .036);
    }
    bulb(p.x+dx, .33, p.z+.18, .61, spooky ? '#77ffff' : gold);
  }
}
