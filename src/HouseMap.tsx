import { furnitureInfo } from './christmasFurniture.ts';
import { sceneryTime, festival, festivalFeatures } from './christmasCats.ts';
import { ChristmasGarden } from './ChristmasGarden.tsx';
import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { currentProperty, properties, propertyMemoryFeatures } from './properties.ts';
import { Sprite } from './Art.tsx';
import { type CatId, type FurnitureId } from './catalog.ts';
import type { HouseRequest } from './furnitureUse.ts';
import { catName, findItem, type GameState } from './game.ts';
import { areaIds, areas, homePlan, type AreaId, type HouseFeatureId, type HouseView } from './house.ts';
import { estatePlan } from './estatePlans.ts';
import type { MapPick, createHouseWorld } from './houseWorld.ts';
import { dayPhaseAt } from './worldTime.ts';
import { maxZoom, minZoom, scaleZoom } from './mapCamera.ts';

type Props = {
  festive?: boolean; preview?: boolean; showAreas?: boolean; game: GameState; view: HouseView; zoom: number; editing: boolean; selected: FurnitureId | null;
  request: HouseRequest | null;
  now?: number;
  assistant?: ReactNode;
  cameraReset?: number;
  onView: (view: HouseView) => void; onPick: (choice: MapPick) => void;
  onRoom: (id: CatId, area: AreaId) => void;
  onObjectVisit?: (item: FurnitureId, cat: CatId) => void;
  onFeatureVisit?: (id: HouseFeatureId, cat?: CatId) => void;
  onDecorate?: () => void;
  onZoom: Dispatch<SetStateAction<number>>;
};

const compactMap = '(max-width: 760px), (max-width: 1100px) and (max-height: 560px), (max-width: 1100px) and (pointer: coarse)';

export function HouseClock({ now, festive = false }: { now: number; festive?: boolean }) {
  const day = dayPhaseAt(sceneryTime(now, festive));
  const time = festive ? dayPhaseAt(now).time : day.time;
  return <div className="world-time" role="img" aria-label={`${day.label}, ${time}`}>
    <span className="sky-window"><img src={day.icon} alt="" width="32" height="32" /></span>
    <span className="sky-copy" aria-hidden="true"><strong>{day.label}</strong><time>{time}</time></span>
  </div>;
}

export function HouseMap({ festive = false, preview = false, showAreas = true, game, view, zoom, editing, selected, request, now, assistant, cameraReset = 0, onView, onPick, onRoom, onZoom, onFeatureVisit, onObjectVisit, onDecorate }: Props) {
  const property = festive ? 'snow' : currentProperty(game);
  const features = festivalFeatures(festive ? festival() : null);
  const mount = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof createHouseWorld> | undefined>(undefined);
  const pickRef = useRef(onPick);
  const [mode, setMode] = useState<'loading' | '3d' | 'plan'>('loading');
  const [compact, setCompact] = useState(() => window.matchMedia(compactMap).matches);
  const options = { game, view, zoom, editing, selected, request, onFeatureVisit, onObjectVisit, compact, cameraReset };
  const optionsRef = useRef(options);
  const source = selected && findItem(game.layout, selected);
  const plan = mode === 'plan' ? (property === 'home' ? homePlan : estatePlan(festive ? 'christmas' : property)) : undefined;
  // Keep every room available as a destination while furniture is selected.
  const valid = plan?.slots.filter(slot => {
    const item = game.layout[slot.id];
    return (compact || selected || view === 'all' || slot.area === view) &&
      (item ? !selected || (!!source && selected !== item) : !!selected);
  }) ?? [];
  const visibleAreas = compact || selected || view === 'all' ? areaIds : [view];

  useEffect(() => {
    const query = window.matchMedia(compactMap);
    const update = () => setCompact(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    optionsRef.current = { game, view, zoom, editing, selected, request, onFeatureVisit, onObjectVisit, compact, cameraReset };
    pickRef.current = onPick;
    world.current?.sync(optionsRef.current);
  }, [game, view, zoom, editing, selected, request, onPick, onFeatureVisit, onObjectVisit, compact, cameraReset]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let active = true;
    const onLost = (event: Event) => {
      event.preventDefault();
      world.current?.dispose();
      world.current = undefined;
      setMode('plan');
    };
    host.addEventListener('webglcontextlost', onLost, true);
    void import('./houseWorld.ts').then(({ createHouseWorld }) => {
      if (!active) return;
      world.current = createHouseWorld(host, choice => pickRef.current(choice), onRoom, property, preview, festive);
      world.current.sync(optionsRef.current);
      // Keep the loading cover until the world's first animation frame has rendered.
      requestAnimationFrame(() => { if (active) setMode('3d'); });
    }).catch(() => {
      if (!active) return;
      world.current?.dispose();
      world.current = undefined;
      setMode('plan');
    });
    return () => {
      active = false;
      host.removeEventListener('webglcontextlost', onLost, true);
      world.current?.dispose();
      world.current = undefined;
    };
  }, [onRoom, property, preview, festive]);

  useEffect(() => {
    const host = mount.current;
    if (!host || mode !== '3d') return;
    const wheel = (event: WheelEvent) => {
      if (!event.deltaY || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? host.clientHeight : 1;
      const distance = Math.max(-160, Math.min(160, event.deltaY * unit));
      onZoom(value => scaleZoom(value, Math.exp(-distance * .0025)));
    };
    host.addEventListener('wheel', wheel, { passive: false });
    return () => host.removeEventListener('wheel', wheel);
  }, [mode, onZoom]);

  useEffect(() => {
    const host = mount.current;
    if (!host || mode !== '3d' || compact) return;
    let pinchDistance = 0;
    const distance = (touches: TouchList) => Math.hypot(
      touches[0].clientX - touches[1].clientX,
      touches[0].clientY - touches[1].clientY,
    );
    const startPinch = (event: TouchEvent) => {
      if (event.touches.length !== 2) { pinchDistance = 0; return; }
      event.preventDefault();
      // A pinch can start on a piece of furniture or a highlighted slot.
      world.current?.cancelGesture();
      pinchDistance = distance(event.touches);
    };
    const movePinch = (event: TouchEvent) => {
      if (event.touches.length !== 2 || !pinchDistance) return;
      event.preventDefault();
      const nextDistance = distance(event.touches);
      const delta = nextDistance - pinchDistance;
      if (Math.abs(delta) > 1) onZoom(value => scaleZoom(value, Math.exp(delta * .006)));
      pinchDistance = nextDistance;
    };
    const endPinch = (event: TouchEvent) => {
      if (event.touches.length < 2) pinchDistance = 0;
    };
    host.addEventListener('touchstart', startPinch, { passive: false });
    host.addEventListener('touchmove', movePinch, { passive: false });
    host.addEventListener('touchend', endPinch);
    host.addEventListener('touchcancel', endPinch);
    return () => {
      host.removeEventListener('touchstart', startPinch);
      host.removeEventListener('touchmove', movePinch);
      host.removeEventListener('touchend', endPinch);
      host.removeEventListener('touchcancel', endPinch);
    };
  }, [mode, onZoom, compact]);

  useEffect(() => {
    if (mode !== 'plan' || preview || editing || !request) return;
    if ('item' in request && findItem(game.layout, request.item)) {
      onObjectVisit?.(request.item, request.cat);
    } else if ('feature' in request && features) {
      onFeatureVisit?.(request.feature, request.cat);
    }
  }, [mode, preview, editing, request, game.layout, features, onFeatureVisit, onObjectVisit]);

  const showFilters = showAreas && !compact;
  return <>
    {(showFilters || (!preview && !editing)) && <div className="world-toolbar">
      {showFilters && <div className="world-areas" role="group" aria-label="Áreas da casa">
        <button type="button" aria-pressed={view === 'all'} onClick={() => onView('all')}>Casa toda</button>
        {areaIds.map(id => <button type="button" key={id} aria-pressed={view === id}
          onClick={() => onView(id)}><i aria-hidden="true" style={{ background: areas[id].color }} />{areas[id].name}</button>)}
      </div>}
      {!preview && !editing && onDecorate && <div className="world-toolbar-tools">
        {assistant && <span className="world-toolbar-mei">{assistant}</span>}
        <button type="button" className="world-decorate" onClick={onDecorate}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M5 18v2m14-2v2M3 16v-4a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
          </svg>
          Decorar a casa
        </button>
      </div>}
      {!preview && now !== undefined && <HouseClock now={now} festive={festive} />}
    </div>}
    <div data-property={property} data-gestures={compact || undefined} className={`world-stage world-stage--${mode}${editing ? ' world-stage--editing' : ''}`}>
      <div className="world-canvas" ref={mount} />
      <ChristmasGarden />
      {mode === 'loading' && <p className="world-loading" role="status">Montando a casa…</p>}
      {mode === 'plan' && <div className="world-plan" aria-label="Planta interativa da casa">
        {visibleAreas.map(area => <section key={area}>
          {compact
            ? <h3 className="plan-title"><i style={{ background: areas[area].color }} />{areas[area].name}</h3>
            : <button className="plan-title" type="button" onClick={() => onView(area)}>
              <i style={{ background: areas[area].color }} />{areas[area].name}
            </button>}
          <div className="plan-slots">
            {plan?.slots.filter(slot => slot.area === area).map(slot => {
              const item = game.layout[slot.id];
              const enabled = preview ? false : editing ? valid.some(candidate => candidate.id === slot.id) : !!item;
              const label = item ? furnitureInfo(item).name : slot.name;
              const invited = !editing && item && request && 'item' in request && request.item === item ? catName(game, request.cat) : '';
              return <button type="button" key={slot.id} disabled={!enabled} data-invited={!!invited || undefined}
                aria-label={`${areas[area].name} · ${slot.name}${item ? ` · ${label}` : ''}${invited ? ` · Convite para ${invited}` : ''}`}
                onClick={() => editing ? onPick({ kind: 'slot', id: slot.id }) : item && onPick({ kind: 'item', id: item })}>
                {item ? <Sprite id={item} /> : <span aria-hidden="true">+</span>}{label}
                {invited && <small>Convite para {invited}</small>}
              </button>;
            })}
            {plan && propertyMemoryFeatures.filter(id => plan.roomAt(plan.features[id]) === area).map(id => (
              <button type="button" key={id} disabled={preview || editing || !game.residents.length}
                onClick={() => onFeatureVisit?.(id)}>
                {(features ?? properties[property])[id]}
                <small>{festive && (features || currentProperty(game) !== 'snow') ? 'Visitar' : game.propertyMemories?.[property]?.[id] !== undefined ? 'No álbum' : 'Explorar'}</small>
              </button>
            ))}
          </div>
        </section>)}
      </div>}
    </div>
    {mode === '3d' && !compact && <div className="world-zoom" role="group" aria-label="Zoom da casa">
      <button type="button" aria-label="Diminuir zoom" disabled={zoom <= minZoom} onClick={() => onZoom(value => scaleZoom(value, 1 / 1.2))}>−</button>
      <button type="button" aria-label="Aumentar zoom" disabled={zoom >= maxZoom} onClick={() => onZoom(value => scaleZoom(value, 1.2))}>+</button>
    </div>}
  </>;
}

