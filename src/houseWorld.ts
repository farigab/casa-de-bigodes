import { makeChristmasFurniture } from './christmasModels.ts';
import { furnitureInfo, isChristmasItem } from './christmasFurniture.ts';
import { festival, sceneryTime, festivalFeatures } from './christmasCats.ts';
import * as T from 'three';
import { makeEstate, elevation } from './estateModels.ts';
import { properties, type PropertyId } from './properties.ts';
import { activityFor, catAppearance, catName, catWellbeing, findItem, litterGestating, type GameState } from './game.ts';
import { catGenes, type CatGenes, type CatId, type FurnitureId } from './catalog.ts';
import { chooseAutonomousIntent } from './catBehavior.ts';
import { profileForCat, steerAlongPath, type MotionProfile, type Velocity } from './catMovement.ts';
import { furnitureUse, furnitureVisits, restingPose, type HouseRequest, type FurnitureVisit } from './furnitureUse.ts';
import { estatePlan } from './estatePlans.ts';
import { areaIds, dimensions, homePlan, type AreaId, type HouseFeatureId, type HouseView, type Point, type Slot, type SlotId } from './house.ts';
import { catBodyRadius, featureApproachGap, houseObstacles, nearestFloor, passable, walkableSegment, walkingRoute } from './houseNavigation.ts';
import { makeCat, makeFurniture, makeHouse, Models } from './houseModels.ts';
import { catPoseCanvas, catPoseStyle, walkStep, type CatPose } from './catArt.ts';
import { daylightAt } from './worldTime.ts';
import { bindMapGestures, moveCamera } from './mapCamera.ts';

export type MapPick = { kind: 'cat'; id: CatId } | { kind: 'item'; id: FurnitureId } | { kind: 'feature'; id: HouseFeatureId }
  | { kind: 'rotate'; item: FurnitureId } | { kind: 'slot'; id: SlotId } | { kind: 'move'; item: FurnitureId; slot: SlotId }
  | { kind: 'move-start'; item: FurnitureId }
  | { kind: 'area'; id: Exclude<HouseView, 'all'> };
export type WorldOptions = { game: GameState; view: HouseView; zoom: number; editing: boolean;
  compact: boolean; cameraReset: number;
  selected: FurnitureId | null; request: HouseRequest | null; onObjectVisit?: (item: FurnitureId, cat: CatId) => void; onFeatureVisit?: (id: HouseFeatureId, cat?: CatId) => void };

type HouseVisit = FurnitureVisit & { feature?: HouseFeatureId };
type MotionTarget = { ground: Point; visit?: HouseVisit; requested?: boolean };
type Jump = { from: T.Vector3; to: T.Vector3; elapsed: number; duration: number; arc: number };
type Actor = ReturnType<typeof makeCat> & {
  label: HTMLButtonElement; art: HTMLSpanElement; figure: HTMLSpanElement; illustration: HTMLSpanElement; room?: AreaId;
  sprite: T.Sprite; spriteKey?: string; spriteRequest: number;
  id: CatId; appearance: CatId; path: Point[]; target?: MotionTarget; jump?: Jump; perch?: Point; needsRoute: boolean;
  genes: CatGenes; profile: MotionProfile; velocity: Velocity; decisionAt: number; giveUpAt: number;
  gaitDistance: number; landingUntil: number;
  collisionUntil: number; bumpHeading: number;
  crossed: boolean; usingItem?: FurnitureId; usingFeature?: HouseFeatureId; randomSeed: number;
};
type DragState = { item: FurnitureId; source: SlotId; root: T.Group; pointerId: number; startX: number; startY: number;
  active: boolean; startedInEdit: boolean; cancelled?: boolean; hold?: number; target?: SlotId };
type TapState = { pointerId: number; startX: number; startY: number; moved: boolean };

const clamp = T.MathUtils.clamp;
const catSize = 1.53;
// A planted paw moves back 27 pixels per frame in a 320-pixel cell.
const stepDistance = catSize * 27 / 320;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
function nextRandom(actor: Actor) {
  actor.randomSeed = (Math.imul(actor.randomSeed, 1664525) + 1013904223) >>> 0;
  return actor.randomSeed / 0x1_0000_0000;
}

export function createHouseWorld(host: HTMLElement, onPick: (choice: MapPick) => void, onRoom: (id: CatId, area: AreaId) => void, property: PropertyId = 'home', preview = false, festive = false) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  // The room has a large canvas and animated models; cap internal resolution to
  // keep GPU work reasonable on high-DPI displays.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label', 'Mapa da casa. Ao decorar, selecione um móvel e use Girar 90° ou pressione R.');
  host.append(renderer.domElement);
  const labels = document.createElement('div');
  labels.className = 'world-labels';
  labels.setAttribute('aria-label', 'Gatos no mapa');
  labels.setAttribute('role', 'group');
  host.append(labels);
  const destinations = document.createElement('div');
  destinations.className = 'world-destinations';
  destinations.setAttribute('role', 'group');
  destinations.setAttribute('aria-label', 'Lugares no mapa');
  destinations.hidden = true;
  host.append(destinations);

  const model = new Models();
  const scene = new T.Scene();
  const estate = property !== 'home';
  const plan = property === 'home' ? homePlan : estatePlan(festive ? 'christmas' : property);
  const { areas, slots, slotById, halfWidth, halfDepth } = plan;
  const features = plan.features;
  const seasonalFeatures = festivalFeatures(festive ? festival() : null);
  const theme = seasonalFeatures ?? properties[property];
  const heightAt = (z: number) => elevation(property, z);
  const house = property === 'home' ? makeHouse(model) : makeEstate(model, property, festive);
  scene.add(house);
  const featureTargets = new T.Group();
  for (const id of ['flowerbed', 'pond'] as const) {
    const feature = features[id];
    const hitbox = new T.Mesh(model.trackGeometry(new T.BoxGeometry(feature.width, feature.height, feature.depth)),
      model.trackMaterial(new T.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false })));
    hitbox.position.set(feature.x, feature.height / 2, feature.z);
    hitbox.userData.pick = { kind: 'feature', id } satisfies MapPick;
    hitbox.castShadow = false;
    hitbox.receiveShadow = false;
    featureTargets.add(hitbox);
  }
  scene.add(featureTargets);
  const sky = new T.HemisphereLight('#f7f2e4', '#78859e', 2.3);
  scene.add(sky);
  const lamps = new T.PointLight('#ffbc7b', 0, 10);
  lamps.position.set(2, 3, -4);
  scene.add(lamps);
  const sun = new T.DirectionalLight('#ffe6c6', 2.6);
  sun.position.set(-6, 14, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = estate ? -19 : -14;
  sun.shadow.camera.right = estate ? 19 : 14;
  sun.shadow.camera.top = estate ? 17 : 13;
  sun.shadow.camera.bottom = estate ? -17 : -13;
  sun.shadow.camera.far = 35;
  sun.shadow.radius = 2.4;
  sun.shadow.normalBias = .027;
  sun.shadow.bias = -.0002;
  scene.add(sun);

  const camera = new T.OrthographicCamera(-12, 12, 7, -7, .1, 100);
  const lookAt = new T.Vector3(0, .14, 0);
  // Keep a fixed front-facing view so the rooms read as a broad rectangle.
  const offset = new T.Vector3();
  const cameraRight = new T.Vector3();
  const worldForward = new T.Vector3();
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const mouse = new T.Vector2();
  const floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const hit = new T.Vector3();
  const projected = new T.Vector3();
  const physical = new Map<FurnitureId, ReturnType<typeof makeFurniture>>();
  const props = new Map<FurnitureId, ReturnType<typeof makeFurniture>>();
  const actors = new Map<CatId, Actor>();
  const spriteTextures = new Map<string, Promise<T.CanvasTexture>>();

  function paintedTexture(id: CatId, pose: CatPose, step: number, flipped: boolean) {
    const key = `${festival()}:${id}:${pose}:${step}:${flipped}`;
    let texture = spriteTextures.get(key);
    if (!texture) {
      texture = catPoseCanvas(id, pose, step, flipped).then(canvas => {
        const result = new T.CanvasTexture(canvas);
        result.colorSpace = T.SRGBColorSpace;
        result.magFilter = T.LinearFilter;
        result.minFilter = T.LinearFilter;
        result.generateMipmaps = false;
        return result;
      }).catch(error => {
        spriteTextures.delete(key);
        throw error;
      });
      spriteTextures.set(key, texture);
    }
    return { key, texture };
  }

  function setPaintedSprite(actor: Actor, pose: CatPose, gaitFrame: number, flipped: boolean) {
    const { key, texture } = paintedTexture(actor.appearance, pose, gaitFrame, flipped);
    if (actor.spriteKey === key) return;
    actor.spriteKey = key;
    const request = ++actor.spriteRequest;
    void texture.then(map => {
      if (disposed || actor.spriteRequest !== request) return;
      actor.sprite.material.map = map;
      actor.sprite.material.needsUpdate = true;
      actor.sprite.visible = true;
      actor.art.hidden = true;
    }).catch(() => {
      if (actor.spriteRequest === request) actor.art.hidden = false;
    });
  }
  const placements = new Map<SlotId, T.Group>();
  const destinationButtons = new Map<SlotId, HTMLButtonElement>();
  const snapLabel = document.createElement('div');
  snapLabel.className = 'snap-label';
  snapLabel.hidden = true;
  destinations.append(snapLabel);
  const placementGroup = new T.Group();
  scene.add(placementGroup);
  const catHighlight = new T.Mesh(new T.RingGeometry(.53, .63, 40),
    new T.MeshBasicMaterial({ color: '#fff1b0', transparent: true, opacity: .9, depthWrite: false }));
  catHighlight.rotation.x = -Math.PI / 2;
  catHighlight.visible = false;
  scene.add(catHighlight);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let options: WorldOptions | undefined;
  let previousPlan = '';
  let previousDecor = '';
  let obstacles = houseObstacles({}, plan);
  let width = 1;
  let height = 1;
  let overviewHeight = 13.7;
  let openingZoom = 1;
  let frame = 0;
  let earlier = 0;
  let lastDaylightCheck = 0;
  let currentDaylight = daylightAt(sceneryTime(Date.now(), festive));
  let scale = 1;
  let manualCamera = false;
  let unbindGestures: (() => void) | undefined;
  let drag: DragState | undefined;
  let tap: TapState | undefined;
  let mouseOverMap = false;
  let hoveredCat: Actor | undefined;
  let nextHoverCheck = 0;

  for (const slot of slots) {
    const marker = new T.Group();
    marker.position.set(slot.x, heightAt(slot.z) + .065, slot.z);
    marker.userData.pick = { kind: 'slot', id: slot.id } satisfies MapPick;
    model.disc(marker, slot.feature === 'sun' ? '#ffce78' : '#eaf1db', 0, 0, 0, .38, .035);
    model.disc(marker, '#8cae76', 0, .025, 0, .29, .026);
    model.box(marker, '#fffbe3', 0, .043, 0, .30, .03, .045);
    model.box(marker, '#fffbe3', 0, .043, 0, .044, .03, .30);
    placements.set(slot.id, marker);
    placementGroup.add(marker);
    const button = document.createElement('button');
    button.type = 'button';
    button.hidden = true;
    button.addEventListener('click', () => onPick({ kind: 'slot', id: slot.id }));
    destinations.append(button);
    destinationButtons.set(slot.id, button);
  }

  function frameMap() {
    const ratio = width / height;
    // On tall phones, open closer and leave the full overview available at 1×.
    const tall = options?.compact && !preview ? T.MathUtils.smoothstep(height / width, .62, 1.35) : 0;
    openingZoom = 1 + .5 * tall;
    const portrait = estate ? 0 : T.MathUtils.smoothstep(1.85 - ratio, 0, .8);
    offset.set(8 * portrait, 16 + (estate ? 17 * tall : 23 * portrait), 28);
    overviewHeight = estate
      ? Math.max(17.2 + heightAt(-2), 35.4 / ratio)
      : Math.max(13.7 + 10 * portrait, (28.8 + 1.4 * portrait) / ratio);
  }

  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    frameMap();
    renderer.setSize(width, height, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function setDecor(game: GameState) {
    for (const prop of props.values()) scene.remove(prop);
    props.clear();
    for (const slot of slots) {
      const id = game.layout[slot.id];
      if (!id) continue;
      let model3d = physical.get(id);
      if (!model3d) {
        if (festive) {
          if (!isChristmasItem(id)) continue;
          model3d = makeChristmasFurniture(id, model);
        } else model3d = makeFurniture(id, model);
        model3d.userData.baseRotationY = model3d.rotation.y;
        model3d.userData.pick = { kind: 'item', id } satisfies MapPick;
        physical.set(id, model3d);
      }
      model3d.position.set(slot.x, heightAt(slot.z), slot.z);
      model3d.rotation.y = (model3d.userData.baseRotationY ?? 0) + ((game.rotations?.[id] ?? 0) % 4) * Math.PI / 2;
      props.set(id, model3d);
      scene.add(model3d);
    }
    obstacles = houseObstacles(game.layout, plan, game.rotations);
  }

  let disposed = false;
  let gestationTimeout: number | undefined;
  let scheduledGestationAt: number | undefined;

  function makeActor(id: CatId, n: number, game: GameState, genes: CatGenes = catGenes[id]): Actor {
    const cat = makeCat(catAppearance(game, id), model);
    const spriteMaterial = model.trackMaterial(new T.SpriteMaterial({ transparent: true, depthTest: true, depthWrite: false,
      alphaTest: .08, toneMapped: false }));
    const sprite = new T.Sprite(spriteMaterial);
    sprite.name = `${id}PaintedSprite`;
    sprite.center.set(.5, 0);
    sprite.position.y = .018;
    sprite.scale.set(catSize, catSize, 1);
    sprite.visible = false;
    cat.root.add(sprite);
    const art = document.createElement('span');
    art.className = 'world-cat-art';
    art.setAttribute('aria-hidden', 'true');
    art.hidden = false;
    const figure = document.createElement('span');
    figure.className = 'world-cat-figure';
    const illustration = document.createElement('span');
    illustration.className = 'world-cat-illustration';
    const appearance = catAppearance(game, id);
    Object.assign(illustration.style, catPoseStyle(appearance, 'sit'));
    figure.append(illustration);
    art.append(figure);
    if (!preview) art.addEventListener('click', () => {
      if (!options?.editing) onPick({ kind: 'cat', id });
    });
    labels.append(art);
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'world-cat-label';
    label.hidden = true;
    label.textContent = catName(options?.game, id);
    if (!preview) label.addEventListener('click', () => {
      if (!options?.editing) onPick({ kind: 'cat', id });
    });
    labels.append(label);
    const room = areas[areaIds[n % areaIds.length]];
    const start = nearestFloor({ x: room.x + (Math.floor(n / areaIds.length) % 2 ? 1.45 : -1.45), z: room.z + 1.35 }, obstacles);
    cat.root.position.set(start.x, 0, start.z);
    cat.root.userData.pick = { kind: 'cat', id } satisfies MapPick;
    const hitArea = model.box(cat.root, '#ffffff', 0, .68, 0, 1.2, 1.42, .7) as T.Mesh;
    hitArea.material = model.trackMaterial(new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hitArea.castShadow = false;
    hitArea.receiveShadow = false;
    scene.add(new T.Group().add(cat.root));
    const actor: Actor = { ...cat, id, appearance, label, art, figure, illustration, sprite, spriteRequest: 0, path: [], needsRoute: true, genes, profile: profileForCat(id, genes),
      gaitDistance: 0, landingUntil: 0,
      collisionUntil: 0, bumpHeading: 0,
      velocity: { x: 0, z: 0 }, decisionAt: 0, giveUpAt: 0, crossed: false,
      randomSeed: Math.floor(Math.random() * 0xffffffff) || 1 };
    return actor;
  }

  function assignTarget(actor: Actor, target: MotionTarget) {
    actor.target = target;
    actor.needsRoute = true;
    actor.path = [];
    actor.decisionAt = 0;
    actor.giveUpAt = 0;
    actor.crossed = false;
    actor.usingItem = undefined;
  }

  function isAvailableVisit(visit: HouseVisit, game: GameState) {
    if ('feature' in visit && visit.feature) return passable(visit.ground, obstacles)
      && (!visit.exit || passable(visit.exit, obstacles));
    const slot = findItem(game.layout, visit.item);
    const site = slot && slotById.get(slot);
    return site && distance(site, visit.focus) < .01 && passable(visit.ground, obstacles)
      && (!visit.exit || passable(visit.exit, obstacles));
  }

  function closestVisit(actor: Actor, item: FurnitureId, slot: Slot) {
    const from = nearestFloor(actor.perch ?? actor.root.position, obstacles);
    const visits = furnitureVisits(item, slot, obstacles);
    visits.sort((a, b) => distance(from, a.ground) - distance(from, b.ground));
    return visits.find(visit => walkingRoute(from, visit.ground, obstacles).length > 0);
  }

  function closestFeatureVisit(actor: Actor, featureId: HouseFeatureId) {
    const feature = features[featureId];
    const item = property === 'island' || (property === 'moon' && featureId === 'flowerbed') ? 'toy'
      : featureId === 'pond' && property !== 'moon' ? 'water' : 'grass';
    const center = { x: feature.x, z: feature.z };
    const gap = featureApproachGap;
    const visits: HouseVisit[] = [
      { item, feature: featureId, focus: center, ground: { x: center.x, z: center.z + feature.depth / 2 + gap } },
      { item, feature: featureId, focus: center, ground: { x: center.x, z: center.z - feature.depth / 2 - gap } },
      { item, feature: featureId, focus: center, ground: { x: center.x + feature.width / 2 + gap, z: center.z } },
      { item, feature: featureId, focus: center, ground: { x: center.x - feature.width / 2 - gap, z: center.z } },
    ];
    const from = nearestFloor(actor.perch ?? actor.root.position, obstacles);
    visits.sort((a, b) => distance(from, a.ground) - distance(from, b.ground));
    return visits.find(visit => passable(visit.ground, obstacles) && walkingRoute(from, visit.ground, obstacles).length > 0);
  }

  function setTargets(game: GameState) {
    const now = Date.now();
    const gestating = game.litters.find(litter => litterGestating(litter, now));
    const readyAt = gestating?.readyAt;
    if (readyAt !== scheduledGestationAt) {
      window.clearTimeout(gestationTimeout);
      scheduledGestationAt = readyAt;
      if (readyAt !== undefined) {
        gestationTimeout = window.setTimeout(() => {
          gestationTimeout = undefined;
          scheduledGestationAt = undefined;
          if (!disposed && options) setTargets(options.game);
        }, Math.max(0, readyAt - now) + 20);
      }
    }
    const away = new Set(gestating?.parents ?? []);
    for (const [id, actor] of actors) {
      if (!away.has(id)) continue;
      if (actor.root.parent) scene.remove(actor.root.parent);
      actor.art.remove();
      actor.label.remove();
      actors.delete(id);
    }
    const occupied = new Set<FurnitureId>();
    for (const actor of actors.values()) {
      const visit = actor.target?.visit;
      if (visit && isAvailableVisit(visit, game)) occupied.add(visit.item);
    }
    game.residents.forEach((id, index) => {
      if (away.has(id)) return;
      let actor = actors.get(id);
      if (!actor) { actor = makeActor(id, index, game); actors.set(id, actor); }
      const previous = actor.target?.visit;
      const wellbeing = catWellbeing(game, id);
      const action = activityFor(id, game.layout, Math.max(1, game.cycle), wellbeing.energy, wellbeing.mood);
      if (previous && isAvailableVisit(previous, game)
        && (actor.target?.requested || (action.slot && game.layout[action.slot] === previous.item))) return;
      const slot = action.slot && slotById.get(action.slot);
      const item = action.slot && game.layout[action.slot];
      const visit = slot && item && !occupied.has(item) ? closestVisit(actor, item, slot) : undefined;
      if (visit) {
        occupied.add(visit.item);
        assignTarget(actor, { ground: visit.ground, visit });
        return;
      }
      if (actor.target && !previous && passable(actor.target.ground, obstacles)) return;
      const room = areas[areaIds[(Math.floor(game.cycle / 2) + index) % areaIds.length]];
      const ground = nearestFloor({ x: room.x + (index % 2 ? -.8 : .65), z: room.z + (index % 3 - 1) * .66 }, obstacles);
      assignTarget(actor, { ground });
    });
  }

  function invite(request: HouseRequest, game: GameState) {
    if ('feature' in request) {
      const candidates = Array.from(actors.values()).filter(actor => !request.cat || actor.id === request.cat).flatMap(actor => {
        const visit = closestFeatureVisit(actor, request.feature);
        return visit ? [{ actor, visit, distance: distance(actor.perch ?? actor.root.position, visit.ground) }] : [];
      }).sort((a, b) => a.distance - b.distance);
      const selected = candidates[0];
      if (!selected) return;
      for (const other of actors.values()) {
        if (other !== selected.actor && other.target?.visit?.feature === request.feature) roam(other, game);
      }
      assignTarget(selected.actor, { ground: selected.visit.ground, visit: selected.visit, requested: true });
      return;
    }
    const { cat, item } = request;
    const actor = actors.get(cat);
    const slotId = findItem(game.layout, item);
    const slot = slotId && slotById.get(slotId);
    if (!actor || !slot) return;
    const visit = closestVisit(actor, item, slot);
    if (!visit) return;
    for (const other of actors.values()) {
      if (other !== actor && other.target?.visit?.item === item) roam(other, game);
    }
    assignTarget(actor, { ground: visit.ground, visit, requested: true });
  }

  function roam(actor: Actor, game: GameState) {
    const others = Array.from(actors.values()).filter(other => other !== actor);
    const busy = new Set(others.flatMap(other => other.target?.visit ? [other.target.visit.item] : []));
    if (actor.target?.visit) busy.add(actor.target.visit.item);
    assignTarget(actor, chooseAutonomousIntent(actor.id, actor.perch ?? actor.root.position, game.layout,
      obstacles, () => nextRandom(actor), others.map(other => other.root.position), actor.genes, busy, plan));
  }

  function jumpTo(actor: Actor, destination: T.Vector3, through = false) {
    actor.velocity.x = 0;
    actor.velocity.z = 0;
    actor.jump = { from: actor.root.position.clone(), to: destination, elapsed: 0,
      duration: through ? 1.05 : .42 + Math.abs(destination.y - actor.root.position.y) * .30,
      arc: through ? 0 : .32 + Math.abs(destination.y - actor.root.position.y) * .60 };
    actor.root.rotation.y = Math.atan2(destination.x - actor.root.position.x, destination.z - actor.root.position.z);
  }

  function updateActor(actor: Actor, dt: number, time: number) {
    const destination = actor.target;
    if (!destination) return;
    const { visit, ground } = destination;
    const landing = visit?.landing;
    const position = actor.root.position;
    let moving = false;
    if (!actor.giveUpAt) actor.giveUpAt = time + 24;
    if (reduce.matches) {
      const point = landing ?? visit?.exit ?? ground;
      position.set(point.x, landing?.y ?? 0, point.z);
      actor.needsRoute = false;
      actor.jump = undefined;
      actor.perch = landing ? ground : undefined;
      actor.crossed = !!visit?.exit;
      actor.path = [];
      actor.velocity.x = actor.velocity.z = 0;
    } else if (actor.jump) {
      const jump = actor.jump;
      jump.elapsed += dt;
      const p = clamp(jump.elapsed / jump.duration, 0, 1);
      position.lerpVectors(jump.from, jump.to, p);
      position.y += jump.arc * 4 * p * (1 - p);
      moving = jump.arc === 0;
      if (p === 1) {
        actor.jump = undefined;
        actor.landingUntil = time + .2;
      }
    } else if (actor.collisionUntil > time) {
      actor.velocity.x = actor.velocity.z = 0;
      const turn = Math.atan2(Math.sin(actor.bumpHeading - actor.root.rotation.y), Math.cos(actor.bumpHeading - actor.root.rotation.y));
      actor.root.rotation.y += turn * (reduce.matches ? 1 : 1 - Math.exp(-7 * dt));
    } else if (actor.needsRoute) {
      if (actor.perch) {
        const stepOff = nearestFloor(actor.perch, obstacles);
        actor.perch = undefined;
        jumpTo(actor, new T.Vector3(stepOff.x, 0, stepOff.z));
      } else {
        if (!passable(position, obstacles)) {
          const free = nearestFloor(position, obstacles);
          position.set(free.x, 0, free.z);
        }
        actor.path = walkingRoute(position, ground, obstacles);
        actor.needsRoute = false;
      }
    } else if (actor.path.length > 0) {
      const neighbors = Array.from(actors.values())
        .filter(other => other !== actor && Math.abs(other.root.position.y - position.y) < .33)
        .map(other => ({ x: other.root.position.x, z: other.root.position.z }));
      const step = steerAlongPath(position, actor.velocity, actor.path, dt, actor.profile, obstacles, neighbors);
      moving = step.moving;
      if (step.blocked) {
        actor.needsRoute = true;
        actor.path = [];
        actor.velocity.x = actor.velocity.z = 0;
        actor.bumpHeading = step.heading;
        actor.collisionUntil = time + .32;
      }
      if (moving) {
        actor.root.rotation.y += Math.atan2(Math.sin(step.heading - actor.root.rotation.y), Math.cos(step.heading - actor.root.rotation.y))
          * (1 - Math.exp(-actor.profile.turnSpeed * dt));
      }
    } else if (distance(position, ground) < .30) {
      if (landing && !actor.perch) {
        actor.perch = ground;
        jumpTo(actor, new T.Vector3(landing.x, landing.y, landing.z));
      } else if (visit?.exit && !actor.crossed) {
        actor.crossed = true;
        jumpTo(actor, new T.Vector3(visit.exit.x, 0, visit.exit.z), true);
      }
    }

    const settled = !actor.needsRoute && !actor.jump && actor.path.length === 0
      && distance(position, visit?.exit && actor.crossed ? visit.exit : landing && actor.perch ? landing : ground) < .32;
    const using = visit && (settled || (actor.crossed && actor.jump?.arc === 0));
    const use = using ? furnitureUse(visit.item) : undefined;
    const kind = use?.kind === 'tunnel' && !visit?.exit ? 'sniff' : use?.kind;
    if (festive && !preview && !options?.editing && using && !visit.feature && actor.usingItem !== visit.item) {
      options?.onObjectVisit?.(visit.item, actor.id);
    }
    actor.usingItem = using && !visit.feature ? visit.item : undefined;
    const feature = using ? visit.feature : undefined;
    const startedVisit = feature && feature !== actor.usingFeature;
    actor.usingFeature = feature;
    if (feature && startedVisit && !preview && (seasonalFeatures || options?.game.propertyMemories?.[property]?.[feature] === undefined)) {
      options?.onFeatureVisit?.(feature, actor.id);
    }
    if (using && !landing && !visit.exit) {
      const heading = Math.atan2(visit.focus.x - position.x, visit.focus.z - position.z);
      const turn = heading - actor.root.rotation.y;
      actor.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (reduce.matches ? 1 : 1 - Math.exp(-6 * dt));
    }
    worldForward.set(Math.sin(actor.root.rotation.y), 0, Math.cos(actor.root.rotation.y));
    const facing = worldForward.dot(cameraRight);
    const wasFacingLeft = actor.figure.dataset.facing === 'left';
    const facesLeft = facing < -.08 ? true : facing > .08 ? false : actor.figure.dataset.facing ? wasFacingLeft : facing < 0;
    if (actor.figure.dataset.facing !== (facesLeft ? 'left' : 'right')) {
      actor.figure.dataset.facing = facesLeft ? 'left' : 'right';
      actor.figure.style.transform = `scaleX(${facesLeft ? -1 : 1})`;
    }
    const featureActivity = visit?.feature === 'pond' ? theme.drink
      : visit?.feature === 'flowerbed' ? theme.activity : undefined;
    const label = use ? (featureActivity ?? (kind === 'sniff' && use.kind === 'tunnel' ? 'Farejando o túnel' : use.activity))
      : visit && destination.requested ? `A caminho · ${visit.feature ? theme[visit.feature] : furnitureInfo(visit.item).name}` : '';
    const name = catName(options?.game, actor.id);
    const compact = actors.size > 1 && width < 700 && scale <= 1.2 && !destination.requested;
    const caption = label && !compact ? `${name} · ${label}` : name;
    if (actor.label.textContent !== caption) actor.label.textContent = caption;
    const disabled = preview || !!options?.editing;
    if (actor.label.disabled !== disabled) actor.label.disabled = disabled;
    const seated = using && kind === 'rest' && (visit?.item === 'bench' || visit?.item === 'stool');
    actor.label.classList.toggle('is-using', !!using);
    actor.illustration.classList.toggle('is-walking', moving);
    actor.illustration.classList.toggle('is-playing', kind === 'play');
    actor.illustration.classList.toggle('is-pawing', kind === 'play');
    actor.illustration.classList.toggle('is-sniffing', kind === 'sniff');
    actor.illustration.classList.toggle('is-resting', kind === 'rest' && !seated);
    actor.illustration.classList.toggle('is-sitting', !!seated);
    actor.illustration.classList.toggle('is-curling', using && kind === 'rest' && visit ? restingPose(visit.item) === 'curl' : false);
    actor.illustration.classList.toggle('is-lying', using && kind === 'rest' && visit ? restingPose(visit.item) === 'lie' : false);
    actor.illustration.classList.toggle('is-eating', kind === 'eat' || kind === 'drink');
    const restPose = using && kind === 'rest' && visit ? restingPose(visit.item) : undefined;
    const bumping = actor.collisionUntil > time && !actor.jump;
    const actionPose = !moving && !actor.jump
      ? bumping ? 'sniff' : restPose === 'curl' || restPose === 'lie' ? restPose
        : kind === 'play' || kind === 'climb' ? 'paw' : kind === 'sniff' || kind === 'tunnel' && !actor.crossed ? 'sniff'
        : kind === 'eat' || kind === 'drink' ? 'eat' : undefined
      : undefined;
    const pose = moving || !!actor.jump ? 'walk' : actionPose ?? 'sit';
    const speed = Math.hypot(actor.velocity.x, actor.velocity.z);
    actor.gaitDistance += (moving ? speed : actor.jump ? .72 : 0) * dt;
    actor.illustration.classList.toggle('is-idle', pose === 'sit' && !using);
    actor.illustration.classList.toggle('is-jumping', !!actor.jump && actor.jump.arc > 0);
    actor.illustration.classList.toggle('is-landing', time < actor.landingUntil);
    actor.illustration.classList.toggle('is-bumping', bumping);
    const festivePose = String(festival());
    if (actor.art.dataset.pose !== pose || actor.art.dataset.festive !== festivePose) {
      actor.art.dataset.festive = festivePose;
      actor.art.dataset.pose = pose;
      Object.assign(actor.illustration.style, catPoseStyle(actor.appearance, pose as CatPose, 0));
      actor.art.dataset.walkFrame = '';
    }
    if (pose === 'walk' && !reduce.matches) {
      const frameIndex = walkStep(actor.gaitDistance / stepDistance + actor.id.length * .74);
      if (actor.art.dataset.walkFrame !== String(frameIndex)) {
        actor.art.dataset.walkFrame = String(frameIndex);
        Object.assign(actor.illustration.style, catPoseStyle(actor.appearance, 'walk', frameIndex));
      }
      setPaintedSprite(actor, pose, frameIndex, facesLeft);
    } else {
      setPaintedSprite(actor, pose, 0, facesLeft);
    }
    actor.animate(reduce.matches ? 0 : time, moving && !reduce.matches, kind === 'rest' && !seated, kind === 'play' && !reduce.matches,
      seated ? 'sit' : kind === 'drink' || kind === 'eat' ? 'sip'
        : kind === 'sniff' ? 'sniff' : kind === 'tunnel' && moving ? 'crawl' : undefined);
    if (settled) {
      if (!actor.decisionAt) {
        actor.decisionAt = time + (use?.duration ?? 1.6) + nextRandom(actor) * 2.5;
      } else if (time >= actor.decisionAt) {
        roam(actor, options!.game);
      }
    } else if (!actor.jump && (time >= actor.giveUpAt || (!actor.needsRoute && !actor.path.length))) {
      roam(actor, options!.game);
    }
  }

  function resolveCatContacts(time: number) {
    const group = Array.from(actors.values());
    const minimum = catBodyRadius * 2;
    for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
      const a = group[i];
      const b = group[j];
      if (a.jump || b.jump || a.perch || b.perch || Math.abs(a.root.position.y - b.root.position.y) > .28) continue;
      const dx = a.root.position.x - b.root.position.x;
      const dz = a.root.position.z - b.root.position.z;
      const gap = Math.hypot(dx, dz);
      if (gap >= minimum) continue;
      const nx = gap > .001 ? dx / gap : (i % 2 ? 1 : -1);
      const nz = gap > .001 ? dz / gap : 0;
      const push = (minimum - gap) * .5;
      const nextA = { x: a.root.position.x + nx * push, z: a.root.position.z + nz * push };
      const nextB = { x: b.root.position.x - nx * push, z: b.root.position.z - nz * push };
      const canMoveA = passable(nextA, obstacles) && walkableSegment(a.root.position, nextA, obstacles);
      const canMoveB = passable(nextB, obstacles) && walkableSegment(b.root.position, nextB, obstacles);
      if (canMoveA && canMoveB) {
        a.root.position.set(nextA.x, a.root.position.y, nextA.z);
        b.root.position.set(nextB.x, b.root.position.y, nextB.z);
      } else if (canMoveA) {
        const full = { x: a.root.position.x + nx * push * 2, z: a.root.position.z + nz * push * 2 };
        const target = passable(full, obstacles) && walkableSegment(a.root.position, full, obstacles) ? full : nextA;
        a.root.position.set(target.x, a.root.position.y, target.z);
      } else if (canMoveB) {
        const full = { x: b.root.position.x - nx * push * 2, z: b.root.position.z - nz * push * 2 };
        const target = passable(full, obstacles) && walkableSegment(b.root.position, full, obstacles) ? full : nextB;
        b.root.position.set(target.x, b.root.position.y, target.z);
      }
      const closing = (a.velocity.x - b.velocity.x) * nx + (a.velocity.z - b.velocity.z) * nz;
      if (closing < 0) {
        a.velocity.x -= closing * nx * .5;
        a.velocity.z -= closing * nz * .5;
        b.velocity.x += closing * nx * .5;
        b.velocity.z += closing * nz * .5;
        if (closing < -.18) {
          a.bumpHeading = Math.atan2(-nx, -nz);
          b.bumpHeading = Math.atan2(nx, nz);
          a.collisionUntil = Math.max(a.collisionUntil, time + .18);
          b.collisionUntil = Math.max(b.collisionUntil, time + .18);
        }
      }
    }
  }

  function animate(milliseconds: number) {
    frame = requestAnimationFrame(animate);
    const dt = earlier ? Math.min(.055, (milliseconds - earlier) / 1000) : .016;
    earlier = milliseconds;
    if (!manualCamera) {
      const cameraArea = options?.view && options.view !== 'all' ? areas[options.view] : undefined;
      const factor = reduce.matches ? 1 : Math.min(1, dt * 6);
      const zoom = options?.view === 'all' && !options.editing && options.zoom === 1 ? openingZoom : options?.zoom ?? 1;
      const focus = cameraArea ? clamp((zoom - 1) / .85, 0, 1) : 0;
      lookAt.x = T.MathUtils.lerp(lookAt.x, (cameraArea?.x ?? 0) * focus, factor);
      lookAt.z = T.MathUtils.lerp(lookAt.z, (cameraArea?.z ?? 0) * focus, factor);
      lookAt.y = estate ? (1.55 + heightAt(-2)*.5) * (1-focus) + (.55 + heightAt(cameraArea?.z ?? 0))*focus : .68;
      scale = T.MathUtils.lerp(scale, zoom, factor);
    }
    const ratio = width / height;
    const extent = overviewHeight / scale;
    camera.left = -extent * ratio / 2;
    camera.right = -camera.left;
    camera.top = extent / 2;
    camera.bottom = -camera.top;
    camera.position.copy(lookAt).add(offset);
    camera.lookAt(lookAt);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    cameraRight.set(1, 0, 0).applyQuaternion(camera.quaternion).normalize();
    if (mouseOverMap && !options?.editing && !drag && milliseconds >= nextHoverCheck) {
      nextHoverCheck = milliseconds + 40;
      const rect = renderer.domElement.getBoundingClientRect();
      if (mouse.x >= rect.left && mouse.x < rect.right && mouse.y >= rect.top && mouse.y < rect.bottom) {
        setPointerRay(mouse.x, mouse.y, rect);
        const pick = pickTarget(houseTargets());
        showCatHighlight(pick?.kind === 'cat' ? actors.get(pick.id) : undefined);
      } else showCatHighlight(undefined);
    }

    const time = milliseconds / 1000;
    const activeProps = new Set<FurnitureId>();
    const activeFeatures = new Set<HouseFeatureId>();
    for (const actor of actors.values()) {
      updateActor(actor, dt, time);
      if (actor.usingItem) activeProps.add(actor.usingItem);
      if (actor.usingFeature) activeFeatures.add(actor.usingFeature);
    }
    resolveCatContacts(time);
    for (const actor of actors.values()) {
      const { x, z } = actor.root.position;
      actor.root.parent!.position.y = heightAt(z);
      const y = actor.root.position.y + heightAt(z);
      const room = plan.roomAt({ x, z });
      if (room !== actor.room) {
        actor.room = room;
        onRoom(actor.id, room);
      }
      const artAnchorHeight = actor.perch ? .08 : .22;
      projected.set(x, y + artAnchorHeight, z).project(camera);
      const outside = Math.abs(projected.x) > 1 || Math.abs(projected.y) > 1 || Math.abs(projected.z) > 1;
      const labelX = (projected.x + 1) * width / 2;
      const catY = (1 - projected.y) * height / 2;
      let labelY: number;
      actor.art.hidden = outside || actor.sprite.visible;
      const baseArtSize = clamp(catSize * height / extent, width < 500 ? 38 : 45, 115);
      const targetVisit = actor.target?.visit;
      const nearObject = targetVisit && !targetVisit.feature && distance(actor.root.position, targetVisit.ground) < 1.35;
      const displayItem = actor.usingItem ?? (nearObject ? targetVisit.item : undefined);
      const usedObjectSize = displayItem ? Math.max(dimensions[displayItem][0], dimensions[displayItem][1]) : 1.58;
      const objectFit = displayItem ? clamp(usedObjectSize / 1.58, .72, .9) : 1;
      const artSize = baseArtSize * objectFit;
      actor.art.style.width = `${artSize}px`;
      actor.art.style.height = `${artSize}px`;
      labelY = catY - artSize * .87;
      actor.art.style.transform = `translate(${labelX}px, ${labelY}px) translateX(-50%)`;

      const walking = actor.illustration.classList.contains('is-walking');
      const bumping = actor.collisionUntil > time && !actor.jump;
      const airborne = !!actor.jump && actor.jump.arc > 0;
      const landing = time < actor.landingUntil;
      // The walk already transfers weight between legs. Keep the supporting paws grounded.
      const bob = airborne ? .045 : walking ? 0 : Math.sin(time * 1.7 + actor.id.length) * .009;
      const bumpPulse = !reduce.matches && bumping ? Math.sin(clamp((actor.collisionUntil - time) / .32 * Math.PI, 0, Math.PI)) : 0;
      const squash = reduce.matches ? 1 : landing ? .84 : bumping ? 1 - bumpPulse * .07 : airborne ? 1.075 : 1;
      actor.sprite.position.y = (actor.perch && !actor.jump ? .08 : .018) + (reduce.matches ? 0 : bumping ? bumpPulse * .025 : bob);
      actor.sprite.scale.set(catSize * objectFit * (reduce.matches ? 1 : landing ? 1.07 : bumping ? 1 - bumpPulse * .025 : 1), catSize * objectFit * squash, 1);
      actor.sprite.material.rotation = !reduce.matches && bumping ? Math.sin(time * 19) * .045 * bumpPulse : 0;
      actor.shadow.visible = true;
      actor.shadow.position.y = actor.jump ? .014 - actor.root.position.y : .014;
      actor.shadow.material.opacity = actor.jump ? .1 : .17;
      actor.shadow.scale.set(airborne ? .48 : .39, airborne ? .25 : .2, 1);
      actor.label.hidden = outside || labelY < 0;
      actor.label.style.transform = `translate(clamp(5px, ${labelX}px - 50%, ${width - 5}px - 100%), max(5px, ${labelY - 4}px - 100%))`;
    }
    for (const [item, prop] of props) prop.react?.(reduce.matches ? 0 : time, !reduce.matches && activeProps.has(item));
    const featureReact = house.userData.featureReact as Partial<Record<HouseFeatureId, (time: number, active: boolean) => void>>;
    for (const id of ['flowerbed', 'pond'] as const) featureReact[id]?.(reduce.matches ? 0 : time, !reduce.matches && activeFeatures.has(id));
    if (hoveredCat) {
      catHighlight.position.copy(hoveredCat.root.position);
      catHighlight.position.y += heightAt(catHighlight.position.z) + .025;
    }
    if (options?.editing) {
      for (const [id, marker] of placements) {
        const button = destinationButtons.get(id)!;
        projected.copy(marker.position).project(camera);
        button.hidden = !marker.visible || Math.abs(projected.x) > .98 || Math.abs(projected.y) > .98;
        if (!button.hidden) {
          button.style.transform = `translate(${(projected.x + 1) * width / 2}px, ${(1 - projected.y) * height / 2}px) translate(-50%, -50%)`;
        }
      }
    }
    const clockNow = Date.now();
    if (clockNow - lastDaylightCheck >= 1_000) {
      currentDaylight = daylightAt(sceneryTime(clockNow, festive));
      lastDaylightCheck = clockNow;
    }
    const daylight = currentDaylight;
    const light = property === 'moon' ? daylight * .38 : daylight;
    sky.color.setRGB(.29 + .57 * light, .4 + .55 * light, .69 + .31 * light);
    sky.intensity = 1.22 + light * .94;
    sun.intensity = .34 + light * 1.88;
    lamps.intensity = (festive ? 0 : estate ? 18 : 12) * (1 - light);
    house.userData.updateLights?.(time, daylight, reduce.matches);
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(animate);

  function intersectFloor() {
    floor.constant = 0;
    if (!ray.ray.intersectPlane(floor, hit)) return false;
    // Intersect the sloped bridge using the actual angle of the orthographic ray.
    const rise = heightAt(-2);
    const slope = ray.ray.direction.z / ray.ray.direction.y;
    const rampHeight = clamp((1 - hit.z) * rise / (2 + rise * slope), 0, rise);
    floor.constant = -rampHeight;
    return !!ray.ray.intersectPlane(floor, hit);
  }

  function click(event: PointerEvent) {
    if (!options || event.button !== 0) return;
    setPointerRay(event.clientX, event.clientY);
    const objects = options.editing
      ? Array.from(placements.values()).filter(marker => marker.visible)
      : houseTargets();
    const pick = pickTarget(objects);
    if (pick) { onPick(pick); return; }
    if (!intersectFloor()) return;
    if (!options.editing && !options.compact) {
      const id = Math.abs(hit.x) <= halfWidth && Math.abs(hit.z) <= halfDepth && plan.roomAt(hit);
      if (id && id !== options.view) onPick({ kind: 'area', id });
    }
    if (options.editing) {
      const id = closestSite(event.pointerType === 'touch' ? 22 : 16);
      if (id && placements.get(id)?.visible) onPick({ kind: 'slot', id });
    }
  }

  function houseTargets() {
    return [...Array.from(actors.values(), actor => actor.root), ...props.values(), ...featureTargets.children];
  }

  function pickTarget(objects: T.Object3D[]) {
    let target: T.Object3D | null | undefined = ray.intersectObjects(objects, true)[0]?.object;
    while (target && !target.userData.pick) target = target.parent;
    return target?.userData.pick as MapPick | undefined;
  }

  function showCatHighlight(actor: Actor | undefined) {
    if (hoveredCat === actor) return;
    hoveredCat?.label.classList.remove('is-hovered');
    hoveredCat = actor;
    hoveredCat?.label.classList.add('is-hovered');
    catHighlight.visible = !!actor;
  }

  function pointerLeave() {
    mouseOverMap = false;
    showCatHighlight(undefined);
  }

  function setPointerRay(clientX: number, clientY: number, rect = renderer.domElement.getBoundingClientRect()) {
    pointer.set((clientX - rect.left) * 2 / rect.width - 1, 1 - (clientY - rect.top) * 2 / rect.height);
    ray.setFromCamera(pointer, camera);
  }

  function placeable(item: FurnitureId, source: SlotId, slot: SlotId) {
    const target = options?.game.layout[slot];
    return slot !== source && (!target || target !== item);
  }

  function refreshPlacements() {
    if (!options) return;
    destinations.hidden = !options.editing;
    snapLabel.hidden = !drag?.active;
    if (drag?.active) {
      const site = drag.target && slotById.get(drag.target);
      const other = site && options.game.layout[site.id];
      snapLabel.dataset.swap = String(!!other);
      snapLabel.textContent = other ? 'Trocar com ' + furnitureInfo(other).name : site
        ? areas[site.area].name + ' · ' + site.name : 'Solte para cancelar';
    }
    const item = drag?.active ? drag.item : options.selected;
    const source = drag?.active ? drag.source : item ? findItem(options.game.layout, item) : undefined;
    for (const slot of slots) {
      const placed = options.game.layout[slot.id];
      const canPlace = item
        ? source ? placeable(item, source, slot.id) : !placed
        : !!placed;
      const inView = options.compact || !!item || options.view === 'all' || options.view === slot.area;
      const marker = placements.get(slot.id)!;
      marker.visible = options.editing && canPlace && inView;
      const active = drag?.active && drag.target === slot.id;
      marker.scale.setScalar(active ? 2.2 : 1);
      const button = destinationButtons.get(slot.id)!;
      button.classList.toggle('snap-target', !!active);
      button.classList.toggle('snap-swap', !!active && !!placed);
      const label = `${areas[slot.area].name} · ${slot.name}${placed ? ` · ${furnitureInfo(placed).name}` : ''}`;
      if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    }
  }

  function closestSite(radius = Infinity) {
    let nearest: SlotId | undefined;
    let nearestDistance = radius;
    for (const slot of slots) {
      projected.copy(placements.get(slot.id)!.position).project(camera);
      if (Math.abs(projected.x) > .98 || Math.abs(projected.y) > .98) continue;
      const gap = Math.hypot((pointer.x - projected.x) * width, (pointer.y - projected.y) * height) / 2;
      if (gap < nearestDistance) { nearest = slot.id; nearestDistance = gap; }
    }
    return nearest;
  }

  function pointerDown(event: PointerEvent) {
    if (!options || event.button !== 0 || !event.isPrimary) return;
    setPointerRay(event.clientX, event.clientY);
    let pick = pickTarget(options.editing ? Array.from(props.values()) : houseTargets());
    if (!pick && options.editing) {
      const site = closestSite(event.pointerType === 'touch' ? 20 : 14);
      const item = site && options.game.layout[site];
      if (item) pick = { kind: 'item', id: item };
    }
    if (pick?.kind !== 'item') {
      tap = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
      renderer.domElement.setPointerCapture(event.pointerId);
      if (event.pointerType !== 'touch') event.preventDefault();
      return;
    }
    const source = findItem(options.game.layout, pick.id);
    const root = props.get(pick.id);
    if (!source || !root) return;
    const state: DragState = { item: pick.id, source, root, pointerId: event.pointerId,
      startX: event.clientX, startY: event.clientY, active: false, startedInEdit: !!options.editing };
    drag = state;
    showCatHighlight(undefined);
    renderer.domElement.setPointerCapture(event.pointerId);
    event.preventDefault();
    if (!state.startedInEdit) {
      state.hold = window.setTimeout(() => {
        if (drag !== state || state.cancelled) return;
        state.hold = undefined;
        state.active = true;
        onPick({ kind: 'move-start', item: state.item });
        refreshPlacements();
      }, 420);
    }
  }

  function pointerMove(event: PointerEvent) {
    if (event.pointerType === 'mouse') {
      mouseOverMap = true;
      mouse.set(event.clientX, event.clientY);
    }
    if (tap?.pointerId === event.pointerId) {
      if (!tap.moved && Math.hypot(event.clientX - tap.startX, event.clientY - tap.startY) >= 5) tap.moved = true;
      return;
    }
    if (!drag || drag.pointerId !== event.pointerId || !options) return;
    if (!drag.active && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 7) return;
    if (!drag.active && !drag.startedInEdit) {
      window.clearTimeout(drag.hold);
      drag.hold = undefined;
      drag.cancelled = true;
      return;
    }
    if (!drag.active) {
      drag.active = true;
      refreshPlacements();
    }
    setPointerRay(event.clientX, event.clientY);
    if (!intersectFloor()) return;
    const nearest = closestSite();
    const inBounds = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1
      && Math.abs(hit.x) <= halfWidth + .5 && Math.abs(hit.z) <= halfDepth + .5;
    drag.target = inBounds && nearest && placeable(drag.item, drag.source, nearest) ? nearest : undefined;
    if (drag.target) {
      const destination = slotById.get(drag.target)!;
      const occupied = options.game.layout[destination.id];
      drag.root.position.set(destination.x, heightAt(destination.z) + (occupied ? .95 : .12), destination.z);
    } else {
      drag.root.position.set(clamp(hit.x, -halfWidth, halfWidth), heightAt(hit.z), clamp(hit.z, -halfDepth, halfDepth));
    }
    refreshPlacements();
  }

  function pointerUp(event: PointerEvent) {
    if (tap?.pointerId === event.pointerId) {
      const finished = tap;
      tap = undefined;
      if (!finished.moved) click(event);
      return;
    }
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.active && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >= 7) pointerMove(event);
    const finished = drag;
    drag = undefined;
    window.clearTimeout(finished.hold);
    if (finished.cancelled) return;
    finished.root.position.set(slotById.get(finished.source)!.x, heightAt(slotById.get(finished.source)!.z), slotById.get(finished.source)!.z);
    refreshPlacements();
    if (finished.active && finished.target) onPick({ kind: 'move', item: finished.item, slot: finished.target });
    else if (!finished.active && finished.startedInEdit) onPick({ kind: 'slot', id: finished.source });
    else if (!finished.active) onPick({ kind: 'item', id: finished.item });
  }

  function rotateAt(clientX: number, clientY: number) {
    if (!options?.editing) return false;
    setPointerRay(clientX, clientY);
    const pick = pickTarget(Array.from(props.values()));
    if (pick?.kind !== 'item') return false;
    onPick({ kind: 'rotate', item: pick.id });
    return true;
  }

  function contextMenu(event: MouseEvent) {
    if (rotateAt(event.clientX, event.clientY)) event.preventDefault();
  }

  function keyDown(event: KeyboardEvent) {
    if (event.key.toLowerCase() !== 'r' || !options?.editing || !options.selected) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    onPick({ kind: 'rotate', item: options.selected });
  }

  function cancelGesture() {
    tap = undefined;
    if (!drag) return;
    window.clearTimeout(drag.hold);
    drag.root.position.set(slotById.get(drag.source)!.x, heightAt(slotById.get(drag.source)!.z), slotById.get(drag.source)!.z);
    drag = undefined;
    refreshPlacements();
  }

  function pointerCancel(event: PointerEvent) {
    if (tap?.pointerId === event.pointerId || drag?.pointerId === event.pointerId) cancelGesture();
  }

  function enableGestures() {
    return bindMapGestures(host, () => !!drag && (drag.active || drag.startedInEdit), cancelGesture, (from, to) => {
      const { dx, dz, zoom } = moveCamera(from, to, scale, overviewHeight / height, cameraRight, offset.y / offset.length());
      manualCamera = true;
      scale = zoom;
      lookAt.x = clamp(lookAt.x + dx, -halfWidth, halfWidth);
      lookAt.z = clamp(lookAt.z + dz, -halfDepth, halfDepth);
    });
  }

  if (!preview) renderer.domElement.addEventListener('pointerdown', pointerDown);
  if (!preview) renderer.domElement.addEventListener('contextmenu', contextMenu);
  if (!preview) renderer.domElement.addEventListener('keydown', keyDown);
  renderer.domElement.addEventListener('pointermove', pointerMove);
  renderer.domElement.addEventListener('pointerleave', pointerLeave);
  if (!preview) renderer.domElement.addEventListener('pointerup', pointerUp);
  renderer.domElement.addEventListener('pointercancel', pointerCancel);

  return {
    cancelGesture,
    sync(next: WorldOptions) {
      const previous = options;
      options = next;
      if (next.compact !== previous?.compact) {
        frameMap();
        unbindGestures?.();
        unbindGestures = next.compact ? enableGestures() : undefined;
        manualCamera = false;
      }
      if (next.cameraReset !== previous?.cameraReset || next.zoom !== previous?.zoom) manualCamera = false;
      if (next.editing) showCatHighlight(undefined);
      const decor = JSON.stringify(slots.map(slot => {
        const item = next.game.layout[slot.id];
        return [item ?? null, item ? next.game.rotations?.[item] ?? 0 : 0];
      }));
      if (decor !== previousDecor) { previousDecor = decor; setDecor(next.game); }
      const breedingKey = next.game.litters.filter(litter => litterGestating(litter, Date.now()))
        .map(litter => `${litter.id}:${litter.readyAt}:${litter.parents.join(',')}`).join('|');
      const planKey = `${decor}|${next.game.cycle}|${next.game.residents.join(',')}|${breedingKey}`;
      if (planKey !== previousPlan) { previousPlan = planKey; setTargets(next.game); }
      if (next.request && next.request !== previous?.request) invite(next.request, next.game);
      refreshPlacements();
    },
    dispose() {
      disposed = true;
      unbindGestures?.();
      window.clearTimeout(gestationTimeout);
      window.clearTimeout(drag?.hold);
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', pointerDown);
      renderer.domElement.removeEventListener('contextmenu', contextMenu);
      renderer.domElement.removeEventListener('keydown', keyDown);
      renderer.domElement.removeEventListener('pointermove', pointerMove);
      renderer.domElement.removeEventListener('pointerleave', pointerLeave);
      renderer.domElement.removeEventListener('pointerup', pointerUp);
      renderer.domElement.removeEventListener('pointercancel', pointerCancel);
      for (const texture of spriteTextures.values()) void texture.then(map => map.dispose()).catch(() => {});
      spriteTextures.clear();
      renderer.dispose();
      model.dispose();
      catHighlight.geometry.dispose();
      catHighlight.material.dispose();
      labels.remove();
      destinations.remove();
      renderer.domElement.remove();
    },
  };
}
