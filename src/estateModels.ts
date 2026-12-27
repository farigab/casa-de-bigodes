import { festival } from './christmasCats.ts';
import { buildFestivalVillage, hasVillageTheme, paintedEgg, pumpkin, villageThemes } from './festivalVillage.ts';
import { buildBay } from './newYearBay.ts';
import { villageLights } from './villageLights.ts';
import { buildChristmasVillage } from './christmasVillage.ts';
import * as T from 'three';
import { areaIds, type HouseFeatureId } from './house.ts';
import { bounds, estatePlan } from './estatePlans.ts';
import type { Models } from './houseModels.ts';
import { landscapes } from './landscapes.ts';
import type { PropertyId } from './properties.ts';

export function elevation(id: PropertyId, z: number) {
  const rise = id === 'tree' ? 1.45 : 0;
  return rise * T.MathUtils.clamp((1 - z) / 2, 0, 1);
}

export function makeEstate(m: Models, id: Exclude<PropertyId, 'home'>, festive = false) {
  const g = new T.Group();
  const kind = festive ? festival() : null;
  const bay = kind === 'newYear';
  const village = hasVillageTheme(kind) ? villageThemes[kind] : null;
  const lights = festive ? villageLights(m, g) : null;
  const tree = id === 'tree', moon = id === 'moon', sea = id === 'island', town = id === 'village';
  const rise = elevation(id, -2);
  const timber = moon ? '#773f49' : tree ? '#834e32' : sea ? '#477e92' : id === 'glass' ? '#896944' : '#a05a3c';
  const trim = village?.trim ?? (bay ? '#234a72' : festive ? '#963e42' : moon ? '#37334e' : sea ? '#286697' : tree ? '#638543' : id === 'glass' ? '#327563' : id === 'snow' ? '#486184' : '#c25533');
  const cream = '#fff0cb', gold = '#ffbd54';
  const box = m.box.bind(m, g), orb = m.orb.bind(m, g), disc = m.disc.bind(m, g);
  const water = village?.water ?? (sea ? '#4dbecd' : moon ? '#526b99' : '#62abc0');
  const featureReact: Partial<Record<HouseFeatureId, (t: number, active: boolean) => void>> = {};
  g.userData.featureReact = featureReact;
  const plan = estatePlan(festive ? 'christmas' : id);
  const snow = !bay && !village && id === 'snow', glass = id === 'glass';
  const base = village?.base ?? (bay ? '#337995' : sea || moon ? water : tree ? '#68844b' : snow ? '#c5def1' : glass ? '#82ac77' : '#bc8760');
  box(base, 0, -.86, 0, 33.7, .68, 22.8);
  const colors = {
    tree: ['#d79c60','#edc385','#d19b60','#95b963'],
    island: ['#e6b783','#ffe8bc','#f3d39e','#f4d494'],
    moon: ['#b17e72','#dfb980','#ad93b4','#85b19a'],
    village: ['#d49864','#dc8762','#89aebe','#dfb690'],
    glass: ['#c6ad82','#f7d8a1','#97c4ac','#8cba73'],
    snow: ['#b17b57','#d8ae85','#8eaabe','#e2f1fa'],
  }[id];
  type Tile = [number, number, number, number, number, number];
  const tiles: Tile[] = [];
  const inlays: Tile[] = [];
  for (const [index, area] of areaIds.entries()) {
    const room = plan.areas[area];
    const x = room.x, w = room.halfWidth;
    const z = room.z + (tree ? Math.sign(room.z)*.5 : 0);
    const d = room.halfDepth - (tree ? .5 : 0);
    const outside = area === 'garden';
    const y = elevation(id, z);
    const surface = village?.floors[index] ?? (bay ? ['#d8b789', '#9ebec2', '#d9b992', '#cfb885'][index] : festive ? ['#ca9266', '#cb8c75', '#8fa7b3', '#e4f0f6'][index] : colors[index]);
    box(timber, x, y - .26, z, 2*w, .45, 2*d, true);
    box(surface, x, y - .045, z, 2*w, .09, 2*d, true);
    if (!outside || town) {
      const cols = Math.round(2*w / (town || area === 'kitchen' ? 1 : 3));
      const rows = Math.round(2*d / (town || moon ? 1 : .66));
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        if ((row + col) % 2) continue;
        const pattern = area === 'kitchen' || town ? tiles : inlays;
        pattern.push([x-w+(col+.5)*2*w/cols, y+.003, z-d+(row+.5)*2*d/rows, 2*w/cols-.035, .01, 2*d/rows-.035]);
      }
    }
    if (!outside) {
      const accent = area === 'living' ? trim : area === 'kitchen' ? '#ae6645' : '#587a95';
      const rx = Math.min(3.2, w*.49), rz = Math.min(2.55, d*.34);
      for (const [i, color] of [accent, cream, accent].entries()) {
        const radius = rx - .16*i, depth = rz - .14*i;
        if (festive || moon || tree || glass) disc(color,x,y+.017+i*.014,z,radius,.017,depth);
        else box(color,x,y+.017+i*.014,z,radius*2,.017,depth*2);
      }
      for (const dx of [-.8,0,.8]) {
        const size = dx ? .22 : .54;
        box(cream,x+dx,y+.06,z,size,.012,size,true).rotation.y = Math.PI/4;
      }
    }
  }
  m.instanced(g, snow ? '#f5e2c8' : moon ? '#d1a9a6' : glass ? '#ead9aa' : '#f2cb95', tiles);

  if (inlays.length) m.instanced(g, snow ? '#bf9375' : moon ? '#b998a1' : glass ? '#bcbd93' : '#e5b77f', inlays);

  // Waterways, planters and bridge decks use the same outlines as pathfinding.
  for (const border of plan.obstacles) {
    const { x, z, halfWidth: w, halfDepth: d } = border;
    if (festive && z >= 0) continue;
    if ((tree && z === 0) || moon || (sea && x === -5)) {
      box(tree ? '#567445' : water, x, (tree ? 0 : elevation(id,z))+.02, z, w*2, .05, d*2, true);
      const length = Math.max(w,d);
      for (let i = -length+.6; i < length; i += 1.45) {
        const px = x + (w>d ? i : 0), pz = z + (w>d ? 0 : i);
        if (moon) {
          disc('#74aa73',px,.06,pz,.34,.025,.26);
          orb('#ffafc9',px,.16,pz,.14,.12,.14);
        } else if (sea) orb('#b8f3ea',px,.07,pz,.37,.018,.08);
        else orb('#81a951',px,.94,pz,.61,.38,.57);
      }
    } else {
      const y = elevation(id,z);
      box(timber,x,y+.17,z,w*2,.34,d*2);
      box(snow ? cream : '#68945e',x,y+.37,z,w*2,.17,d*2);
      const length = Math.max(w,d);
      for (let i = -length+.42; i < length; i += .76) {
        const px = x + (w>d ? i : 0), pz = z + (w>d ? 0 : i);
        orb(snow ? '#e7f3ff' : '#8aba64',px,y+.47,pz,.32,.28,.32);
        orb(glass ? '#d768ac' : snow ? '#d55440' : gold,px,y+.71,pz,.11,.12,.11);
      }
    }
  }
  if (!festive) for (const bridge of plan.bridges) {
    const { x,z,halfWidth:w,halfDepth:d } = bounds(bridge);
    for (let i = -4; i <= 4; i++) {
      const px = tree ? x : x+i*w/4.5, pz = tree ? z+i*d/4.5 : z;
      box(moon ? '#bf4943' : timber,px,elevation(id,pz)+.035,pz,tree ? 2*w : w/4.6,.085,tree ? .27 : 2*d,true).rotation.x = Math.atan(rise/2);
    }
    for (const side of [-1,1]) {
      const dx = tree ? w*side : 0, dz = tree ? 0 : d*side;
      const sx = tree ? 0 : w, sz = tree ? d : 0;
      const bx = x+dx, bz = z+dz;
      for (const end of [-1,1]) disc(timber,bx+end*sx,elevation(id,bz+end*sz)+.32,bz+end*sz,.075,.7);
      m.tube(g, moon ? '#e85842' : '#f4cf91', [[bx-sx,rise+.62,bz-sz],[bx,rise/2+(moon ? .86 : .4),bz],[bx+sx,.62,bz+sz]],.055);
    }
  }

  function facade(x: number, z: number, paint: string) {
    const wall = new T.Group();
    wall.position.set(x, elevation(id, z), z);
    g.add(wall);
    const b = m.box.bind(m, wall);
    const w = 7.5;
    b(paint, 0, 1.32, 0, w, 2.65, .24);
    for (const dx of [-1.65, 1.65]) {
      b(timber, dx, 1.37, .14, 1.75, 1.63, .09);
      if (lights) {
        b('#efbb75', dx, 1.37, .21, 1.55, 1.42, .07).material = lights.windows;
        lights.bulb(x + dx, 1.37, z + .36, 1.46, '#ffac4b');
      } else if (moon || snow) b('#efbb75', dx, 1.37, .21, 1.55, 1.42, .07);
      else m.windowView(wall, dx, 1.37, .22, 1.55, 1.42, landscapes[id]);
      for (const d of [-.42, 0, .42]) b(cream, dx + d, 1.37, .26, .05, 1.43, .05);
      b(cream, dx, 1.36, .26, 1.58, .055, .06);
      b(timber, dx, .6, .28, 1.93, .13, .37);
    }
    for (const dx of [-w / 2, 0, w / 2]) b(timber, dx, 1.35, .15, .17, 2.8, .21);
    b(trim, 0, 2.78, 0, w + .56, .2, 1.4).rotation.x = .28;
    for (let i = 0; i < 16; i++) {
      const dx = (i - 7.5) * w / 16;
      b(trim, dx, 2.9, 0, w / 16 - .015, .14, 1.48).rotation.x = .28;
    }
    if (bay) {
      for (let i = -9; i <= 9; i++) {
        const h = 2.6 - .35 * Math.cos(i * Math.PI / 9);
        b(gold, i * .39, h, .63, .395, .04, .05).rotation.z = .31 * Math.sin(i * Math.PI / 9);
        lights?.bulb(x + i * .39, h, z + .69, .59, i % 2 ? '#ffce71' : '#bcffff', i * .3);
      }
    } else if (kind === 'christmas') {
      for (const side of [-1, 1]) {
        const garland = Array.from({ length: 11 }, (_, i): [number, number, number] =>
          [side * i * .37, 2.58 - .38 * Math.sin(i * Math.PI / 10), .75]);
        m.tube(wall, '#285944', garland, .105);
        garland.forEach(([x, y, z], i) => {
          if (i % 2 === 0) lights?.bulb(wall.position.x + x, y, wall.position.z + z + .13, .61, '#ffdd87', i * 1.3 + side + 2);
          if (i % 2) m.orb(wall, i % 4 === 1 ? gold : '#bd3542', x, y - .09, z + .09, .12, .14, .12);
        });
      }
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        m.orb(wall, i % 2 ? '#376e53' : '#295540', .45 * Math.cos(a), 1.5 + .45 * Math.sin(a), .42, .18, .18, .14);
      }
      for (const side of [-1, 1]) m.orb(wall, '#bb3740', side * .19, 1.06, .6, .25, .15, .11).rotation.z = side * .36;
      m.orb(wall, gold, 0, 1.05, .69, .105, .105, .1);
    }
    if (tree || glass) m.plant(wall, 'ivy', 0, 1.82, .68, 6.3, 1.55);
    for (const dx of [-2.7, 2.7]) {
      b(timber, dx, 2.34, .49, .045, .54, .045);
      m.orb(wall, gold, dx, 2.03, .49, .2, .3, .2);
    }
  }
  const paints = bay ? ['#87c8bb', '#f6e3bd', '#91b3cc'] : festive ? ['#497666', '#b84b42', '#547496'] : town ? ['#efa53c','#e57a62','#5c9ebe'] : sea ? ['#faf8e5','#f7f6ea']
    : tree ? ['#ad7346','#bc8652'] : snow ? ['#af7460','#b98b6a'] : ['#e9b89b','#c796a0'];
  plan.facades.forEach((x,i) => facade(x,-10.26,village?.walls[i] ?? paints[i]));

  function crown(x: number, z: number, h: number, size: number) {
    m.plant(g, moon ? 'cherry' : 'orchard', x, -.5, z, Math.sign(x || 1) * size * 2.48, h + size * 1.2);
  }
  if (tree) {
    for (const [x,z,h,r] of [[-15.6,-7,4.1,2.1],[15.6,-8,4,2],[15.9,4,2.6,1.4],[-16,6,2.3,1.4],[0,-10.5,3.9,2]]) crown(x,z,h,r);
    for (const x of [-11,-7,4,8]) {
      m.tube(g,'#638546',[[x,4.3,-9.5],[x+.17,3.8,-9.5],[x,3.2,-9.5]],.04);
      for (let i = 0; i < 4; i++) orb('#91be53',x+(i%2)*.21,4.1-i*.24,-9.45,.15,.18,.1);
    }
    for (const x of [-13,-8,-3,2,7,12]) disc(timber,x,-.4,9.98,.31,1.2);
  } else if (sea) {
    for (const [x,z] of [[-15.5,6],[-15.7,1],[15.7,-6],[15.7,5],[-7.5,-10.4]]) {
      m.plant(g, 'palm', x, -.48, z, x < 0 ? 3.9 : -3.9, 4.2);
    }
    for (let i=0; i<6; i++) disc(i%2 ? '#cf5340' : cream,-15.7,i*.65,-8,.96-i*.08,.68);
    disc(trim,-15.7,3.62,-8,.87,.18);
    disc(gold,-15.7,4.05,-8,.48,.7);
    m.ear(g,'#d94e3c',-15.7,4.65,-8,.99,.68,.99);
    const waves = Array.from({length:24},(_,i)=>orb('#cef5e4',-15+i*1.3,-.49,10.67,.48,.05,.085));
    g.userData.waves = (t:number) => waves.forEach((wave,i) => {
      wave.position.z = 10.68+Math.sin(t*1.3+i)*.26;
      wave.scale.x = .4+.22*Math.cos(t+i);
    });
  } else if (moon) {
    for (const x of [-15.65,15.65]) for (const z of [-7,5]) crown(x,z,2.8,1.68);
    for (const x of [-3.7,3.7]) {
      for (const dx of [-.78,.78]) disc('#b63a34',x+dx,1.04,-10.2,.11,2.4);
      box('#d65844',x,1.74,-10.2,2.27,.15,.2);
      box(trim,x,2.22,-10.2,2.67,.23,.37);
      orb(gold,x,1.4,-10.2,.2,.28,.2);
    }
  } else if (town) {
    for (const [index,x] of plan.facades.entries()) {
      const color = ['#d45a41','#4d917a','#367da8'][index];
      for (let i=0; i<14; i++) {
        const px = x+(i-6.5)*.51;
        box(i%2 ? cream : color,px,2.45,-9.55,.51,.11,1.25).rotation.x=.27;
        orb(i%2 ? cream : color,px,2.26,-8.96,.255,.16,.09);
      }
    }
    for (const x of [-15.8,15.8]) for (const z of [-6,5]) crown(x,z,2.6,1.4);
    for (const x of [-10,0,10]) {
      for (const dx of [-4.9,4.9]) disc(timber,x+dx,.45,10.45,.07,1.9);
      m.tube(g,timber,[[x-4.9,1.36,10.45],[x,.86,10.45],[x+4.9,1.36,10.45]],.022);
      for (let i=-7;i<=7;i++) m.ear(g,['#e25f48',cream,'#3796a7'][(i+7)%3],x+i*.64,.68+.009*i*i,10.45,.29,.37,.05).rotation.z=Math.PI;
    }
  } else if (glass) {
    for (let x=-12; x<=12; x+=6) {
      box('#a2d5be',x,1.36,-10.26,6,2.76,.16);
      for (const dx of [-3,-1.5,0,1.5,3]) box(trim,x+dx,1.36,-10.12,.084,2.77,.09);
      for (const y of [.2,1.55,2.74]) box(trim,x,y,-10.1,6,.1,.12);
      m.tube(g,trim,[[x-3,2.74,-10.1],[x,4.18,-10.1],[x+3,2.74,-10.1]],.09);
      for (const dx of [-2,2]) {
        disc(timber,x+dx,.45,-10.08,.42,.83);
        for (let j=0;j<5;j++) orb(j%2 ? '#479166' : '#7eb663',x+dx+.19*(j-2),1.05,-9.98,.21,.65,.23).rotation.z=(2-j)*.34;
        orb('#db65aa',x+dx,1.68,-9.94,.28,.26,.25);
      }
    }
    for (const x of [-15.7,15.7]) for (const z of [-7,-2,3,8]) crown(x,z,2,1.06);
  } else {
    if (lights) {
      if (bay) buildBay(m, g, plan, lights.bulb);
      else if (hasVillageTheme(kind)) buildFestivalVillage(m, g, plan, lights.bulb, kind);
      else buildChristmasVillage(m, g, plan, lights.bulb);
      lights.finish();
    }
    else {
      for (const [x,z] of [[-15.7,-6],[-15.7,4],[15.65,-5],[15.65,6],[8,-10.4],[12,-10.4]]) {
        m.plant(g, 'pine', x, -.5, z, 3.7, 4.9);
      }
      for (const x of plan.facades) {
        box('#f4fbff',x,3,-10.25,8.26,.17,1.55).rotation.x=.28;
        box('#945744',x+2.7,3.37,-10.42,.6,1.22,.6);
        box(cream,x+2.7,4,-10.42,.77,.16,.77);
      }
    }
    if (snow) {
      const flakes = Array.from({length:42},(_,i)=>orb('#f4f5ea',14*Math.sin(i*3.8),0,9*Math.cos(i*1.23),.055,.055,.055));
      g.userData.waves = (t:number) => flakes.forEach((flake,i) => {
        flake.position.y = 4.4 - ((t*.63+i*.83)%4.4);
      });
    }
  }
  if (!village && !bay && !sea && !town) for (let i=0;i<28;i++) {
    const x=-14.85+i*1.1, z=10.6+Math.sin(i)*.18;
    if (snow) orb('#ecf9ff',x,-.24,z,.68,.47,.49);
    else if (i % 2 === 0) m.plant(g, 'meadow', x, -.5, z, 2.9, 1.25 + Math.sin(i) * .28);
  }

  // Low paving and tracks mark routes without shrinking the walkable surface.
  if (glass) {
    for (let i = -11; i <= 11; i++) {
      const angle = i * Math.PI * 2 / 23;
      box('#e4d5ab', 8.8*Math.cos(angle), .024, -5 + 2.24*Math.sin(angle), 1.14, .05, .68)
        .rotation.y = Math.atan2(-2.24*Math.cos(angle), -8.8*Math.sin(angle));
    }
    for (let i = 0; i < 9; i++) disc('#e9dfb9',0,.023,-8.56+i*.89,.44,.042,.36);
  } else if (moon) {
    for (let i = 0; i < 16; i++) {
      const z = -8.5 + i*1.1;
      disc(i%2 ? '#e7ccab' : '#d5c3b3',2*Math.sin(z*.41),.024,z,.6,.04,.47);
    }
    for (const side of [-1,1]) for (let i=1; i<5; i++) {
      disc('#ead5b7',side*i*.91,.022,side<0 ? -1.15 : .25,.38,.04,.3);
    }
  } else if (!festive && (snow || sea)) {
    for (let i=0; i<22; i++) {
      const z = -8.6+i*.8;
      const x = plan.areas.garden.x + Math.sin(.38*z)*1.87 + (i%2 ? .22 : -.22);
      const tint = snow ? '#9ebed6' : '#deb073';
      disc(tint,x,.016,z,.145,.025,.12);
      for (const dx of [-.14,0,.14]) disc(tint,x+dx,.016,z-.19+Math.abs(dx)*.36,.053,.023);
    }
  } else if (town) {
    for (const z of [2,8]) {
      box('#c07e58',0,.018,z,29.9,.02,.14,true);
      box(cream,0,.018,z+.17,29.9,.02,.09,true);
    }
    for (let i=0;i<16;i++) {
      const angle = i*Math.PI/8;
      box(i%2 ? '#c47b57' : cream,6+2.15*Math.cos(angle),.025,5+2.15*Math.sin(angle),.5,.03,.76,true).rotation.y=-angle;
    }
  } else if (!festive) {
    for (const x of [5.25,5.81,6.37]) {
      orb('#688866',x,.44,.06,.68,1.19,.65);
      m.tube(g,x === 5.81 ? '#baf5f5' : '#65c7cf',[[x,1.62,-.72],[x,1.42,-.04],[x,.14,.84]],.23);
    }
    for (let i=0;i<6;i++) disc(cream,4.45+i*.84,.025,4.4+.38*Math.sin(i),.35,.044,.29);
  }

  const { flowerbed: f, pond: p } = plan.features;
  const cluster = new T.Group();
  cluster.position.set(f.x, 0, f.z);
  g.add(cluster);
  if (festive) {
    box(timber, f.x, .19, f.z, 1.53, .38, .97);
    box('#f1dfbf', f.x, .39, f.z, 1.62, .11, 1.04);
    for (const dx of [-.51, 0, .51]) orb('#396347', f.x + dx, .48, f.z, .33, .18, .37);
    cluster.position.y = .29;
  }
  if (town) box(timber, f.x, .24, f.z, 1.43, .48, .95);
  for (let i = 0; i < 5; i++) {
    const x = (i % 3 - 1) * .4, z = Math.floor(i / 3) * .42 - .18;
    if (kind === 'pascoa') {
      paintedEgg(m, cluster, x, .43, z, .19, villageThemes.pascoa.flags[i%4]);
      continue;
    }
    if (kind === 'carnaval') {
      m.disc(cluster, gold, x, .58, z, .024, .91);
      m.box(cluster, villageThemes.carnaval.flags[i%4], x+.1, .78, z, .13, .59, .05).rotation.z = .37;
      continue;
    }
    if (kind === 'halloween') {
      pumpkin(m, cluster, x, .38, z, .25);
      continue;
    }
    if (kind === 'junina') {
      const y = .76 - (i > 2 ? .21 : 0);
      m.disc(cluster, '#478353', x, y/2, z, .036, y);
      m.orb(cluster, gold, x, y, z, .21, .22, .11);
      m.orb(cluster, '#81482b', x, y, z+.08, .11, .11, .06);
      continue;
    }
    if (bay || tree || glass || snow) m.disc(cluster, cream, x, .21, z, .09, .42);
    m.orb(cluster, bay ? '#fff1ce' : tree ? '#df553a' : sea ? '#ffd5ac' : moon ? '#ffa5c4' : glass ? '#da5caa' : snow ? '#c74c48' : '#eda146', x, town ? .58 : bay || tree || glass || snow ? .43 : .18, z, .21, .15, town ? .23 : .19);
    if (tree || moon) m.orb(cluster, cream, x, tree ? .56 : .32, z, .065, .045, .06);
  }
  featureReact.flowerbed = (t, active) => { cluster.rotation.y = active ? Math.sin(6 * t) * .21 : 0; };
  disc(town || bay ? cream : '#817465', p.x, .09, p.z, 1.25, .18, .9);
  if (bay) {
    m.ring(g, cream, 1.18, .085, p.x, .22, p.z).rotation.x = Math.PI / 2;
    for (const dx of [-.68, .35, .64]) disc(gold, p.x + dx, .23, p.z + .29, .095, .02);
  }
  disc(water, p.x, .19, p.z, 1.12, .06, .76);
  if (town || tree || festive) {
    disc(town || bay ? cream : '#788773', p.x, .44, p.z - .16, .17, .8);
    disc(town || bay ? cream : '#788773', p.x, .82, p.z - .16, .39, .1);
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
