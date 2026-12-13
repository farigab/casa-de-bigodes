import { useEffect, useRef, useState } from 'react';
import { Sprite } from './Art.tsx';
import { furniture, type FurnitureId } from './catalog.ts';
import { findItem, type GameState } from './game.ts';
import { areaIds, areas, slots, type HouseView } from './house.ts';
import type { MapPick, createHouseWorld } from './houseWorld.ts';

type Props = {
  game: GameState; view: HouseView; editing: boolean; selected: FurnitureId | null;
  onView: (view: HouseView) => void; onPick: (choice: MapPick) => void; onEdit: () => void;
};

export function HouseMap({ game, view, editing, selected, onView, onPick, onEdit }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof createHouseWorld> | undefined>(undefined);
  const pickRef = useRef(onPick);
  const [mode, setMode] = useState<'loading' | '3d' | 'plan'>('loading');
  const [zoom, setZoom] = useState(1);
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
      world.current = createHouseWorld(host, choice => pickRef.current(choice));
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
  }, []);

  function openView(area: HouseView) {
    setZoom(1);
    onView(area);
  }

  return <>
    <div className="world-toolbar">
      <div className="world-areas" role="group" aria-label="Áreas da casa">
        <button type="button" aria-pressed={view === 'all'} onClick={() => openView('all')}>Casa toda</button>
        {areaIds.map(id => <button type="button" key={id} aria-pressed={view === id}
          onClick={() => openView(id)}><i style={{ background: areas[id].color }} />{areas[id].name}</button>)}
      </div>
      <button className={`button ${editing ? 'button--primary' : 'button--quiet'} world-edit`}
        type="button" aria-pressed={editing} onClick={onEdit}>{editing ? 'Concluir decoração' : 'Decorar casa'}</button>
    </div>
    <div className={`world-stage world-stage--${mode}${editing ? ' world-stage--editing' : ''}`}>
      <div className="world-canvas" ref={mount} />
      {mode === 'loading' && <p className="world-loading" role="status">Montando a casa…</p>}
      {mode === 'plan' && <div className="world-plan" aria-label="Planta interativa da casa">
        {visibleAreas.map(area => <section key={area}>
          <button className="plan-title" type="button" onClick={() => openView(area)}>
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
      {mode === '3d' && <div className="world-zoom" role="group" aria-label="Zoom da casa">
        <button type="button" aria-label="Diminuir zoom" disabled={zoom <= .8} onClick={() => setZoom(value => Math.max(.8, value - .2))}>−</button>
        <button type="button" aria-label="Aumentar zoom" disabled={zoom >= 1.6} onClick={() => setZoom(value => Math.min(1.6, value + .2))}>+</button>
      </div>}
    </div>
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
