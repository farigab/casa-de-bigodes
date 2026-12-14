import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { CatModelPreview } from './CatModelPreview.tsx';
import type { CatId } from './catalog.ts';
import type { AreaId } from './house.ts';

type Point = { x: number; y: number };
const startToy = { x: 72, y: 66 };
const startCat = { x: 34, y: 70 };

export function CatPlayScene({ appearance, name, area, canPlay, onCatch }: {
  appearance: CatId; name: string; area: AreaId; canPlay: boolean; onCatch: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const toyAt = useRef<Point>(startToy);
  const catchTimer = useRef<number | undefined>(undefined);
  const [toy, setToy] = useState(startToy);
  const [cat, setCat] = useState(startCat);
  const [chasing, setChasing] = useState(false);
  const [caught, setCaught] = useState(false);

  useEffect(() => {
    if (canPlay) {
      setToy(startToy);
      toyAt.current = startToy;
      setCat(startCat);
      setChasing(false);
      setCaught(false);
    }
    return () => window.clearTimeout(catchTimer.current);
  }, [canPlay]);

  function pointFrom(event: ReactPointerEvent<HTMLElement>) {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return startToy;
    return {
      x: Math.max(9, Math.min(91, (event.clientX - rect.left) / rect.width * 100)),
      y: Math.max(31, Math.min(87, (event.clientY - rect.top) / rect.height * 100)),
    };
  }

  function moveToy(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    const next = pointFrom(event);
    toyAt.current = next;
    setToy(next);
  }

  function startDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!canPlay || !event.isPrimary) return;
    event.preventDefault();
    pointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    const next = pointFrom(event);
    toyAt.current = next;
    setToy(next);
    setCaught(false);
  }

  function releaseToy(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    const next = toyAt.current;
    setCat({ x: next.x - 4, y: next.y - 2 });
    setChasing(true);
    window.clearTimeout(catchTimer.current);
    catchTimer.current = window.setTimeout(() => {
      setChasing(false);
      setCaught(true);
      onCatch();
    }, 560);
  }

  function cancelDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    setToy(startToy);
    toyAt.current = startToy;
    setChasing(false);
  }

  const message = caught ? `${name} pegou a pena!` : canPlay ? `Arraste a pena para ${name} perseguir.`
    : `${name} está descansando. A brincadeira volta em instantes.`;

  return <section className="cat-play" aria-label={`Brincar com ${name}`}>
    <div className={`cat-play-canvas cat-play-room cat-play-room--${area}`} ref={stage}
      onPointerMove={moveToy} onPointerUp={releaseToy} onPointerCancel={cancelDrag}>
      <div className="cat-play-window" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="cat-play-wall-art" aria-hidden="true"><span>✿</span></div>
      <div className="cat-play-floor" aria-hidden="true" />
      <div className={`cat-play-cat${chasing ? ' is-chasing' : ''}`} style={{ left: `${cat.x}%`, top: `${cat.y}%` }}>
        <CatModelPreview id={appearance} pose={chasing ? 'walk' : 'sit'} />
      </div>
      <button type="button" className={`cat-play-feather${caught ? ' is-caught' : ''}`}
        aria-label={`Arrastar a pena para ${name}`} disabled={!canPlay} style={{ left: `${toy.x}%`, top: `${toy.y}%` }}
        onPointerDown={startDrag}>
        <svg viewBox="0 0 48 74" aria-hidden="true">
          <path d="M24 70C25 48 26 31 24 10" fill="none" stroke="#8c5b39" strokeWidth="4" strokeLinecap="round" />
          <path d="M23 39C6 36 5 20 12 12c10-10 22 1 11 10 17-12 23 7 8 12-3 1-6 2-8 5Z" fill="#f0bd58" stroke="#704c3a" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 38c-5-9-9-15-14-20m14 17c5-8 9-13 14-17m-15 15c-1-9 0-16 2-22" fill="none" stroke="#fff0bc" strokeWidth="2" strokeLinecap="round" />
          <path d="M19 45c-6-2-11 2-11 7 0 6 10 7 15 1m7-9c6-2 11 2 11 7 0 6-10 7-15 1" fill="#e98583" stroke="#704c3a" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
    <p className={`cat-play-hint${caught ? ' is-caught' : ''}`} role="status">{message}</p>
  </section>;
}
