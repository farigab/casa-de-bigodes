export const minZoom = .65;
export const maxZoom = 2.8;

export function scaleZoom(zoom: number, factor: number) {
  return Math.max(minZoom, Math.min(maxZoom, zoom * factor));
}

type Pixel = { x: number; y: number };
type Gesture = Pixel & { distance: number };

function gesture(points: Map<number, Pixel>): Gesture {
  const [a, b] = points.values();
  return b
    ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(b.x - a.x, b.y - a.y) }
    : { ...a, distance: 0 };
}

// Convert a drag or pinch to a camera displacement on the ground plane.
// Each screen point is measured at its own scale so the pinch stays anchored.
export function moveCamera(
  from: Gesture, to: Gesture, zoom: number, unitsPerPixel: number,
  right: { x: number; z: number }, tilt: number,
) {
  const next = from.distance && to.distance ? scaleZoom(zoom, to.distance / from.distance) : zoom;
  const across = (from.x / zoom - to.x / next) * unitsPerPixel;
  const down = (from.y / zoom - to.y / next) * unitsPerPixel / tilt;
  return { dx: across * right.x - down * right.z, dz: across * right.z + down * right.x, zoom: next };
}

// Capture only after crossing the drag threshold, leaving plain taps on the
// canvas, cat labels and furniture intact. A second finger always takes priority.
export function bindMapGestures(
  host: HTMLElement, movingItem: () => boolean, cancelPick: () => void,
  move: (from: Gesture, to: Gesture) => void,
) {
  const points = new Map<number, Pixel>();
  let moving = false;
  function point(event: PointerEvent) {
    const rect = host.getBoundingClientRect();
    return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 };
  }
  function capture() {
    moving = true;
    cancelPick();
    for (const id of points.keys()) host.setPointerCapture(id);
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || points.size >= 2) return;
    points.set(event.pointerId, point(event));
    if (points.size === 2) capture();
  }
  function drag(event: PointerEvent) {
    if (!points.has(event.pointerId)) return;
    const from = gesture(points);
    const next = point(event);
    if (!moving) {
      if (movingItem()) {
        points.set(event.pointerId, next);
        return;
      }
      if (Math.hypot(next.x - from.x, next.y - from.y) < 6) return;
      capture();
    }
    points.set(event.pointerId, next);
    move(from, gesture(points));
  }
  function end(event: PointerEvent) {
    points.delete(event.pointerId);
    if (!points.size) moving = false;
  }

  host.addEventListener('pointerdown', down, true);
  host.addEventListener('pointermove', drag, true);
  host.addEventListener('pointerup', end, true);
  host.addEventListener('pointercancel', end, true);
  return () => {
    host.removeEventListener('pointerdown', down, true);
    host.removeEventListener('pointermove', drag, true);
    host.removeEventListener('pointerup', end, true);
    host.removeEventListener('pointercancel', end, true);
  };
}
