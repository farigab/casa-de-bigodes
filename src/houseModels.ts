import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { applyWatercolor, loadPigment } from './watercolorMaterial.ts';
import gardenAtlas from './assets/jardim.webp';
import { landscapes } from './landscapes.ts';
import type { CatId, FurnitureId } from './catalog.ts';
import { homePlan, islandCounter, verandaPosts, houseFeatures, homeWalls, type HouseFeatureId } from './house.ts';

const plants = { orchard: 0, cherry: 1, palm: 2, pine: 3, meadow: 4, ivy: 5 };

export class Models {
  readonly pigment = loadPigment();
  private rounded = new RoundedBoxGeometry(1, 1, 1, 2, .12);
  private cube = new T.BoxGeometry();
  private sphere = new T.SphereGeometry(1, 14, 10);
  private softSphere = new T.SphereGeometry(1, 28, 20);
  private cylinder = new T.CylinderGeometry(1, 1, 1, 20);
  private cone = new T.ConeGeometry(1, 1, 4);
  private materials = new Map<string, T.MeshToonMaterial>();
  private toonGradient = new T.DataTexture(new Uint8Array([
    170, 159, 145, 255,
    218, 210, 193, 255,
    255, 255, 255, 255,
  ]), 3, 1, T.RGBAFormat);
  private extraMaterials: T.Material[] = [];
  private extra: T.BufferGeometry[] = [];
  private textures = new Map<string, T.Texture>();
  private plants = new Map<number, T.PlaneGeometry>();

  constructor() {
    this.toonGradient.minFilter = T.LinearFilter;
    this.toonGradient.magFilter = T.LinearFilter;
    this.toonGradient.generateMipmaps = false;
    this.toonGradient.needsUpdate = true;
  }

  texture(url: string) {
    let texture = this.textures.get(url);
    if (!texture) {
      texture = new T.TextureLoader().load(url);
      texture.colorSpace = T.SRGBColorSpace;
      this.textures.set(url, texture);
    }
    return texture;
  }

  // The six botanical cutouts share one texture and material. Keep their feet
  // in world coordinates so zoom, occlusion and the sun's shadows still work.
  private foliage?: T.MeshLambertMaterial;
  plant(parent: T.Object3D, kind: keyof typeof plants, x: number, y: number, z: number, width: number, height = width) {
    const index = plants[kind];
    let geometry = this.plants.get(index);
    if (!geometry) {
      geometry = this.trackGeometry(new T.PlaneGeometry());
      geometry.translate(0, .5, 0);
      const uv = geometry.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, (index % 3 + uv.getX(i)) / 3, (1 - Math.floor(index / 3) + uv.getY(i)) / 2);
      }
      this.plants.set(index, geometry);
    }
    this.foliage ??= this.trackMaterial(new T.MeshLambertMaterial({
      map: this.texture(gardenAtlas), alphaTest: .12, transparent: true,
      color: '#ceded6', depthWrite: false, side: T.DoubleSide, forceSinglePass: true,
    }));
    const mesh = new T.Mesh(geometry, this.foliage);
    mesh.position.set(x, y - height * .06, z);
    mesh.scale.set(width, height, 1);
    mesh.rotation.x = -.36;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  windowView(parent: T.Object3D, x: number, y: number, z: number, w: number, h: number, image = landscapes.home) {
    const plane = this.trackGeometry(new T.PlaneGeometry(w, h));
    const material = this.trackMaterial(new T.MeshLambertMaterial({
      map: this.texture(image), emissive: '#6d614a', emissiveMap: this.texture(image),
    }));
    const view = new T.Mesh(plane, material);
    view.position.set(x, y, z);
    parent.add(view);
  }

  private mesh(parent: T.Object3D, geometry: T.BufferGeometry, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    let material = this.materials.get(color);
    if (!material) {
      material = new T.MeshToonMaterial({ color, gradientMap: this.toonGradient });
      applyWatercolor(material, this.pigment);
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

  softOrb(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    return this.mesh(parent, this.softSphere, color, x, y, z, w, h, d);
  }

  tube(parent: T.Object3D, color: string, points: Array<[number, number, number]>, radius: number) {
    const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
    const geometry = new T.TubeGeometry(curve, 22, radius, 8, false);
    this.extra.push(geometry);
    return this.mesh(parent, geometry, color, 0, 0, 0, 1, 1, 1);
  }

  catEar(parent: T.Object3D, color: string, x: number, y: number, z: number, side: number, width = .23, height = .25) {
    const shape = new T.Shape();
    shape.moveTo(-.5, -.08);
    shape.quadraticCurveTo(-.42, .66, 0, 1);
    shape.quadraticCurveTo(.4, .67, .5, -.08);
    shape.quadraticCurveTo(0, -.25, -.5, -.08);
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: .12, bevelEnabled: true, bevelSegments: 3, bevelSize: .075,
      bevelThickness: .045, steps: 1, curveSegments: 10,
    });
    geometry.translate(0, 0, -.06);
    this.extra.push(geometry);
    const ear = this.mesh(parent, geometry, color, x, y, z, width, height, .5);
    ear.rotation.z = -side * .16;
    return ear;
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

  trackGeometry<TGeometry extends T.BufferGeometry>(geometry: TGeometry) {
    this.extra.push(geometry);
    return geometry;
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
    for (const geometry of [this.rounded, this.cube, this.sphere, this.softSphere, this.cylinder, this.cone, ...this.extra]) geometry.dispose();
    for (const material of this.materials.values()) material.dispose();
    for (const material of this.extraMaterials) material.dispose();
    for (const texture of this.textures.values()) texture.dispose();
    this.pigment.dispose();
    this.toonGradient.dispose();
  }
}

const wood = '#886048';
const lightWood = '#bd936a';
const sage = '#708b78';
const cream = '#f1dfbc';
const terra = '#bc7050';
const blue = '#789aa3';

export function makeFurniture(id: FurnitureId, m: Models) {
  const g = new T.Group();
  let react: ((time: number, active: boolean) => void) | undefined;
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
      // Soft raised piping makes the cushion read as sewn fabric instead of two blobs.
      for (const z of [-.39, .39]) {
        const seam = m.tube(g, '#d0d5ad', [[-.43, .24, z], [-.22, .28, z * 1.04], [0, .29, z * 1.05], [.22, .28, z * 1.04], [.43, .24, z]], .012);
        seam.castShadow = false;
      }
      break;
    case 'bed':
    case 'tunnel': {
      const tunnel = id === 'tunnel';
      const r = tunnel ? .46 : .55;
      const length = tunnel ? 1.44 : .93;
      const color = tunnel ? blue : '#bc8b54';
      for (const z of tunnel ? [-.69, -.27, .27, .69] : [-.4, -.19, .04, .25, .44]) {
        m.ring(g, tunnel ? '#b1c9c9' : lightWood, r, tunnel ? .045 : .056, 0, r + .04, z);
      }
      for (let index = 0; index < 16; index++) {
        const angle = index * Math.PI / 8;
        if (Math.sin(angle) < -.6) continue;
        const rib = box(index % 2 ? color : (tunnel ? '#577f89' : '#aa7647'),
          Math.cos(angle) * r, r + .04 + Math.sin(angle) * r, 0,
          .063, r * .40, length * .96);
        rib.rotation.z = angle;
      }
      if (tunnel) {
        g.rotation.y = Math.PI / 2;
      } else {
        box('#543824', 0, .10, 0, .78, .05, .60);
        m.orb(g, cream, 0, .13, 0, .40, .055, .36);
        box(wood, 0, .42, -.43, .61, .5, .07);
      }
      break;
    }
    case 'toy': {
      disc(terra, 0, .08, 0, .32, .16);
      const stem = box(wood, .04, .4, 0, .035, .64, .035);
      stem.rotation.z = -.14;
      const lure = new T.Group();
      lure.position.set(.10, .68, 0);
      g.add(lure);
      m.box(lure, wood, .08, 0, 0, .28, .035, .035).rotation.z = -.24;
      const plume = m.orb(lure, '#eeb26e', .21, -.15, 0, .08, .18, .036);
      plume.rotation.z = .48;
      m.orb(lure, '#dd7c54', .27, -.16, .03, .045, .12, .026).rotation.z = -.29;
      let angle = 0;
      let angularVelocity = 0;
      let lastTime = 0;
      let wasActive = false;
      react = (time, active) => {
        const dt = lastTime ? Math.min(.05, Math.max(0, time - lastTime)) : .016;
        lastTime = time;
        if (active && !wasActive) angularVelocity += .95;
        if (active) angularVelocity += Math.sin(time * 13) * .8 * dt;
        angularVelocity += (-angle * 16 - angularVelocity * 4.2) * dt;
        angle = Math.max(-.62, Math.min(.62, angle + angularVelocity * dt));
        lure.rotation.z = angle;
        wasActive = active;
      };
      break;
    }
    case 'bowl':
    case 'water':
      disc(id === 'bowl' ? terra : blue, 0, .10, 0, .36, .20);
      disc(id === 'bowl' ? '#d98c61' : '#6c9da7', 0, .17, 0, .325, .085);
      disc(id === 'bowl' ? '#613d25' : '#79c0d2', 0, .206, 0, .29, .023);
      m.ring(g, id === 'bowl' ? '#dd986e' : '#c9e7de', .31, .039, 0, .212, 0).rotation.x = Math.PI / 2;
      if (id === 'bowl') {
        for (const [x, z] of [[-.11, .06], [.08, -.04], [.13, .13], [-.1, -.14]]) m.orb(g, '#cd9257', x, .25, z, .076, .038, .066);
      } else {
        disc('#447e90', 0, .26, 0, .075, .16);
        const jet = m.orb(g, '#a3e9ef', 0, .36, 0, .083, .058, .083);
        const ripple = m.ring(g, '#b8e4df', .16, .013, 0, .224, 0);
        ripple.rotation.x = Math.PI / 2;
        react = (time, active) => {
          jet.position.y = .36 + Math.sin(time * 6) * .028;
          ripple.scale.setScalar(.9 + Math.sin(time * (active ? 8 : 3)) * .32);
        };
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
      for (let i = -5; i <= 5; i++) {
        box(i % 2 ? '#9ead75' : '#b5c287', 0, .048, i * .092, 1.40, .014, .036);
        for (const side of [-1, 1]) box(cream, side * .80, .03, i * .10, .10, .025, .035);
      }
      break;
    case 'puzzle':
      disc('#e2ad46', 0, .083, 0, .4, .16);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        disc('#815423', Math.cos(a) * .25, .167, Math.sin(a) * .25, .075, .011);
      }
      const cover = disc('#f1c466', 0, .19, 0, .114, .045);
      react = (time, active) => { cover.position.x = active ? Math.sin(time * 5) * .13 : 0; };
      break;
    case 'grass':
    case 'planter':
      box(terra, 0, .18, 0, id === 'grass' ? 1.06 : 1.28, .33, .59);
      box('#785337', 0, .35, 0, 1, .025, .48);
      const foliage = new T.Group();
      g.add(foliage);
      for (let i = 0; i < 9; i++) {
        const x = (i % 5 - 2) * .19;
        const z = i < 5 ? -.1 : .12;
        const leaf = m.orb(foliage, i % 2 ? '#76924d' : '#98b765', x, .50 + i % 3 * .047, z, .067, .23, .055);
        leaf.rotation.z = (i % 3 - 1) * .37;
        if (id === 'planter' && i % 2 === 0) {
          m.orb(foliage, i % 3 ? '#d58a91' : '#f4c486', x, .72, z, .12, .085, .12);
          m.orb(foliage, cream, x + .031, .762, z + .027, .035, .025, .035);
        }
      }
      react = (time, active) => { foliage.rotation.z = active ? Math.sin(time * 5) * .055 : 0; };
      break;
    case 'bench':
      for (const x of [-.6, .6]) for (const z of [-.24, .24]) box(wood, x, .28, z, .13, .56, .13);
      box(lightWood, 0, .59, 0, 1.59, .14, .67);
      for (const x of [-.6, .6]) box(wood, x, .83, -.27, .12, .52, .12);
      box(sage, 0, .96, -.29, 1.53, .31, .13);
      for (const z of [-.21, 0, .21]) box('#ddaf76', 0, .649, z, 1.54, .028, .17);
      for (const y of [.89, 1.02]) box('#a6b38b', 0, y, -.215, 1.45, .065, .035);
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
      const flame = m.orb(g, '#ffe6a6', 0, .32, 0, .12, .15, .12);
      const lanternLight = new T.PointLight('#ffc76f', 2.8, 4.8, 2);
      lanternLight.position.set(0, .34, 0);
      g.add(lanternLight);
      react = time => {
        lanternLight.intensity = 2.8 + Math.sin(time * 8) * .18 + Math.sin(time * 13) * .08;
        flame.scale.y = .15 * (1 + Math.sin(time * 10) * .06);
      };
      break;
    case 'stool':
      for (const x of [-.24, .24]) for (const z of [-.23, .23]) box(wood, x, .27, z, .10, .52, .10);
      disc('#4f7b8a', 0, .57, 0, .42, .19);
      disc('#8aafb8', 0, .672, 0, .36, .044);
      break;
    case 'cardboard':
      box('#ae794c', 0, .06, 0, 1.08, .12, .85);
      for (const side of [-1, 1]) {
        box('#cb9864', side * .51, .25, 0, .064, .44, .85);
        box('#deb888', side * .58, .43, 0, .23, .044, .85).rotation.z = -side * .32;
      }
      box('#bc8958', 0, .27, -.41, 1.04, .44, .06);
      box('#d4a573', 0, .16, .41, 1.04, .24, .06);
      box('#efd6a7', .25, .17, .446, .23, .134, .012).rotation.z = -.08;
      for (const x of [.18, .23, .29, .32]) box('#946848', x, .17, .456, .015, .06, .009);
      break;
    case 'yarn': {
      const ball = new T.Group();
      ball.position.y = .29;
      g.add(ball);
      m.orb(ball, '#b55768', 0, 0, 0, .30, .28, .29);
      for (let i = 0; i < 11; i++) {
        const y = (i - 5) * .041;
        const radius = .28 * Math.sqrt(1 - (y / .28) ** 2);
        m.ring(ball, i % 2 ? '#e79198' : '#cd6c7e', radius, .020, 0, y, 0).rotation.set(1.32, 0, .42);
      }
      m.tube(g, '#c97081', [[-.38, .03, .31], [-.25, .02, .24], [-.08, .06, .29], [.04, .12, .20]], .022);
      let x = 0;
      let velocity = 0;
      let lastTime = 0;
      let nextPaw = 0;
      let wasActive = false;
      react = (time, active) => {
        const dt = lastTime ? Math.min(.05, Math.max(0, time - lastTime)) : .016;
        lastTime = time;
        if (active && !wasActive) velocity += .9;
        if (active && time >= nextPaw) {
          velocity += x > .02 ? -.78 : x < -.02 ? .78 : (Math.sin(time * 9) < 0 ? -.78 : .78);
          nextPaw = time + .72;
        }
        x += velocity * dt;
        if (Math.abs(x) > .18) { x = Math.sign(x) * .18; velocity *= -.42; }
        velocity *= Math.exp(-(active ? 1.8 : 3.4) * dt);
        ball.position.x = x;
        ball.rotation.z -= velocity * dt / .30;
        wasActive = active;
      };
      break;
    }
    case 'hammock': {
      for (const x of [-.64, .64]) {
        box(wood, x, .075, 0, .22, .15, .97);
        for (const z of [-.39, .39]) box(lightWood, x, .37, z, .14, .68, .13);
      }
      const sling = new T.Group();
      sling.position.y = .43;
      g.add(sling);
      for (let i = -5; i <= 5; i++) {
        const z = i * .067;
        m.tube(sling, i % 2 ? '#a7c5c5' : '#648e99',
          [[-.65, .23, z], [-.36, .052, z], [0, -.055, z], [.36, .052, z], [.65, .23, z]], .047);
      }
      react = (time, active) => { sling.rotation.x = active ? Math.sin(time * 3.6) * .09 : 0; };
      break;
    }
    case 'mat': {
      box('#52765d', 0, .035, 0, 1.33, .07, .90);
      const felt = new T.Group();
      g.add(felt);
      for (let i = 0; i < 30; i++) {
        const x = (i % 6 - 2.5) * .184;
        const z = (Math.floor(i / 6) - 2) * .14;
        const fold = m.box(felt, ['#cbad64', '#9bb080', '#d58b80'][i % 3], x, .111 + i % 2 * .036, z, .14, .14, .065);
        fold.rotation.set(.19, i * 1.7, i % 2 ? .28 : -.3);
      }
      react = (time, active) => { felt.scale.y = active ? .94 + Math.sin(time * 9) * .08 : 1; };
      break;
    }
    case 'track': {
      disc('#ad635d', 0, .062, 0, .65, .124);
      disc('#583e3d', 0, .12, 0, .54, .03);
      disc('#d58e80', 0, .15, 0, .35, .07);
      m.ring(g, '#eab2a0', .61, .061, 0, .151, 0).rotation.x = Math.PI / 2;
      m.ring(g, '#f0c4a9', .32, .037, 0, .181, 0).rotation.x = Math.PI / 2;
      const ball = m.orb(g, '#f6c75c', .46, .23, 0, .098, .098, .098);
      let angle = 0;
      let angularVelocity = 0;
      let lastTime = 0;
      let nextPaw = 0;
      let wasActive = false;
      react = (time, active) => {
        const dt = lastTime ? Math.min(.05, Math.max(0, time - lastTime)) : .016;
        lastTime = time;
        if (active && !wasActive) angularVelocity += 2.5;
        if (active && time >= nextPaw) { angularVelocity += 1.8; nextPaw = time + .68; }
        angularVelocity *= Math.exp(-(active ? .65 : 2.4) * dt);
        angle += angularVelocity * dt;
        ball.position.set(Math.cos(angle) * .46, .23, Math.sin(angle) * .46);
        wasActive = active;
      };
      break;
    }
    case 'feeder':
      for (const x of [-.47, .47]) box(wood, x, .12, 0, .14, .24, .62);
      box(lightWood, 0, .25, 0, 1.17, .10, .63);
      for (const x of [-.30, .30]) {
        m.disc(g, blue, x, .33, 0, .25, .10);
        m.ring(g, '#cbebe3', .21, .032, x, .39, 0).rotation.x = Math.PI / 2;
        m.disc(g, x < 0 ? '#78adbd' : '#79513c', x, .374, 0, .212, .023);
      }
      for (const [x, z] of [[.18, .04], [.39, -.05], [.30, .10], [.25, -.12]]) {
        m.orb(g, '#d3a46c', x, .40, z, .054, .035, .05);
      }
      break;
    case 'tower':
      box(wood, 0, .07, 0, 1.46, .14, 1.09);
      for (const x of [-.43, .43]) {
        const height = x < 0 ? .94 : 1.28;
        m.disc(g, lightWood, x, height / 2 + .09, 0, .12, height);
        for (let y = .21; y < height; y += .08) m.ring(g, '#bc8e60', .12, .012, x, y, 0).rotation.x = Math.PI / 2;
        box(lightWood, x, height + .075, 0, .62, .09, .71);
        box('#a5b785', x, height + .14, 0, .59, .08, .67);
      }
      box(lightWood, 0, 1.39, 0, 1.10, .13, .82);
      box(sage, 0, 1.49, 0, 1.03, .09, .76);
      box('#b1bf93', 0, 1.57, -.35, 1.01, .15, .095);
      break;
    case 'bell': {
      box(wood, 0, .06, 0, .89, .12, .70);
      m.tube(g, '#775d47', [[-.33, .09, 0], [-.33, .67, 0], [-.19, .94, 0], [.06, .97, 0], [.24, .83, 0]], .043);
      const chime = new T.Group();
      chime.position.set(.23, .85, 0);
      g.add(chime);
      m.disc(chime, wood, 0, -.13, 0, .023, .26);
      m.orb(chime, '#daa74c', 0, -.34, 0, .16, .154, .16);
      m.disc(chime, '#b7823a', 0, -.45, 0, .177, .065);
      m.orb(chime, '#f5d48a', 0, -.51, 0, .044, .05, .044);
      let angle = 0;
      let angularVelocity = 0;
      let lastTime = 0;
      let nextTap = 0;
      let wasActive = false;
      react = (time, active) => {
        const dt = lastTime ? Math.min(.05, Math.max(0, time - lastTime)) : .016;
        lastTime = time;
        if (active && !wasActive) angularVelocity += .9;
        if (active && time >= nextTap) { angularVelocity += .42; nextTap = time + .55; }
        angularVelocity += (-angle * 18 - angularVelocity * 3.2) * dt;
        angle = Math.max(-.52, Math.min(.52, angle + angularVelocity * dt));
        chime.rotation.z = angle;
        wasActive = active;
      };
      break;
    }
  }
  return Object.assign(g, { react });
}

function windowFrame(m: Models, root: T.Group, x: number, z: number, width: number) {
  m.box(root, wood, x, 1.33, z, width + .18, 1.37, .105);
  m.windowView(root, x, 1.33, z + .105, width, 1.19);
  for (const div of [-1, 0, 1]) {
    m.box(root, cream, x + div * width / 2, 1.34, z + .15, .045, 1.24, .049);
  }
  m.box(root, cream, x, 1.34, z + .15, width, .046, .049);
  m.box(root, lightWood, x, .68, z + .12, width + .23, .105, .27);
}

export function makeHouse(m: Models) {
  const g = new T.Group();
  const featureReact: Partial<Record<HouseFeatureId, (time: number, active: boolean) => void>> = {};
  const { areas } = homePlan;
  m.box(g, '#a67a54', 0, -.39, 0, 24.45, .65, 18.45);
  m.box(g, '#ebc18d', 0, -.13, 0, 24.26, .19, 18.26);
  m.box(g, '#88a18d', 0, -.65, 0, 27.8, .24, 20.6);
  for (const room of Object.values(areas)) {
    m.box(g, room.color, room.x, -.055, room.z, 2 * (12 - Math.abs(room.x)), .11, 9, true);
  }
  type Instance = [number, number, number, number, number, number];
  const planks: Instance[] = [];
  const tiles: Instance[] = [];
  const deck: Instance[] = [];
  for (let row = 0; row < 18; row++) {
    for (let col = 0; col < 5; col++) {
      planks.push([-11 + col * 2, .003, .25 + row * .5, 1.98, .012, .48]);
    }
    deck.push([-.3, .01, .25 + row * .5, 3.4, .03, .47]);
  }
  m.instanced(g, '#d1a27b', planks.filter((_, i) => i % 3 !== 1));
  m.instanced(g, '#c59774', planks.filter((_, i) => i % 3 === 1));
  m.instanced(g, '#ad815f', deck);
  for (let row = 0; row < 12; row++) for (let col = 0; col < 16; col++) {
    tiles.push([-11.625 + col * .75, .004, -8.625 + row * .75, .728, .02, .728]);
  }
  for (const [parity, color] of ['#b4c3b8', '#f0e3c7'].entries()) {
    m.instanced(g, color, tiles.filter((_, i) => (i + Math.floor(i / 16)) % 2 === parity));
  }
  // Woven borders frame the open play areas.
  for (const [x, z, base, trim] of [
    [-7, 4.5, '#bc634c', '#ffcf98'], [6, -4.5, '#698f91', '#e4d5b3'],
  ] as const) {
    m.box(g, base, x, .02, z, 4.8, .03, 3.3);
    m.box(g, trim, x, .04, z, 4.55, .02, 3.05);
    m.box(g, base, x, .055, z, 4.37, .015, 2.87);
    for (let i = -2; i <= 2; i++) {
      const size = i === 0 ? .59 : .25;
      m.box(g, trim, x + i * .73, .07, z, size, .015, size, true).rotation.y = Math.PI / 4;
    }
  }
  for (const wall of homeWalls) {
    m.box(g, cream, wall.x, .17, wall.z, wall.halfWidth * 2, .34, wall.halfDepth * 2);
    m.box(g, lightWood, wall.x, .345, wall.z, wall.halfWidth * 2, .064, wall.halfDepth * 2 + .06);
  }
  for (const x of [-6, 6]) {
    m.box(g, x < 0 ? '#e4d5b6' : '#c1b6c8', x, 1.19, -9.04, 12, 2.42, .22);
    m.box(g, cream, x, .13, -8.89, 12, .18, .09);
    m.box(g, lightWood, x, 2.38, -9.04, 12, .09, .25);
  }
  for (const x of [-10, -6.4, 2, 6]) {
    windowFrame(m, g, x, -8.87, 2.45);
    for (const side of [-1, 1]) {
      m.box(g, x < 0 ? '#92b5a0' : '#b38297', x + side * 1.23, 1.38, -8.62, .29, 1.52, .14);
      m.box(g, cream, x + side * 1.23, 1.22, -8.53, .3, .08, .06);
    }
  }
  // Pantry and library flank the central passage.
  for (const x of [-1.58, 4.04]) {
    m.box(g, wood, x, 1, -8.63, 1.23, 2, .48);
    for (let row = 0; row < 4; row++) {
      m.box(g, lightWood, x, .16 + row * .46, -8.38, 1.25, .08, .26);
      for (let i = 0; i < 5; i++) {
        const h = .24 + ((i + row) % 3) * .06;
        m.box(g, ['#d47c59', '#89ae9a', '#f2c576', '#edd9bd'][(i + row) % 4],
          x - .42 + i * .21, .2 + row * .46 + h / 2, -8.35, .18, h, .18);
      }
    }
  }
  const kitchen = new T.Group();
  kitchen.position.set(-2.7, 0, -2);
  const bedroom = new T.Group();
  bedroom.position.set(4, 0, -2);
  g.add(kitchen, bedroom);

  // Built-in counter, bed and planters hug the outer walls to leave the playable floor clear.
  for (const x of [-7.07, -6.23, -5.39, -4.55, -3.71, -2.87, -2.03, -1.19]) {
    m.box(kitchen, '#819a7c', x, .38, -6.63, .8, .72, .58);
    m.box(kitchen, '#dbc594', x, .52, -6.31, .21, .05, .04);
  }
  m.box(kitchen, '#fff0d0', -4.13, .79, -6.64, 6.73, .14, .64);
  // Keep the herbs on the counter, clear of the furniture slots.
  for (const x of [-7.08, -.99]) {
    m.disc(kitchen, '#b76645', x, 1.01, -6.6, .19, .3);
    m.disc(kitchen, '#ecaa78', x, 1.14, -6.6, .215, .08);
    for (const side of [-1, 0, 1]) {
      m.orb(kitchen, side ? '#549169' : '#86ad5a', x + side * .12, 1.28, -6.6, .09, .23, .12).rotation.z = -side * .65;
    }
  }
  // Cabinet fronts, brass pulls and a tiled backsplash give the kitchen a clear focal wall.
  for (const x of [-6.65, -5.81, -4.97, -4.13, -3.29, -2.45, -1.61]) {
    m.box(kitchen, '#91a789', x, .36, -6.333, .70, .46, .035);
    m.box(kitchen, '#d5bc87', x, .39, -6.298, .11, .045, .035);
  }
  m.box(kitchen, '#84968e', -5.35, .875, -6.58, .62, .036, .43);
  m.box(kitchen, '#526a68', -5.35, .853, -6.58, .44, .018, .26);
  m.tube(kitchen, '#b7c7be', [[-5.35, .91, -6.78], [-5.35, 1.15, -6.78], [-5.35, 1.18, -6.59], [-5.35, 1.06, -6.55]], .035);
  m.box(kitchen, '#594738', -2.28, .875, -6.60, .65, .035, .43);
  for (const [x, z] of [[-2.45, -6.69], [-2.12, -6.69], [-2.45, -6.48], [-2.12, -6.48]]) {
    m.ring(kitchen, '#302923', .077, .014, x, .906, z).rotation.x = Math.PI / 2;
  }
  // Hanging shelves and a small herb pot make the counter feel lived in.
  m.box(kitchen, '#a87549', -1.23, 1.62, -6.79, 1.15, .08, .30);
  for (const x of [-1.65, -1.23, -.81]) {
    m.box(kitchen, '#e5d7bd', x, 1.78, -6.82, .24, .28, .22);
    m.box(kitchen, '#c59a67', x, 1.63, -6.82, .27, .035, .25);
  }
  m.box(bedroom, wood, 6.47, .34, -6.52, 2.16, .46, .86);
  m.box(bedroom, '#e2d8ec', 6.47, .60, -6.48, 2.08, .23, .89);
  m.box(bedroom, '#aa9abe', 6.86, .73, -6.47, 1.24, .12, .91);
  for (const x of [6.38, 6.52]) m.box(bedroom, '#f7d7b5', x, .76, -6.47, .075, .09, .93);
  m.box(bedroom, '#faf1da', 5.75, .75, -6.50, .45, .13, .63);
  m.box(bedroom, wood, 7.49, .62, -6.54, .11, 1.06, .94);
  // Bedside drawers and a framed print add scale and detail to the bedroom.
  m.box(bedroom, '#9c866f', 4.72, .37, -6.47, .82, .62, .70);
  m.box(bedroom, '#c0a07c', 4.72, .69, -6.43, .88, .10, .76);
  m.disc(bedroom, '#996745', 4.85, .78, -6.4, .16, .08);
  m.disc(bedroom, '#996745', 4.85, .94, -6.4, .045, .32);
  m.disc(bedroom, '#ffcb78', 4.85, 1.18, -6.4, .25, .3);
  m.disc(bedroom, '#fff0b6', 4.85, 1.04, -6.4, .26, .045);
  for (const y of [.28, .48]) {
    m.box(bedroom, '#d8c39b', 4.72, y, -6.105, .30, .04, .035);
    m.orb(bedroom, '#80634e', 4.72, y, -6.075, .035, .035, .018);
  }
  m.box(bedroom, '#9b7854', 4.37, 1.45, -6.89, 1.17, 1.18, .07);
  m.box(bedroom, '#f0e5c9', 4.37, 1.45, -6.84, 1.04, 1.05, .035);
  m.orb(bedroom, '#d89b84', 4.19, 1.5, -6.80, .24, .32, .03);
  m.orb(bedroom, '#839b76', 4.56, 1.42, -6.80, .21, .40, .03);

  const counter = new T.Group();
  counter.position.set(islandCounter.x, 0, islandCounter.z);
  g.add(counter);
  m.box(counter, '#719989', 0, .41, 0, 2.85, .82, 1.12);
  m.box(counter, '#e7ab73', 0, .88, 0, islandCounter.halfWidth * 2, .14, islandCounter.halfDepth * 2);
  for (const x of [-.92, 0, .92]) {
    m.box(counter, '#89ae98', x, .44, .56, .84, .64, .06);
    m.box(counter, '#f2cf8e', x, .63, .61, .27, .05, .04);
  }
  m.orb(counter, cream, .77, .98, 0, .45, .17, .37);
  for (const [i, color] of ['#c85339', '#f5a12d', '#a0be60'].entries()) {
    m.orb(counter, color, .56 + i * .2, 1.16, i % 2 ? .1 : -.08, .15, .15, .15);
  }
  m.box(counter, cream, -.87, .965, 0, .68, .04, 1.32);
  for (const x of [-1.08, -.66]) m.box(counter, '#c9795d', x, .99, 0, .065, .02, 1.32);
  // A flat woven runner along the island leaves the aisle walkable.
  m.box(g, '#699b8a', -6, .02, -3.18, 3.1, .025, .86);
  for (const x of [-7.35, -7.2, -4.8, -4.65]) m.box(g, cream, x, .037, -3.18, .07, .012, .84);

  // The veranda opens onto two branches of the path, one to each room.
  for (let i = 0; i < 9; i++) {
    const x = 1.8 + i * .96;
    m.box(g, '#e6d6b1', x, .025, 4.5 - Math.sin(i * .35) * 1.64, .86, .055, .68).rotation.y = .13 * Math.cos(i);
    if (i < 4) m.box(g, '#e6d6b1', 5.55 - i * .27, .025, .38 + i * .72, .84, .055, .58).rotation.y = -.18;
  }
  for (let i = 0; i <= 14; i++) {
    m.box(g, cream, 1.5 + i * .74, .32, 8.96, .115, .64, .115);
  }
  for (const y of [.21, .48]) m.box(g, '#e1bf89', 6.7, y, 8.95, 10.5, .09, .1);
  for (const { x: postX, z } of verandaPosts) {
    m.box(g, wood, -2, 1.2, z, .18, 2.4, .18);
    m.box(g, lightWood, -.45, 2.38, z, 3.5, .14, .2);
    m.box(g, wood, postX, 1.2, z, .16, 2.4, .16);
    m.plant(g, 'ivy', -.37, 1.17, z + .28, 3.8, 1.75);
  }
  // A low garden bed, stepping-stone border and colorful flowers make the yard read as a garden.
  const flowerbed = houseFeatures.flowerbed;
  m.box(g, '#8a6844', flowerbed.x, .13, flowerbed.z, 1.45, .24, 1.04);
  m.box(g, '#58472f', flowerbed.x, .27, flowerbed.z, 1.31, .06, .90);
  const blossoms = new T.Group();
  blossoms.name = 'FlowerbedBlossoms';
  blossoms.position.set(flowerbed.x, 0, flowerbed.z);
  g.add(blossoms);
  for (let i = 0; i < 12; i++) {
    const x = (i % 4 - 1.5) * .34;
    const z = (Math.floor(i / 4) - 1) * .30;
    m.orb(blossoms, i % 3 === 0 ? '#e6a1a0' : i % 3 === 1 ? '#f1d27c' : '#c0a2d5', x, .51 + (i % 2) * .07, z, .12, .11, .12);
    m.orb(blossoms, '#f7edc9', x, .54 + (i % 2) * .07, z - .015, .04, .04, .04);
  }
  featureReact.flowerbed = (time, active) => { blossoms.rotation.z = active ? Math.sin(time * 5) * .055 : 0; };
  // A tiny pond and stepping stones create a second point of interest in the open lawn.
  const pond = houseFeatures.pond;
  const pondBody = new T.Group();
  pondBody.name = 'PondWater';
  pondBody.scale.set(pond.width / 2.24, 1, pond.depth / 1.34);
  pondBody.position.set(pond.x, 0, pond.z);
  g.add(pondBody);
  m.orb(pondBody, '#816b4b', 0, .08, 0, 1.12, .13, .67);
  const water = m.orb(pondBody, '#82bac1', 0, .15, 0, .98, .08, .54);
  m.orb(pondBody, '#c4e0d4', -.24, .205, -.13, .21, .018, .07);
  for (let i = 0; i < 9; i++) {
    const angle = Math.PI * (.07 + i * .11);
    m.orb(pondBody, i % 2 ? '#b0a685' : '#cec0a1', Math.cos(angle) * 1.04, .15,
      Math.sin(angle) * .62, .15, .1, .105);
  }
  const lilyPads = new T.Group();
  lilyPads.name = 'PondLilyPads';
  pondBody.add(lilyPads);
  for (const [x, z] of [[-.55, -.35], [.17, .27], [.52, -.32]]) {
    m.orb(lilyPads, '#96ae6d', x, .26, z, .14, .24, .08).rotation.z = .3;
    m.orb(lilyPads, '#b5c77e', x + .1, .24, z + .04, .12, .20, .07).rotation.z = -.35;
  }
  featureReact.pond = (time, active) => {
    water.scale.x = .98 + Math.sin(time * 4) * (active ? .035 : .012);
    water.scale.z = .54 + Math.sin(time * 3.2) * (active ? .025 : .008);
    lilyPads.rotation.y = active ? Math.sin(time * 2.7) * .035 : 0;
  };
  for (const [x, z, scale] of [[-12.83, -6, 1.22], [-12.9, 1, 1.04], [-12.76, 7, .94],
    [12.75, -7, 1.28], [12.9, -1.1, 1.4], [12.77, 6.4, 1.13]]) {
    const blossom = x < 0 ? z < -5 : z > 6;
    m.plant(g, blossom ? 'cherry' : 'orchard', x, -.49, z, Math.sign(x) * 2.8 * scale, 3.1 * scale);
  }
  for (const [x, z] of [[-12.7, 4], [-12.7, -3], [12.7, 3], [12.7, -4.5], [3, 9.45], [10, 9.45]]) {
    m.plant(g, 'meadow', x, -.46, z, Math.sign(z) * 2.15, 1.4 + .35 * Math.sin(x + z));
  }
  for (const x of [-10, -6.4, 2, 6]) {
    m.plant(g, 'ivy', x, 1.56, -8.44, Math.sign(x) * 2.64, 1.12 + .16 * Math.cos(x));
  }
  for (const x of [-11.2, -9.4, -4.5, -3.1, 4.7, 8.8, 11.9]) {
    const size = 1.85 + .88 * Math.cos(x);
    m.plant(g, 'meadow', x, -.49, 9.85 + .13 * Math.cos(x), Math.sign(Math.sin(x)) * size, size * .73);
  }
  g.userData.featureReact = featureReact;
  return g;
}

/** Painted cat sprites share the world depth buffer; this root keeps movement and hit testing in world space. */
export function makeCat(_id: CatId, m: Models) {
  const root = new T.Group();
  root.name = 'CatRoot';
  const shadow = m.circle(root, '#4d4539');
  shadow.material.transparent = true;
  shadow.material.opacity = 0;
  shadow.material.depthWrite = false;
  shadow.castShadow = false;
  shadow.visible = false;
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .014;
  shadow.scale.set(.32, .17, 1);
  function animate(_time: number, _moving: boolean, _resting: boolean, _playing: boolean, _action?: 'sip' | 'sniff' | 'crawl' | 'sit') { }
  return { root, shadow, animate };
}

/** Procedural fallback retained for older preview callers. */
export function makeCat3d(id: CatId, m: Models) {
  const root = new T.Group();
  root.name = 'CatRoot';
  const shadow = m.circle(root, '#4d4539');
  shadow.material.transparent = true;
  shadow.material.opacity = .19;
  shadow.material.depthWrite = false;
  shadow.castShadow = false;
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .014;
  shadow.scale.set(.38, .25, 1);
  root.add(shadow);

  const coats: Record<CatId, { base: string; light: string; dark: string; eye: string; accent?: string }> = {
    canela: { base: '#d88843', light: '#f5c887', dark: '#8b4b2f', eye: '#75a94e' },
    nina: { base: '#eee1c7', light: '#fff4dc', dark: '#62473e', eye: '#77a9ad' },
    bento: { base: '#b9aa92', light: '#eee1cb', dark: '#66584e', eye: '#c69142' },
    eclipse: { base: '#26252c', light: '#48434c', dark: '#15151b', eye: '#e7c65f' },
    nuvem: { base: '#eee6da', light: '#fff7ed', dark: '#a39491', eye: '#73a4a2' },
    pingo: { base: '#f1eee6', light: '#fff9eb', dark: '#38363b', eye: '#87a950', accent: '#d9874b' },
    moka: { base: '#bd7737', light: '#f3d6a0', dark: '#6f3927', eye: '#9cae4b' },
    salem: { base: '#25242a', light: '#f4eee2', dark: '#15151a', eye: '#d7ae54' },
  };
  const breeds: Record<CatId, { body: [number, number, number]; head: [number, number, number]; ears: [number, number]; legs: number; tail: number; tailLength: number; fluffy?: boolean; bobtail?: boolean }> = {
    canela: { body: [.30, .29, .40], head: [.39, .365, .34], ears: [.21, .23], legs: .78, tail: .064, tailLength: 1 },
    nina: { body: [.27, .28, .41], head: [.365, .345, .325], ears: [.22, .28], legs: .76, tail: .043, tailLength: 1.04 },
    bento: { body: [.34, .34, .43], head: [.41, .385, .36], ears: [.22, .25], legs: .80, tail: .092, tailLength: 1.18, fluffy: true },
    eclipse: { body: [.29, .30, .39], head: [.38, .36, .335], ears: [.20, .235], legs: .77, tail: .05, tailLength: .98 },
    nuvem: { body: [.33, .33, .42], head: [.405, .38, .35], ears: [.20, .23], legs: .76, tail: .085, tailLength: 1.12, fluffy: true },
    pingo: { body: [.30, .30, .38], head: [.38, .36, .335], ears: [.21, .25], legs: .70, tail: .082, tailLength: .42, bobtail: true },
    moka: { body: [.29, .29, .39], head: [.38, .36, .335], ears: [.21, .24], legs: .82, tail: .07, tailLength: 1.08 },
    salem: { body: [.30, .30, .40], head: [.38, .36, .335], ears: [.20, .23], legs: .77, tail: .06, tailLength: 1 },
  };
  const coat = coats[id];
  const breed = breeds[id];
  const orb = (parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    m.softOrb(parent, color, x, y, z, w, h, d);
  const rig = new T.Group(); rig.name = 'CatRig'; root.add(rig);
  const torso = new T.Group(); torso.name = 'Spine'; rig.add(torso);
  orb(torso, coat.base, 0, .43, 0, ...breed.body);
  orb(torso, coat.light, 0, .34, .19, .20, .22, .265); // soft bib and belly
  const neck = new T.Group(); neck.name = 'Neck'; neck.position.set(0, .52, .32); torso.add(neck);
  orb(neck, coat.light, 0, -.04, .035, .205, .205, .19);
  // A soft collar and tiny bell give the cats the collectible-toy feel of the reference.
  const collar = m.ring(neck, id === 'nina' || id === 'nuvem' ? '#a87952' : '#789268', .17, .035, 0, -.155, .025);
  collar.rotation.x = Math.PI / 2;
  const bell = orb(neck, '#e9bd62', 0, -.205, .205, .062, .072, .052);
  bell.castShadow = false;
  const head = new T.Group(); head.name = 'Head'; head.position.set(0, .025, .20); neck.add(head);
  head.scale.set(1.04, 1.02, 1.0);
  orb(head, coat.base, 0, 0, 0, ...breed.head);
  orb(head, coat.light, 0, -.115, .285, .109, .07, .075);
  orb(head, coat.light, -.068, -.105, .272, .093, .072, .075);
  orb(head, coat.light, .068, -.105, .272, .093, .072, .075);
  const eyes: T.Group[] = [];
  const blinkOffset = (id.charCodeAt(0) % 19) * .23;
  for (const side of [-1, 1]) {
    const pointColor = id === 'nina' || id === 'nuvem' ? coat.dark : coat.base;
    m.catEar(head, pointColor, side * .205, .195, -.02, side, ...breed.ears);
    orb(head, id === 'eclipse' ? '#a96f79' : '#df9f98', side * .205, .235, .052, .077, .12, .022);
    const eye = new T.Group();
    eye.name = side === -1 ? 'LeftEye' : 'RightEye';
    eye.position.set(side * .145, .045, .292);
    head.add(eye);
    eyes.push(eye);
    orb(eye, '#fff7e9', 0, 0, 0, .086, .097, .045);
    orb(eye, coat.eye, 0, 0, .036, .063, .075, .022);
    orb(eye, '#20242a', 0, .001, .053, .032, .052, .013);
    const catchlight = orb(eye, '#ffffff', -.019, .031, .063, .018, .021, .008);
    const glint = orb(eye, '#ffffff', .022, -.021, .063, .008, .011, .005);
    catchlight.castShadow = glint.castShadow = false;
    catchlight.receiveShadow = glint.receiveShadow = false;
    for (let whisker = 0; whisker < 2; whisker++) {
      const line = m.box(head, '#d6c9b5', side * .22, -.105 - whisker * .033, .30, .145, .006, .006, true);
      line.rotation.z = side * (whisker ? .10 : -.07);
    }
  }
  if (id === 'nina' || id === 'nuvem') {
    // Siamese and Ragdoll color points: mask, ears, mittens and dark tail.
    orb(head, coat.dark, 0, -.005, .32, .19, .115, .052);
  }
  orb(head, '#c77d76', 0, -.061, .345, .035, .025, .022);
  m.tube(head, coat.dark, [[0, -.082, .322], [0, -.115, .327], [-.035, -.134, .324]], .006);
  m.tube(head, coat.dark, [[0, -.115, .327], [.035, -.134, .324]], .006);
  // Siamese/Bombay/Bobtail markings are layered on the same base anatomy.
  if (id === 'nina') {
    for (const x of [-.20, .20]) orb(torso, coat.dark, x, .17, .20, .082, .105, .095);
  }
  if (id === 'eclipse') orb(torso, '#393740', 0, .38, .365, .17, .20, .085);
  if (id === 'canela' || id === 'bento') {
    for (const x of [-.075, 0, .075]) orb(head, coat.dark, x, .267, .225, .018, .045, .012);
  }
  if (id === 'pingo') {
    // Japanese Bobtail's tricolor patches and compact, pom-pom tail.
    orb(torso, coat.accent!, -.19, .53, -.13, .095, .13, .14);
    orb(torso, coat.dark, .19, .50, -.18, .085, .12, .13);
    orb(head, coat.accent!, .17, .13, .145, .07, .10, .045);
    orb(head, coat.dark, -.17, .12, .14, .055, .085, .04);
  }
  if (id === 'moka') {
    for (const [x, z] of [[-.18, -.18], [.17, -.11], [-.2, .01], [.19, .12], [-.12, .27], [.13, .29]]) {
      orb(torso, coat.dark, x, .49 + (Math.abs(x) * 1.4), z, .064, .052, .037);
      orb(torso, '#d99a51', x, .50 + (Math.abs(x) * 1.4), z + .011, .032, .026, .043);
    }
    for (const x of [-.14, .14]) orb(head, coat.dark, x, .15, .13, .048, .03, .028);
  }
  if (id === 'salem') {
    orb(head, coat.light, 0, -.12, .28, .12, .075, .07);
    orb(head, coat.light, -.07, -.10, .27, .08, .06, .06);
    orb(head, coat.light, .07, -.10, .27, .08, .06, .06);
  }
  if (breed.fluffy) {
    // Layered cheek and chest ruff gives longhair breeds a different outline.
    const fluff = id === 'bento' ? '#d1c2aa' : coat.light;
    for (const side of [-1, 1]) {
      orb(head, fluff, side * .245, -.075, .075, .09, .135, .12);
      orb(neck, fluff, side * .13, -.12, .115, .125, .15, .13);
    }
    orb(neck, fluff, 0, -.18, .13, .17, .14, .12);
    if (id === 'bento') for (const side of [-1, 1]) {
      m.ear(head, coat.light, side * .215, .42, -.02, .035, .12, .035);
    }
  }
  const legs: Array<{ upper: T.Group; lower: T.Group; phase: number }> = [];
  for (const [index, [x, z]] of [[-.19, .30], [.19, .30], [-.19, -.31], [.19, -.31]].entries()) {
    const upper = new T.Group(); upper.name = `${index < 2 ? 'Front' : 'Hind'}Leg${index % 2 ? 'R' : 'L'}`;
    upper.position.set(x * (breed.body[0] / .315), .38, z * (breed.body[2] / .48));
    upper.scale.y = breed.legs;
    torso.add(upper);
    orb(upper, coat.base, 0, -.10, 0, .092, .17, .095);
    const lower = new T.Group(); lower.name = `Lower${upper.name}`; lower.position.y = -.18; upper.add(lower);
    orb(lower, coat.base, 0, -.085, .015, .071, .15, .074);
    orb(lower, id === 'nina' || id === 'nuvem' ? coat.dark : coat.light, 0, -.17, .072, .09, .058, .105);
    legs.push({ upper, lower, phase: index === 0 || index === 3 ? 0 : Math.PI });
  }
  const tailRoot = new T.Group(); tailRoot.name = 'Tail'; tailRoot.position.set(0, .52, -.40); torso.add(tailRoot);
  const tailPoints: Array<[number, number, number]> = breed.bobtail
    ? [[0, 0, 0], [0, .045, -.055], [.018, .10, -.11], [0, .16, -.085]]
    : [[0, 0, 0], [0, .06 * breed.tailLength, -.13 * breed.tailLength],
      [0, .20 * breed.tailLength, -.24 * breed.tailLength], [0, .36 * breed.tailLength, -.22 * breed.tailLength],
      [0, .48 * breed.tailLength, -.10 * breed.tailLength]];
  m.tube(tailRoot, id === 'nina' || id === 'nuvem' ? coat.dark : coat.base, tailPoints, breed.tail);
  if (breed.bobtail) orb(tailRoot, coat.base, 0, .155, -.085, .085, .078, .075);
  function animate(time: number, moving: boolean, resting: boolean, playing: boolean, action?: 'sip' | 'sniff' | 'crawl' | 'sit') {
    const gait = moving ? time * 11 : 0;
    const crouch = resting ? .21 : action === 'crawl' ? .11 : action === 'sip' ? .08 : 0;
    torso.position.y = (moving ? Math.abs(Math.sin(gait * 2)) * .035 : Math.sin(time * 2 + id.length) * .012) - crouch;
    torso.rotation.z = resting ? -.07 : playing ? Math.sin(time * 5) * .10 : moving ? Math.sin(gait) * .045 : 0;
    neck.rotation.x = resting ? .13 : action === 'sit' ? -.08 + Math.sin(time * 1.5 + id.length) * .025
      : action === 'sip' ? .62 + Math.sin(time * 9) * .08
      : action === 'sniff' ? .32 + Math.sin(time * 6) * .09 : action === 'crawl' ? .15
      : playing ? Math.sin(time * 6) * .12 : Math.sin(time * 1.5 + id.length) * .018;
    for (const [index, leg] of legs.entries()) {
      const swing = resting ? (index < 2 ? -.9 : .95) : action === 'sit' ? (index < 2 ? .02 : .72) : moving ? Math.sin(gait + leg.phase) * .47
        : playing && index < 2 ? -.13 - Math.max(0, Math.sin(time * 6 + leg.phase)) * .48
        : action === 'sip' ? -.34 : 0;
      leg.upper.rotation.x = swing;
      leg.lower.rotation.x = resting ? (index < 2 ? .55 : -.55) : action === 'sit' ? (index < 2 ? .04 : -.78)
        : moving ? Math.max(0, Math.sin(gait + leg.phase + .9)) * .52 : 0;
    }
    tailRoot.rotation.x = Math.sin(time * (moving ? 5 : 1.7) + id.length) * (moving ? .18 : .12);
    tailRoot.rotation.z = Math.sin(time * 1.3 + id.length) * (breed.bobtail ? .32 : .2);
    head.rotation.y = Math.sin(time * .7 + id.length) * .055;
    head.rotation.x = resting ? .08 : 0;
    const blinkPhase = (time + blinkOffset) % 4.7;
    const blink = Math.max(0, 1 - Math.abs(blinkPhase - .12) / .12);
    for (const eye of eyes) eye.scale.y = resting ? .11 : 1 - blink * .88;
  }
  return { root, shadow, animate };
}
