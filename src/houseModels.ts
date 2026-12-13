import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { CatId, FurnitureId } from './catalog.ts';
import { areaIds, areas, houseWalls } from './house.ts';

export class Models {
  private rounded = new RoundedBoxGeometry(1, 1, 1, 2, .12);
  private cube = new T.BoxGeometry();
  private sphere = new T.SphereGeometry(1, 14, 10);
  private cylinder = new T.CylinderGeometry(1, 1, 1, 20);
  private cone = new T.ConeGeometry(1, 1, 4);
  private materials = new Map<string, T.MeshStandardMaterial>();
  private extraMaterials: T.Material[] = [];
  private extra: T.BufferGeometry[] = [];
  private textures = new Map<string, T.Texture>();
  private croppedTextures: T.Texture[] = [];

  texture(url: string) {
    let texture = this.textures.get(url);
    if (!texture) {
      texture = new T.TextureLoader().load(url);
      texture.colorSpace = T.SRGBColorSpace;
      this.textures.set(url, texture);
    }
    return texture;
  }

  cropTexture(url: string, columns: number, rows: number, column: number, row: number) {
    const texture = this.texture(url).clone();
    texture.repeat.set(1 / columns, 1 / rows);
    texture.offset.set(column / columns, 1 - (row + 1) / rows);
    texture.needsUpdate = true;
    this.croppedTextures.push(texture);
    return texture;
  }

  private mesh(parent: T.Object3D, geometry: T.BufferGeometry, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    let material = this.materials.get(color);
    if (!material) {
      material = new T.MeshStandardMaterial({ color, roughness: .82 });
      this.materials.set(color, material);
    }
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  box(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number, flat = false) {
    return this.mesh(parent, flat ? this.cube : this.rounded, color, x, y, z, w, h, d);
  }

  orb(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    return this.mesh(parent, this.sphere, color, x, y, z, w, h, d);
  }

  disc(parent: T.Object3D, color: string, x: number, y: number, z: number, radius: number, height: number, depth = radius) {
    return this.mesh(parent, this.cylinder, color, x, y, z, radius, height, depth);
  }

  ear(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    return this.mesh(parent, this.cone, color, x, y, z, w, h, d);
  }

  ring(parent: T.Object3D, color: string, radius: number, tube: number, x: number, y: number, z: number) {
    const geometry = new T.TorusGeometry(radius, tube, 8, 24);
    this.extra.push(geometry);
    return this.mesh(parent, geometry, color, x, y, z, 1, 1, 1);
  }

  circle(parent: T.Object3D, color: string) {
    const geometry = new T.CircleGeometry(1, 24);
    this.extra.push(geometry);
    return this.mesh(parent, geometry, color, 0, 0, 0, 1, 1, 1);
  }

  trackMaterial<TMaterial extends T.Material>(material: TMaterial) {
    this.extraMaterials.push(material);
    return material;
  }

  instanced(parent: T.Object3D, color: string, positions: Array<[number, number, number, number, number, number]>) {
    const sample = this.box(parent, color, 0, 0, 0, 1, 1, 1, true);
    parent.remove(sample);
    const mesh = new T.InstancedMesh(sample.geometry, sample.material, positions.length);
    const transform = new T.Object3D();
    positions.forEach(([x, y, z, w, h, d], index) => {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    });
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  dispose() {
    for (const geometry of [this.rounded, this.cube, this.sphere, this.cylinder, this.cone, ...this.extra]) geometry.dispose();
    for (const material of this.materials.values()) material.dispose();
    for (const material of this.extraMaterials) material.dispose();
    for (const texture of [...this.textures.values(), ...this.croppedTextures]) texture.dispose();
  }
}

const wood = '#a46c3d';
const lightWood = '#d1a06a';
const sage = '#829666';
const cream = '#f1dfbc';
const terra = '#bc7050';
const blue = '#789aa3';

export function makeFurniture(id: FurnitureId, m: Models): T.Group {
  const g = new T.Group();
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    m.box(g, color, x, y, z, w, h, d);
  const disc = (color: string, x: number, y: number, z: number, r: number, h: number) => m.disc(g, color, x, y, z, r, h);
  switch (id) {
    case 'scratcher':
      disc(wood, 0, .08, 0, .57, .16);
      disc('#c8a46d', 0, .71, 0, .15, 1.28);
      for (let y = .24; y < 1.28; y += .085) {
        const rope = m.ring(g, '#b28a57', .143, .014, 0, y, 0);
        rope.rotation.x = Math.PI / 2;
      }
      for (const [x, y, r] of [[-.31, .49, .28], [.3, .93, .28], [0, 1.37, .43]]) {
        disc(lightWood, x, y, 0, r, .13);
        disc(sage, x, y + .08, 0, r * .86, .09);
      }
      break;
    case 'pillow':
      m.orb(g, '#6c835d', 0, .14, 0, .66, .15, .48);
      m.orb(g, '#9eb17e', 0, .21, 0, .62, .085, .44);
      for (const x of [-.24, .24]) for (const z of [-.17, .17]) m.orb(g, '#718760', x, .268, z, .048, .018, .048);
      break;
    case 'bed':
    case 'tunnel': {
      const tunnel = id === 'tunnel';
      const r = tunnel ? .33 : .55;
      const length = tunnel ? .79 : .93;
      const color = tunnel ? blue : '#bc8b54';
      const frame = m.ring(g, color, r, tunnel ? .055 : .10, 0, r + .04, length * .46);
      const back = m.ring(g, color, r, tunnel ? .05 : .10, 0, r + .04, -length * .43);
      frame.rotation.x = back.rotation.x = Math.PI / 2;
      // Keep the passage open: thin ribs connect the hoops without filling the entrance.
      for (let index = 0; index < 8; index++) {
        const angle = index * Math.PI / 4;
        const rib = box(color, Math.cos(angle) * r, Math.max(.09, r + Math.sin(angle) * r), 0,
          tunnel ? .045 : .075, tunnel ? .045 : .075, length * .82);
        rib.rotation.z = -angle;
      }
      if (!tunnel) {
        box('#543824', 0, .10, 0, .78, .05, .60);
        m.orb(g, cream, 0, .20, 0, .31, .12, .29);
      }
      if (tunnel) g.rotation.y = Math.PI / 2;
      frame.castShadow = back.castShadow = true;
      break;
    }
    case 'toy': {
      disc(terra, 0, .08, 0, .32, .16);
      const stem = box(wood, .04, .4, 0, .035, .64, .035);
      stem.rotation.z = -.14;
      const tip = box(wood, .18, .68, 0, .28, .035, .035);
      tip.rotation.z = -.24;
      const plume = m.orb(g, '#eeb26e', .31, .53, 0, .08, .18, .036);
      plume.rotation.z = .48;
      m.orb(g, '#dd7c54', .37, .52, .03, .045, .12, .026).rotation.z = -.29;
      break;
    }
    case 'bowl':
    case 'water':
      disc(id === 'bowl' ? terra : blue, 0, .10, 0, .36, .20);
      disc(id === 'bowl' ? '#613d25' : '#79c0d2', 0, .206, 0, .29, .023);
      m.ring(g, id === 'bowl' ? '#dd986e' : '#c9e7de', .31, .039, 0, .212, 0).rotation.x = Math.PI / 2;
      if (id === 'bowl') {
        for (const [x, z] of [[-.11, .06], [.08, -.04], [.13, .13], [-.1, -.14]]) m.orb(g, '#cd9257', x, .25, z, .076, .038, .066);
      } else {
        disc('#447e90', 0, .26, 0, .075, .16);
        m.orb(g, '#a3e9ef', 0, .36, 0, .083, .058, .083);
      }
      break;
    case 'steps':
      for (let i = 0; i < 3; i++) {
        const high = (i + 1) * .23;
        box(lightWood, (i - 1) * .42, high / 2, 0, .45, high, .94);
        box(sage, (i - 1) * .42, high + .02, 0, .39, .055, .84);
      }
      break;
    case 'rug':
      box('#79905e', 0, .023, 0, 1.62, .044, 1.16);
      for (const x of [-.71, .71]) box(cream, x, .05, 0, .035, .012, 1.08);
      for (const z of [-.47, 0, .47]) box('#c1cb93', 0, .05, z, 1.4, .012, .039);
      break;
    case 'puzzle':
      disc('#e2ad46', 0, .083, 0, .4, .16);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        disc('#815423', Math.cos(a) * .25, .167, Math.sin(a) * .25, .075, .011);
      }
      disc('#f1c466', 0, .19, 0, .114, .045);
      break;
    case 'grass':
    case 'planter':
      box(terra, 0, .18, 0, id === 'grass' ? 1.06 : 1.28, .33, .59);
      box('#785337', 0, .35, 0, 1, .025, .48);
      for (let i = 0; i < 9; i++) {
        const x = (i % 5 - 2) * .19;
        const z = i < 5 ? -.1 : .12;
        const leaf = m.orb(g, i % 2 ? '#76924d' : '#98b765', x, .50 + i % 3 * .047, z, .067, .23, .055);
        leaf.rotation.z = (i % 3 - 1) * .37;
        if (id === 'planter' && i % 2 === 0) {
          m.orb(g, i % 3 ? '#d58a91' : '#f4c486', x, .72, z, .12, .085, .12);
          m.orb(g, cream, x + .031, .762, z + .027, .035, .025, .035);
        }
      }
      break;
    case 'bench':
      for (const x of [-.6, .6]) for (const z of [-.24, .24]) box(wood, x, .28, z, .13, .56, .13);
      box(lightWood, 0, .59, 0, 1.59, .14, .67);
      for (const x of [-.6, .6]) box(wood, x, .83, -.27, .12, .52, .12);
      box(sage, 0, .96, -.29, 1.53, .31, .13);
      break;
    case 'crate':
      box(wood, 0, .24, 0, 1.12, .46, .83);
      for (const x of [-.49, .49]) box(lightWood, x, .26, .435, .115, .48, .058);
      for (const z of [-.28, 0, .28]) box(lightWood, 0, .49, z, 1.12, .08, .24);
      break;
    case 'lantern':
      box('#465147', 0, .079, 0, .53, .15, .53);
      box('#ffcf78', 0, .32, 0, .35, .35, .35);
      for (const x of [-.18, .18]) for (const z of [-.18, .18]) box('#465147', x, .36, z, .05, .48, .05);
      box('#465147', 0, .57, 0, .53, .12, .53);
      m.ring(g, wood, .10, .024, 0, .7, 0);
      break;
    case 'stool':
      for (const x of [-.24, .24]) for (const z of [-.23, .23]) box(wood, x, .27, z, .10, .52, .10);
      disc('#4f7b8a', 0, .57, 0, .42, .19);
      disc('#8aafb8', 0, .672, 0, .36, .044);
      break;
  }
  return g;
}

function windowFrame(m: Models, root: T.Group, x: number, z: number, width: number) {
  m.box(root, wood, x, 1.33, z, width + .18, 1.37, .105);
  m.box(root, '#bfd7d6', x, 1.33, z + .065, width, 1.19, .07);
  m.box(root, '#9dbe9d', x, .96, z + .11, width * .91, .39, .035);
  for (const div of [-1, 0, 1]) {
    m.box(root, cream, x + div * width / 2, 1.34, z + .15, .045, 1.24, .049);
  }
  m.box(root, cream, x, 1.34, z + .15, width, .046, .049);
  m.box(root, lightWood, x, .68, z + .12, width + .23, .105, .27);
}

function tree(m: Models, root: T.Group, x: number, z: number, scale: number) {
  m.disc(root, wood, x, .6 * scale, z, .15 * scale, 1.2 * scale);
  for (const [dx, dy, dz, radius, color] of [
    [0, 1.47, 0, .69, '#769559'], [-.41, 1.2, .09, .48, '#91aa63'],
    [.4, 1.35, -.08, .50, '#638956'], [.07, 1.90, .05, .43, '#a1b66d'],
  ] as const) {
    m.orb(root, color, x + dx * scale, dy * scale, z + dz * scale, radius * scale, radius * scale, radius * scale);
  }
}

export function makeHouse(m: Models) {
  const g = new T.Group();
  m.box(g, '#a98764', 0, -.39, 0, 16.5, .64, 14.50);
  m.box(g, '#d2b089', 0, -.14, 0, 16.25, .20, 14.26);
  m.box(g, '#c5cea8', 0, -.72, 0, 21, .22, 18.3);
  for (const id of areaIds) {
    const room = areas[id];
    m.box(g, room.color, room.x, -.055, room.z, 7.98, .11, 6.98, true);
  }
  const planks: Array<[number, number, number, number, number, number]> = [];
  for (let row = 0; row < 14; row++) for (let column = 0; column < 4; column++) {
    planks.push([-7 + column * 2, .003, .25 + row * .5, 1.983, .012, .473]);
  }
  m.instanced(g, '#dca775', planks.filter((_, i) => i % 3 !== 1));
  m.instanced(g, '#d5a16b', planks.filter((_, i) => i % 3 === 1));
  const tiles: Array<[number, number, number, number, number, number]> = [];
  for (let row = 0; row < 9; row++) for (let column = 0; column < 10; column++) {
    tiles.push([-7.6 + column * .8, .004, -6.6 + row * .77, .755, .02, .721]);
  }
  m.instanced(g, '#ecd1b0', tiles.filter((_, i) => (i + Math.floor(i / 10)) % 2 === 0));
  m.instanced(g, '#f6e3c8', tiles.filter((_, i) => (i + Math.floor(i / 10)) % 2 !== 0));
  for (const wall of houseWalls) {
    m.box(g, '#ebe0c6', wall.x, .17, wall.z, wall.halfWidth * 2, .34, wall.halfDepth * 2);
    m.box(g, '#b58e67', wall.x, .345, wall.z, wall.halfWidth * 2, .064, wall.halfDepth * 2 + .06);
  }
  // Far walls frame the dollhouse while the near side stays open to the camera.
  m.box(g, '#e6ccb3', -4, 1.09, -7.03, 8, 2.25, .22);
  m.box(g, '#c9c3d8', 4, 1.09, -7.03, 8, 2.25, .22);
  m.box(g, '#d6ddc0', -8.04, .87, 3.5, .22, 1.8, 7);
  m.box(g, '#ebd8ba', -8.04, .77, -3.5, .22, 1.59, 7);
  m.box(g, lightWood, -8.05, 1.77, 3.5, .29, .095, 7);
  windowFrame(m, g, -4.6, -6.87, 1.82);
  windowFrame(m, g, 3.1, -6.87, 1.86);
  const livingWindow = new T.Group();
  windowFrame(m, livingWindow, 0, 0, 1.93);
  livingWindow.rotateY(Math.PI / 2);
  livingWindow.position.set(-7.88, 0, 1.15);
  g.add(livingWindow);

  // Built-in counter, bed and planters hug the outer walls to leave the playable floor clear.
  for (const x of [-7.07, -6.23, -5.39, -4.55, -3.71, -2.87, -2.03, -1.19]) {
    m.box(g, '#819a7c', x, .38, -6.63, .8, .72, .58);
    m.box(g, '#dbc594', x, .52, -6.31, .21, .05, .04);
  }
  m.box(g, '#fff0d0', -4.13, .79, -6.64, 6.73, .14, .64);
  m.box(g, '#84968e', -5.35, .875, -6.58, .62, .036, .43);
  m.box(g, '#594738', -2.28, .875, -6.60, .65, .035, .43);
  m.box(g, wood, 6.47, .34, -6.52, 2.16, .46, .86);
  m.box(g, '#e2d8ec', 6.47, .60, -6.48, 2.08, .23, .89);
  m.box(g, '#aa9abe', 6.86, .73, -6.47, 1.24, .12, .91);
  m.box(g, '#faf1da', 5.75, .75, -6.50, .45, .13, .63);
  m.box(g, wood, 7.49, .62, -6.54, .11, 1.06, .94);
  m.box(g, '#dec895', 1.08, .49, -6.59, .98, .90, .66);
  for (const y of [.28, .59]) m.box(g, '#84653f', 1.08, y, -6.23, .17, .057, .065);

  for (const x of [2.6, 3.26, 3.95, 4.65, 5.32, 6.01, 6.70, 7.4]) m.box(g, '#e5d3a1', x, .36, 6.95, .095, .73, .13);
  for (const z of [.4, 1.08, 1.76, 2.45, 3.14, 3.83, 4.51, 5.20, 5.89, 6.57]) m.box(g, '#e5d3a1', 7.94, .36, z, .13, .73, .095);
  for (const y of [.22, .53]) {
    m.box(g, '#d8c18c', 5.0, y, 6.94, 5.0, .085, .11);
    m.box(g, '#d8c18c', 7.94, y, 3.5, .12, .085, 6.94);
  }
  for (const [x, z, rot] of [[3.3, .52, .12], [3.62, 1.24, -.14], [3.91, 2.01, .12], [4.06, 2.79, -.08], [3.9, 3.57, .17], [3.55, 4.32, -.13], [3.21, 5.02, .14], [2.91, 5.78, -.04]]) {
    m.box(g, '#d7caa4', x, .023, z, .75, .069, .55).rotation.y = rot;
  }
  tree(m, g, 8.62, -.35, 1.13);
  tree(m, g, 8.84, 5.33, 1.17);
  tree(m, g, -8.71, 5.73, .85);
  for (const [x, z] of [[8.83, 2.13], [8.93, 3.08], [2.17, 7.48], [6.73, 7.53], [-8.86, 2.41], [-8.8, 3.1]]) {
    m.orb(g, '#7e9b5e', x, .16, z, .50, .45, .42);
    m.orb(g, '#9db470', x - .23, .40, z + .13, .28, .36, .28);
  }
  return g;
}

export function makeCat(id: CatId, m: Models) {
  const root = new T.Group();
  const shadow = m.circle(root, '#4d4539');
  shadow.material.transparent = true;
  shadow.material.opacity = .19;
  shadow.material.depthWrite = false;
  shadow.castShadow = false;
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .014;
  shadow.scale.set(.38, .25, 1);
  root.add(shadow);

  const source = id === 'canela' || id === 'nina'
    ? { file: 'sprites.webp', columns: 3, rows: 2, column: id === 'canela' ? 0 : 1, row: 0 }
    : { file: 'catalogo.webp', columns: 5, rows: 2,
      column: ({ bento: 0, eclipse: 1, nuvem: 2, pingo: 3 } as const)[id as 'bento' | 'eclipse' | 'nuvem' | 'pingo'], row: 0 };
  const staticMap = m.cropTexture(new URL(`./assets/${source.file}`, import.meta.url).href,
    source.columns, source.rows, source.column, source.row);
  const animated = id === 'canela' || id === 'nina';
  const walkMap = animated ? m.cropTexture(new URL('./assets/gatos-animados.webp', import.meta.url).href,
    4, 2, 0, id === 'canela' ? 0 : 1) : undefined;
  const restMap = animated ? m.cropTexture(new URL('./assets/gatos-animados.webp', import.meta.url).href,
    4, 2, 3, id === 'canela' ? 0 : 1) : undefined;
  const material = m.trackMaterial(new T.SpriteMaterial({ map: staticMap, transparent: true, alphaTest: .06, depthWrite: false }));
  const sprite = new T.Sprite(material);
  sprite.center.set(.5, 0);
  sprite.position.y = .015;
  sprite.scale.set(.91, 1.12, 1);
  root.add(sprite);
  let poseMap = staticMap;

  function setPose(pose: 'idle' | 'walk' | 'rest', time: number) {
    if (walkMap && restMap) {
      if (pose === 'walk') {
        walkMap.offset.x = (Math.floor(time * 8) % 3) / 4;
        poseMap = walkMap;
      } else poseMap = pose === 'rest' ? restMap : staticMap;
    }
    if (material.map !== poseMap) { material.map = poseMap; material.needsUpdate = true; }
  }
  return { root, sprite, shadow, setPose };
}
