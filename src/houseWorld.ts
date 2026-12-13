import * as T from 'three';
import { activityFor, findItem, type GameState } from './game.ts';
import { cats, catGenes, type CatGenes, type CatId, type FurnitureId } from './catalog.ts';
import { chooseAutonomousIntent } from './catBehavior.ts';
import { profileForCat, steerAlongPath, type MotionProfile, type Velocity } from './catMovement.ts';
import { areaIds, areas, dimensions, slotById, slots, type HouseView, type Point, type SlotId } from './house.ts';
import { houseObstacles, nearestFloor, passable, walkingRoute } from './houseNavigation.ts';
import { makeCat, makeFurniture, makeHouse, Models } from './houseModels.ts';

export type MapPick = { kind: 'cat'; id: CatId } | { kind: 'item'; id: FurnitureId }
  | { kind: 'slot'; id: SlotId } | { kind: 'move'; item: FurnitureId; slot: SlotId }
  | { kind: 'move-start'; item: FurnitureId }
  | { kind: 'area'; id: Exclude<HouseView, 'all'> };
export type WorldOptions = { game: GameState; view: HouseView; zoom: number; editing: boolean; selected: FurnitureId | null };

type MotionTarget = { ground: Point; landing?: T.Vector3; pose: 'walk' | 'rest' | 'climb' | 'play' | 'idle' };
type Jump = { from: T.Vector3; to: T.Vector3; elapsed: number; duration: number };
type Actor = ReturnType<typeof makeCat> & {
  id: CatId; label: HTMLButtonElement; path: Point[]; target?: MotionTarget; jump?: Jump; perch?: Point; needsRoute: boolean;
  resting: boolean; genes: CatGenes; profile: MotionProfile; velocity: Velocity; decisionAt: number; randomSeed: number;
};
type DragState = { item: FurnitureId; source: SlotId; root: T.Group; pointerId: number; startX: number; startY: number;
  active: boolean; startedInEdit: boolean; cancelled?: boolean; hold?: number; target?: SlotId };

const clamp = T.MathUtils.clamp;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
function nextRandom(actor: Actor) {
  actor.randomSeed = (Math.imul(actor.randomSeed, 1664525) + 1013904223) >>> 0;
  return actor.randomSeed / 0x1_0000_0000;
}

export function createHouseWorld(host: HTMLElement, onPick: (choice: MapPick) => void) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor('#dce5cc');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.touchAction = 'none';
  host.append(renderer.domElement);

  const overlay = document.createElement('div');
  overlay.className = 'world-overlay';
  host.append(overlay);
  const model = new Models();
  const scene = new T.Scene();
  scene.add(makeHouse(model));
  scene.add(new T.HemisphereLight('#fff6e1', '#7e927a', 2.3));
  const sun = new T.DirectionalLight('#ffe7bb', 2.6);
  sun.position.set(-6, 14, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 13;
  sun.shadow.camera.bottom = -13;
  sun.shadow.camera.far = 35;
  sun.shadow.normalBias = .027;
  sun.shadow.bias = -.0002;
  scene.add(sun);

  const camera = new T.OrthographicCamera(-12, 12, 7, -7, .1, 100);
  const lookAt = new T.Vector3(0, .14, 0);
  const offset = new T.Vector3(9.5, 17, 19);
  const projector = new T.Vector3();
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const hit = new T.Vector3();
  const physical = new Map<FurnitureId, T.Group>();
  const props = new Map<FurnitureId, T.Group>();
  const actors = new Map<CatId, Actor>();
  const placements = new Map<SlotId, T.Group>();
  const cameraLabels = new Map<Exclude<HouseView, 'all'>, HTMLButtonElement>();
  const placementGroup = new T.Group();
  scene.add(placementGroup);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let options: WorldOptions | undefined;
  let previousPlan = '';
  let previousDecor = '';
  let obstacles = houseObstacles({});
  let width = 1;
  let height = 1;
  let frame = 0;
  let earlier = 0;
  let scale = 1;
  let drag: DragState | undefined;

  for (const id of areaIds) {
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'world-room-label';
    label.textContent = areas[id].name;
    label.style.setProperty('--room-color', areas[id].color);
    label.addEventListener('click', () => onPick({ kind: 'area', id }));
    cameraLabels.set(id, label);
    overlay.append(label);
  }

  for (const slot of slots) {
    const marker = new T.Group();
    marker.position.set(slot.x, .065, slot.z);
    marker.userData.pick = { kind: 'slot', id: slot.id } satisfies MapPick;
    model.disc(marker, slot.feature === 'sun' ? '#ffce78' : '#eaf1db', 0, 0, 0, .38, .035);
    model.disc(marker, '#8cae76', 0, .025, 0, .29, .026);
    model.box(marker, '#fffbe3', 0, .043, 0, .30, .03, .045);
    model.box(marker, '#fffbe3', 0, .043, 0, .044, .03, .30);
    placements.set(slot.id, marker);
    placementGroup.add(marker);
  }

  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function putLabel(label: HTMLElement, x: number, y: number, z: number) {
    projector.set(x, y, z).project(camera);
    const visible = projector.z > -1 && projector.z < 1 && Math.abs(projector.x) < 1 && Math.abs(projector.y) < 1;
    label.style.visibility = visible ? 'visible' : 'hidden';
    if (visible) label.style.transform = `translate3d(${(projector.x + 1) * width / 2}px,${(1 - projector.y) * height / 2}px,0) translate(-50%,-50%)`;
  }

  function setDecor(game: GameState) {
    for (const prop of props.values()) scene.remove(prop);
    props.clear();
    for (const slot of slots) {
      const id = game.layout[slot.id];
      if (!id) continue;
      let model3d = physical.get(id);
      if (!model3d) {
        model3d = makeFurniture(id, model);
        model3d.userData.pick = { kind: 'item', id } satisfies MapPick;
        physical.set(id, model3d);
      }
      model3d.position.set(slot.x, 0, slot.z);
      props.set(id, model3d);
      scene.add(model3d);
    }
    obstacles = houseObstacles(game.layout);
  }

  function makeActor(id: CatId, n: number, genes: CatGenes = catGenes[id]): Actor {
    const cat = makeCat(id, model);
    const start = nearestFloor({ x: -4.75 + n * .48, z: 3.3 + (n % 2) * .9 }, obstacles);
    cat.root.position.set(start.x, 0, start.z);
    cat.root.userData.pick = { kind: 'cat', id } satisfies MapPick;
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'world-cat-label';
    label.textContent = cats[id].name;
    label.setAttribute('aria-label', `Abrir ficha de ${cats[id].name}`);
    label.addEventListener('click', () => onPick({ kind: 'cat', id }));
    overlay.append(label);
    scene.add(cat.root);
    return { ...cat, id, label, path: [], needsRoute: true, resting: false, genes, profile: profileForCat(id, genes),
      velocity: { x: 0, z: 0 }, decisionAt: 0, randomSeed: Math.floor(Math.random() * 0xffffffff) || 1 };
  }

  function setTargets(game: GameState) {
    const reserved: Point[] = [];
    const elevated = new Set<SlotId>();
    game.residents.forEach((id, index) => {
      let actor = actors.get(id);
      if (!actor) { actor = makeActor(id, index); actors.set(id, actor); }
      const action = activityFor(id, game.layout, Math.max(1, game.cycle));
      const slot = action.slot && slotById.get(action.slot);
      const item = action.slot && game.layout[action.slot];
      let destination: MotionTarget;
      if (slot && item) {
        const [w, d, h] = dimensions[item];
        const sides = [
          { x: slot.x, z: slot.z + d / 2 + .36 }, { x: slot.x + w / 2 + .37, z: slot.z },
          { x: slot.x - w / 2 - .37, z: slot.z }, { x: slot.x, z: slot.z - d / 2 - .36 },
        ].filter(point => passable(point, obstacles) && reserved.every(other => distance(point, other) > .76));
        sides.sort((a, b) => distance(actor!.root.position, a) - distance(actor!.root.position, b));
        const ground = sides[0] ?? nearestFloor({ x: slot.x - .85, z: slot.z + .85 }, obstacles);
        const useTop = (action.kind === 'climb' || action.kind === 'rest') && !elevated.has(slot.id) && item !== 'bed';
        if (useTop) elevated.add(slot.id);
        const landing = useTop ? new T.Vector3(slot.x + (item === 'steps' ? .39 : 0), h, slot.z) : undefined;
        destination = { ground, landing, pose: action.kind };
      } else {
        const room = areas[areaIds[(Math.floor(game.cycle / 2) + index) % areaIds.length]];
        const ground = nearestFloor({ x: room.x + (index % 2 ? -.8 : .65), z: room.z + (index % 3 - 1) * .66 }, obstacles);
        destination = { ground, pose: 'idle' };
      }
      reserved.push(destination.ground);
      const previous = actor.target;
      if (previous && previous.pose === destination.pose && distance(previous.ground, destination.ground) < .01
        && previous.landing?.y === destination.landing?.y && (!!previous.landing === !!destination.landing)
        && (!previous.landing || distance(previous.landing, destination.landing!) < .01)) return;
      actor.target = destination;
      actor.needsRoute = true;
      actor.path = [];
      actor.decisionAt = 0;
    });
  }

  function jumpTo(actor: Actor, destination: T.Vector3) {
    actor.velocity.x = 0;
    actor.velocity.z = 0;
    actor.jump = { from: actor.root.position.clone(), to: destination, elapsed: 0,
      duration: .39 + Math.abs(destination.y - actor.root.position.y) * .20 };
    actor.root.rotation.y = Math.atan2(destination.x - actor.root.position.x, destination.z - actor.root.position.z);
  }

  function updateActor(actor: Actor, dt: number, time: number) {
    const destination = actor.target;
    if (!destination) return;
    const position = actor.root.position;
    let moving = false;
    if (reduce.matches) {
      if (destination.landing) position.copy(destination.landing);
      else position.set(destination.ground.x, 0, destination.ground.z);
      actor.needsRoute = false;
      actor.jump = undefined;
      actor.perch = destination.landing ? destination.ground : undefined;
    } else if (actor.jump) {
      const jump = actor.jump;
      jump.elapsed += dt;
      const p = clamp(jump.elapsed / jump.duration, 0, 1);
      position.lerpVectors(jump.from, jump.to, p);
      position.y += (.27 + Math.max(0, jump.to.y - jump.from.y) * .17) * 4 * p * (1 - p);
      if (p === 1) actor.jump = undefined;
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
        actor.path = walkingRoute(position, destination.ground, obstacles);
        actor.needsRoute = false;
      }
    } else if (actor.path.length > 0) {
      const neighbors = Array.from(actors.values())
        .filter(other => other !== actor && Math.abs(other.root.position.y - position.y) < .33)
        .map(other => ({ x: other.root.position.x, z: other.root.position.z }));
      const step = steerAlongPath(position, actor.velocity, actor.path, dt, actor.profile, obstacles, neighbors);
      moving = step.moving;
      if (step.blocked) { actor.needsRoute = true; actor.path = []; }
      if (moving) {
        actor.root.rotation.y += Math.atan2(Math.sin(step.heading - actor.root.rotation.y), Math.cos(step.heading - actor.root.rotation.y))
          * (1 - Math.exp(-actor.profile.turnSpeed * dt));
        const screenDirection = Math.sin(step.heading) * .894 - Math.cos(step.heading) * .447;
        actor.sprite.scale.x = Math.sign(screenDirection || 1) * .91;
      }
    } else if (destination.landing && !actor.perch && distance(position, destination.ground) < .24) {
      actor.perch = destination.ground;
      jumpTo(actor, destination.landing);
    }

    const rest = !moving && !actor.jump && destination.pose === 'rest';
    const play = !reduce.matches && !moving && !actor.jump && destination.pose === 'play';
    const wave = reduce.matches ? 0 : time * 13;
    actor.resting = rest;
    actor.setPose(rest ? 'rest' : moving ? 'walk' : 'idle', time);
    const stride = Math.abs(Math.sin(wave));
    const bob = reduce.matches ? 0 : moving ? .035 + stride * .145 : play ? Math.max(0, Math.sin(time * 2.7) - .4) * .23 : Math.sin(time * 2 + actor.id.length) * .024;
    actor.sprite.position.y = .015 + bob;
    actor.sprite.scale.x = Math.sign(actor.sprite.scale.x || 1) * (moving ? .91 + stride * .045 : rest ? .88 : .91);
    actor.sprite.scale.y = rest ? .86 : moving ? 1.03 + stride * .13 : 1.10 + Math.sin(time * 2 + actor.id.length) * .025 + (play ? bob * .15 : 0);
    actor.sprite.material.rotation = reduce.matches ? 0 : moving ? Math.sin(wave) * .095 : play ? Math.sin(time * 2.7) * .07 : Math.sin(time * 1.7 + actor.id.length) * .025;
    actor.shadow.position.y = .014 - position.y;
    actor.shadow.scale.set(.38 + bob * .12, .25 + bob * .06, 1);

    const currentTarget = actor.target;
    const settled = currentTarget && !actor.needsRoute && !actor.jump && actor.path.length === 0
      && Math.hypot(actor.velocity.x, actor.velocity.z) < .08
      && (!currentTarget.landing || !!actor.perch);
    if (settled && currentTarget) {
      if (!actor.decisionAt) {
        const pause = currentTarget.pose === 'rest' ? 4.5 : currentTarget.pose === 'play' ? 2.2 : 1.6;
        actor.decisionAt = time + pause + nextRandom(actor) * (2.5 + (1 - actor.genes.energy) * 2.5);
      } else if (time >= actor.decisionAt) {
        const neighbors = Array.from(actors.values()).filter(other => other !== actor)
          .map(other => ({ x: other.root.position.x, z: other.root.position.z }));
        const intent = chooseAutonomousIntent(actor.id, { x: position.x, z: position.z }, options!.game.layout,
          obstacles, () => nextRandom(actor), neighbors, actor.genes);
        actor.target = { ...intent, pose: intent.pose };
        actor.path = [];
        actor.needsRoute = true;
        actor.decisionAt = 0;
      }
    }
  }

  function animate(milliseconds: number) {
    frame = requestAnimationFrame(animate);
    const dt = earlier ? Math.min(.055, (milliseconds - earlier) / 1000) : .016;
    earlier = milliseconds;
    const cameraArea = !options?.editing && options?.view && options.view !== 'all' ? areas[options.view] : undefined;
    const factor = reduce.matches ? 1 : Math.min(1, dt * 6);
    lookAt.x = T.MathUtils.lerp(lookAt.x, cameraArea?.x ?? 0, factor);
    lookAt.y = T.MathUtils.lerp(lookAt.y, cameraArea ? .42 : .12, factor);
    lookAt.z = T.MathUtils.lerp(lookAt.z, cameraArea?.z ?? 0, factor);
    scale = T.MathUtils.lerp(scale, options?.zoom ?? 1, factor);
    const ratio = width / height;
    const extent = (cameraArea ? Math.max(7.4, 10.8 / ratio) : Math.max(13.8, 20.4 / ratio)) / scale;
    camera.left = -extent * ratio / 2;
    camera.right = -camera.left;
    camera.top = extent / 2;
    camera.bottom = -camera.top;
    camera.position.copy(lookAt).add(offset);
    camera.lookAt(lookAt);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const time = milliseconds / 1000;
    for (const actor of actors.values()) {
      updateActor(actor, dt, time);
      const { x, y, z } = actor.root.position;
      actor.label.hidden = !!options?.editing || (!!cameraArea && (Math.abs(x - cameraArea.x) > 4.25 || Math.abs(z - cameraArea.z) > 3.85));
      if (!actor.label.hidden) putLabel(actor.label, x, y + (actor.resting ? .76 : 1.23), z);
    }
    for (const [id, label] of cameraLabels) {
      label.hidden = options?.view !== 'all' || !!options.editing;
      if (!label.hidden) putLabel(label, areas[id].x - 1.95, .07, areas[id].z + 3.04);
    }
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(animate);

  function click(event: PointerEvent) {
    if (!options || event.button !== 0) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) * 2 / rect.width - 1, 1 - (event.clientY - rect.top) * 2 / rect.height);
    ray.setFromCamera(pointer, camera);
    const objects = options.editing
      ? Array.from(placements.values()).filter(marker => marker.visible)
      : [...Array.from(actors.values(), actor => actor.root), ...props.values()];
    const intersection = ray.intersectObjects(objects, true)[0];
    let target = intersection?.object;
    while (target && !target.userData.pick && target.parent) target = target.parent;
    if (target?.userData.pick) { onPick(target.userData.pick as MapPick); return; }
    if (!ray.ray.intersectPlane(floor, hit)) return;
    if (!options.editing && options.view === 'all' && Math.abs(hit.x) <= 8 && Math.abs(hit.z) <= 7) {
      const id = areaIds.find(id => Math.abs(areas[id].x - hit.x) < 4 && Math.abs(areas[id].z - hit.z) < 3.5);
      if (id) onPick({ kind: 'area', id });
    }
    if (options.editing) {
      const slot = slots.find(slot => placements.get(slot.id)?.visible && distance(slot, hit) < .83);
      if (slot) onPick({ kind: 'slot', id: slot.id });
    }
  }

  function setPointerRay(event: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) * 2 / rect.width - 1, 1 - (event.clientY - rect.top) * 2 / rect.height);
    ray.setFromCamera(pointer, camera);
  }

  function placeable(item: FurnitureId, source: SlotId, slot: SlotId) {
    const target = options?.game.layout[slot];
    return slot !== source && (!target || target !== item);
  }

  function refreshPlacements() {
    if (!options) return;
    const item = drag?.active ? drag.item : options.selected;
    const source = drag?.active ? drag.source : item ? findItem(options.game.layout, item) : undefined;
    for (const slot of slots) {
      const placed = options.game.layout[slot.id];
      const canPlace = item
        ? source ? placeable(item, source, slot.id) : !placed
        : !!placed;
      const inView = drag?.active || options.view === 'all' || options.view === slot.area;
      const marker = placements.get(slot.id)!;
      marker.visible = options.editing && canPlace && inView;
      marker.scale.setScalar(drag?.active && drag.target === slot.id ? 1.55 : 1);
    }
  }

  function pointerDown(event: PointerEvent) {
    if (!options || event.button !== 0 || !event.isPrimary) return;
    setPointerRay(event);
    const intersection = ray.intersectObjects(Array.from(props.values()), true)[0];
    let target = intersection?.object;
    while (target && !target.userData.pick && target.parent) target = target.parent;
    const pick = target?.userData.pick as MapPick | undefined;
    if (pick?.kind !== 'item') return;
    const source = findItem(options.game.layout, pick.id);
    const root = props.get(pick.id);
    if (!source || !root) return;
    const state: DragState = { item: pick.id, source, root, pointerId: event.pointerId,
      startX: event.clientX, startY: event.clientY, active: false, startedInEdit: !!options.editing };
    drag = state;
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
    setPointerRay(event);
    if (!ray.ray.intersectPlane(floor, hit)) return;
    let nearest: SlotId | undefined;
    let nearestDistance = Infinity;
    for (const slot of slots) {
      if (!placeable(drag.item, drag.source, slot.id)) continue;
      const gap = distance(slot, hit);
      if (gap < nearestDistance) { nearest = slot.id; nearestDistance = gap; }
    }
    drag.target = nearestDistance < 1 ? nearest : undefined;
    if (drag.target) {
      const destination = slotById.get(drag.target)!;
      drag.root.position.set(destination.x, 0, destination.z);
    } else {
      drag.root.position.set(clamp(hit.x, -8, 8), 0, clamp(hit.z, -7, 7));
    }
    refreshPlacements();
  }

  function pointerUp(event: PointerEvent) {
    if (!drag || drag.pointerId !== event.pointerId) { click(event); return; }
    const finished = drag;
    drag = undefined;
    window.clearTimeout(finished.hold);
    if (finished.cancelled) return;
    finished.root.position.set(slotById.get(finished.source)!.x, 0, slotById.get(finished.source)!.z);
    refreshPlacements();
    if (finished.active && finished.target) onPick({ kind: 'move', item: finished.item, slot: finished.target });
    else if (!finished.active && finished.startedInEdit) onPick({ kind: 'slot', id: finished.source });
    else if (!finished.active) onPick({ kind: 'item', id: finished.item });
  }

  function pointerCancel(event: PointerEvent) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    window.clearTimeout(drag.hold);
    drag.root.position.set(slotById.get(drag.source)!.x, 0, slotById.get(drag.source)!.z);
    drag = undefined;
    refreshPlacements();
  }

  renderer.domElement.addEventListener('pointerdown', pointerDown);
  renderer.domElement.addEventListener('pointermove', pointerMove);
  renderer.domElement.addEventListener('pointerup', pointerUp);
  renderer.domElement.addEventListener('pointercancel', pointerCancel);

  return {
    sync(next: WorldOptions) {
      options = next;
      const decor = JSON.stringify(slots.map(slot => next.game.layout[slot.id] ?? null));
      if (decor !== previousDecor) { previousDecor = decor; setDecor(next.game); }
      const plan = `${decor}|${next.game.cycle}|${next.game.residents.join(',')}`;
      if (plan !== previousPlan) { previousPlan = plan; setTargets(next.game); }
      refreshPlacements();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', pointerDown);
      renderer.domElement.removeEventListener('pointermove', pointerMove);
      renderer.domElement.removeEventListener('pointerup', pointerUp);
      renderer.domElement.removeEventListener('pointercancel', pointerCancel);
      renderer.dispose();
      model.dispose();
      renderer.domElement.remove();
      overlay.remove();
    },
  };
}
