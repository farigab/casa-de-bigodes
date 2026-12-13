import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Sprite } from './Art.tsx';
import { furniture, type CatId, type FurnitureId } from './catalog.ts';
import { findItem, type GameState } from './game.ts';
import { areaIds, areas, slots, type AreaId, type HouseView } from './house.ts';
import type { MapPick, createHouseWorld } from './houseWorld.ts';

type Props = {
  game: GameState; view: HouseView; zoom: number; editing: boolean; selected: FurnitureId | null;
  onView: (view: HouseView) => void; onPick: (choice: MapPick) => void;
  onRoom: (id: CatId, area: AreaId) => void;
  onZoom: Dispatch<SetStateAction<number>>;
};

const minZoom = .65;
const maxZoom = 2.8;

function scaleZoom(zoom: number, factor: number) {
  return Math.max(minZoom, Math.min(maxZoom, zoom * factor));
}

export function HouseMap({ game, view, zoom, editing, selected, onView, onPick, onRoom, onZoom }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof createHouseWorld> | undefined>(undefined);
  const pickRef = useRef(onPick);
  const [mode, setMode] = useState<'loading' | '3d' | 'plan'>('loading');
  const options = { game, view, zoom, editing, selected };
  const optionsRef = useRef(options);
  const source = selected && findItem(game.layout, selected);
  // Keep every room available as a destination while furniture is selected.
  const valid = slots.filter(slot => {
    const item = game.layout[slot.id];
    return (selected || view === 'all' || slot.area === view) &&
      (item ? !selected || (!!source && selected !== item) : !!selected);
  });
  const visibleAreas = view === 'all' ? areaIds : [view];
  const positionAreas = selected ? areaIds : visibleAreas;

  useEffect(() => {
    optionsRef.current = { game, view, zoom, editing, selected };
    pickRef.current = onPick;
    world.current?.sync(optionsRef.current);
  }, [game, view, zoom, editing, selected, onPick]);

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
      world.current = createHouseWorld(host, choice => pickRef.current(choice), onRoom);
      world.current.sync(optionsRef.current);
      setMode('3d');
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
  }, [onRoom]);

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

  return <>
    <div className="world-toolbar">
      <div className="world-areas" role="group" aria-label="Áreas da casa">
        <button type="button" aria-pressed={view === 'all'} onClick={() => onView('all')}>Casa toda</button>
        {areaIds.map(id => <button type="button" key={id} aria-pressed={view === id}
          onClick={() => onView(id)}><i aria-hidden="true" style={{ background: areas[id].color }} />{areas[id].name}</button>)}
      </div>
    </div>
    <div className={`world-stage world-stage--${mode}${editing ? ' world-stage--editing' : ''}`}>
      <div className="world-canvas" ref={mount} />
      {mode === 'loading' && <p className="world-loading" role="status">Montando a casa…</p>}
      {mode === 'plan' && <div className="world-plan" aria-label="Planta interativa da casa">
        {visibleAreas.map(area => <section key={area}>
          <button className="plan-title" type="button" onClick={() => onView(area)}>
            <i style={{ background: areas[area].color }} />{areas[area].name}
          </button>
          <div className="plan-slots">
            {slots.filter(slot => slot.area === area).map(slot => {
              const item = game.layout[slot.id];
              const enabled = editing ? valid.some(candidate => candidate.id === slot.id) : !!item;
              const label = item ? furniture[item].name : slot.name;
              return <button type="button" key={slot.id} disabled={!enabled}
                onClick={() => editing ? onPick({ kind: 'slot', id: slot.id }) : item && onPick({ kind: 'item', id: item })}>
                {item ? <Sprite id={item} /> : <span aria-hidden="true">+</span>}{label}
              </button>;
            })}
          </div>
        </section>)}
      </div>}
    </div>
    {mode === '3d' && <div className="world-zoom" role="group" aria-label="Zoom da casa">
      <button type="button" aria-label="Diminuir zoom" disabled={zoom <= minZoom} onClick={() => onZoom(value => scaleZoom(value, 1 / 1.2))}>−</button>
      <button type="button" aria-label="Aumentar zoom" disabled={zoom >= maxZoom} onClick={() => onZoom(value => scaleZoom(value, 1.2))}>+</button>
    </div>}
    {editing && <details className="world-positions" open={mode === 'plan' || !!selected || undefined}>
      <summary>{selected ? `Mover ${furniture[selected].name.toLowerCase()} para…` : 'Arrastar ou escolher objeto pela lista'}</summary>
      {valid.length ? <div>
        {positionAreas.map(area => {
          const positions = valid.filter(slot => slot.area === area);
          if (!positions.length) return null;
          return <section key={area}><strong>{areas[area].name}</strong>
            {positions.map(slot => <button key={slot.id} type="button" onClick={() => onPick({ kind: 'slot', id: slot.id })}>
              {slot.name}{game.layout[slot.id] ? ` · ${furniture[game.layout[slot.id]!].name}` : ''}
            </button>)}
          </section>;
        })}
      </div> : <p>Selecione um objeto no inventário ou escolha outra área.</p>}
    </details>}
  </>;
}
