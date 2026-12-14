import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { catPoseStyle, type CatPose } from './catArt.ts';
import type { CatId } from './catalog.ts';
import type { AreaId } from './house.ts';

type Point = { x: number; y: number };
const startToy: Point = { x: 72, y: 67 };
const startCat: Point = { x: 32, y: 71 };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function CatPlayScene({ appearance, name, area, canPlay, onCatch }: {
  appearance: CatId; name: string; area: AreaId; canPlay: boolean; onCatch: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const catElement = useRef<HTMLDivElement>(null);
  const illustration = useRef<HTMLSpanElement>(null);
  const toyElement = useRef<HTMLButtonElement>(null);
  const pointer = useRef<number | null>(null);
  const dragging = useRef(false);
  const toyAt = useRef<Point>({ ...startToy });
  const toyVelocity = useRef<Point>({ x: 0, y: 0 });
  const catAt = useRef<Point>({ ...startCat });
  const catVelocity = useRef<Point>({ x: 0, y: 0 });
  const gaitPhase = useRef(0);
  const facingLeft = useRef(false);
  const lastFacingChange = useRef(0);
  const caughtCount = useRef(0);
  const complete = useRef(false);
  const onCatchRef = useRef(onCatch);
  const appearanceRef = useRef(appearance);
  const frame = useRef<number>(0);
  const lastPointer = useRef<{ point: Point; time: number } | undefined>(undefined);
  const pawUntil = useRef(0);
  const nextCatch = useRef(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => { onCatchRef.current = onCatch; }, [onCatch]);
  useEffect(() => { appearanceRef.current = appearance; }, [appearance]);
  useEffect(() => {
    if (illustration.current) {
      Object.assign(illustration.current.style, catPoseStyle(appearance, 'sit'));
      illustration.current.style.transform = '';
    }
  }, [appearance]);

  function pointFrom(event: ReactPointerEvent<HTMLElement>): Point {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return startToy;
    return {
      x: clamp((event.clientX - rect.left) / rect.width * 100, 10, 90),
      y: clamp((event.clientY - rect.top) / rect.height * 100, 35, 85),
    };
  }

  function showPoint(element: HTMLElement | null, point: Point) {
    if (!element) return;
    element.style.left = `${point.x}%`;
    element.style.top = `${point.y}%`;
  }

  function startDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!canPlay || !event.isPrimary || complete.current) return;
    event.preventDefault();
    pointer.current = event.pointerId;
    dragging.current = true;
    toyVelocity.current = { x: 0, y: 0 };
    const point = pointFrom(event);
    toyAt.current = point;
    lastPointer.current = { point, time: event.timeStamp };
    showPoint(toyElement.current, point);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveToy(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging.current || pointer.current !== event.pointerId) return;
    const point = pointFrom(event);
    const previous = lastPointer.current;
    if (previous) {
      const seconds = Math.max(.016, (event.timeStamp - previous.time) / 1000);
      let vx = (point.x - previous.point.x) / seconds;
      let vy = (point.y - previous.point.y) / seconds;
      const speed = Math.hypot(vx, vy);
      if (speed > 180) { vx *= 180 / speed; vy *= 180 / speed; }
      toyVelocity.current = { x: vx, y: vy };
    }
    lastPointer.current = { point, time: event.timeStamp };
    toyAt.current = point;
    showPoint(toyElement.current, point);
  }

  function releaseToy(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    dragging.current = false;
    lastPointer.current = undefined;
  }

  function cancelDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    dragging.current = false;
    lastPointer.current = undefined;
    toyVelocity.current = { x: 0, y: 0 };
  }

  useEffect(() => {
    if (!canPlay) return;
    toyAt.current = { ...startToy };
    toyVelocity.current = { x: 0, y: 0 };
    catAt.current = { ...startCat };
    catVelocity.current = { x: 0, y: 0 };
    gaitPhase.current = 0;
    facingLeft.current = false;
    lastFacingChange.current = 0;
    dragging.current = false;
    pointer.current = null;
    caughtCount.current = 0;
    complete.current = false;
    pawUntil.current = 0;
    nextCatch.current = 0;
    setScore(0);
    setFinished(false);
    showPoint(toyElement.current, toyAt.current);
    showPoint(catElement.current, catAt.current);

    let previousTime = performance.now();
    const animate = (now: number) => {
      const dt = Math.min(.04, Math.max(0, (now - previousTime) / 1000));
      previousTime = now;
      const toy = toyAt.current;
      const speed = toyVelocity.current;
      const bounds = { minX: 10, maxX: 90, minY: 35, maxY: 85 };
      if (!dragging.current) {
        toy.x += speed.x * dt;
        toy.y += speed.y * dt;
        if (toy.x < bounds.minX || toy.x > bounds.maxX) {
          toy.x = clamp(toy.x, bounds.minX, bounds.maxX);
          speed.x *= -.62;
        }
        if (toy.y < bounds.minY || toy.y > bounds.maxY) {
          toy.y = clamp(toy.y, bounds.minY, bounds.maxY);
          speed.y *= -.62;
        }
        const friction = Math.exp(-1.65 * dt);
        speed.x *= friction;
        speed.y *= friction;
      }

      const cat = catAt.current;
      const catSpeed = catVelocity.current;
      const stageSize = stage.current?.getBoundingClientRect();
      const dx = (toy.x - cat.x) * (stageSize?.width ?? 1) / 100;
      const dy = (toy.y - cat.y) * (stageSize?.height ?? 1) / 100;
      const distance = Math.hypot(dx, dy);
      const normalizedX = dx / (stageSize?.width ?? 1) * 100;
      const normalizedY = dy / (stageSize?.height ?? 1) * 100;
      const length = Math.max(.001, Math.hypot(normalizedX, normalizedY));
      // Keep velocity in screen units while steering so acceleration is independent
      // of the stage's aspect ratio. Cats build speed gradually and brake near prey.
      const width = stageSize?.width ?? 1;
      const height = stageSize?.height ?? 1;
      let vx = catSpeed.x * width / 100;
      let vy = catSpeed.y * height / 100;
      const targetSpeed = clamp((distance - 34) * 1.05, 0, 78);
      const targetX = dx / length * targetSpeed;
      const targetY = dy / length * targetSpeed;
      let ax = targetX - vx;
      let ay = targetY - vy;
      const acceleration = distance < 74 ? 190 : 115;
      const change = Math.hypot(ax, ay);
      const maxChange = acceleration * dt;
      if (change > maxChange) { ax *= maxChange / change; ay *= maxChange / change; }
      vx += ax;
      vy += ay;
      catSpeed.x = vx / width * 100;
      catSpeed.y = vy / height * 100;
      cat.x = clamp(cat.x + catSpeed.x * dt, 8, 92);
      cat.y = clamp(cat.y + catSpeed.y * dt, 34, 89);
      if (distance <= 42) { catSpeed.x *= Math.exp(-8 * dt); catSpeed.y *= Math.exp(-8 * dt); }
      if (now - lastFacingChange.current > 180) {
        if (catSpeed.x < -6 && !facingLeft.current) {
          facingLeft.current = true;
          lastFacingChange.current = now;
        } else if (catSpeed.x > 6 && facingLeft.current) {
          facingLeft.current = false;
          lastFacingChange.current = now;
        }
      }

      if (!dragging.current && distance <= 45 && now >= nextCatch.current && !complete.current) {
        caughtCount.current += 1;
        setScore(caughtCount.current);
        pawUntil.current = now + 330;
        nextCatch.current = now + 780;
        const angle = now / 850 + caughtCount.current * 1.8;
        toy.x = clamp(cat.x + Math.cos(angle) * 12, bounds.minX, bounds.maxX);
        toy.y = clamp(cat.y + Math.sin(angle) * 13, bounds.minY, bounds.maxY);
        speed.x = Math.cos(angle) * 43;
        speed.y = Math.sin(angle) * 34;
        if (caughtCount.current >= 3) {
          complete.current = true;
          setFinished(true);
          speed.x = speed.y = catSpeed.x = catSpeed.y = 0;
          onCatchRef.current();
        }
      }

      showPoint(toyElement.current, toy);
      showPoint(catElement.current, cat);
      const walking = distance > 54;
      const pawing = now < pawUntil.current || distance <= 48;
      if (catElement.current) catElement.current.classList.toggle('is-chasing', walking && !complete.current);
      if (catElement.current) catElement.current.classList.toggle('is-pawing', pawing);
      if (illustration.current) {
        const pose: CatPose = complete.current || pawing ? 'paw' : walking ? 'walk' : 'sit';
        const catPixelsPerSecond = Math.hypot(catSpeed.x * (stageSize?.width ?? 1) / 100,
          catSpeed.y * (stageSize?.height ?? 1) / 100);
        if (walking) gaitPhase.current += dt * (2.2 + catPixelsPerSecond / 18);
        else gaitPhase.current *= Math.exp(-8 * dt);
        const gaitFrame = Math.floor(gaitPhase.current) % 4;
        Object.assign(illustration.current.style, catPoseStyle(appearanceRef.current, pose, gaitFrame));
        illustration.current.style.transform = facingLeft.current ? 'scaleX(-1)' : '';
      }
      if (!complete.current) frame.current = requestAnimationFrame(animate);
    };
    frame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame.current);
  }, [canPlay]);

  const message = finished ? `${name} pegou a pena três vezes!` : canPlay
    ? `Arraste e solte a pena. ${score} de 3 capturas.`
    : `${name} está descansando. A brincadeira volta em instantes.`;

  return <section className="cat-play" aria-label={`Brincar com ${name}`}>
    <div className={`cat-play-canvas cat-play-room cat-play-room--${area}`} ref={stage}
      onPointerMove={moveToy} onPointerUp={releaseToy} onPointerCancel={cancelDrag}>
      <div className="cat-play-window" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="cat-play-wall-art" aria-hidden="true"><span>✿</span></div>
      <div className="cat-play-floor" aria-hidden="true" />
      <div className="cat-play-score" aria-live="polite" aria-atomic="true">Penas {score}/3</div>
      <div className="cat-play-cat" ref={catElement} style={{ left: `${startCat.x}%`, top: `${startCat.y}%` }}>
        <span className="cat-play-bob" aria-hidden="true">
          <span className="cat-play-illustration" ref={illustration} />
        </span>
      </div>
      <button type="button" className={`cat-play-feather${finished ? ' is-caught' : ''}`}
        aria-label={`Arraste e solte a pena para ${name} perseguir`} disabled={!canPlay || finished}
        style={{ left: `${startToy.x}%`, top: `${startToy.y}%` }} ref={toyElement} onPointerDown={startDrag}>
        <svg viewBox="0 0 48 74" aria-hidden="true">
          <path d="M24 70C25 48 26 31 24 10" fill="none" stroke="#8c5b39" strokeWidth="4" strokeLinecap="round" />
          <path d="M23 39C6 36 5 20 12 12c10-10 22 1 11 10 17-12 23 7 8 12-3 1-6 2-8 5Z" fill="#f0bd58" stroke="#704c3a" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 38c-5-9-9-15-14-20m14 17c5-8 9-13 14-17m-15 15c-1-9 0-16 2-22" fill="none" stroke="#fff0bc" strokeWidth="2" strokeLinecap="round" />
          <path d="M19 45c-6-2-11 2-11 7 0 6 10 7 15 1m7-9c6-2 11 2 11 7 0 6-10 7-15 1" fill="#e98583" stroke="#704c3a" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
    <p className={`cat-play-hint${finished ? ' is-caught' : ''}`} role="status">{message}</p>
  </section>;
}
