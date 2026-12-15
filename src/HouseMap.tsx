import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { currentProperty } from './properties.ts';
import { Sprite } from './Art.tsx';
import { furniture, type CatId, type FurnitureId } from './catalog.ts';
import type { HouseRequest } from './furnitureUse.ts';
import { catAppearance, catName, findItem, offlineTaskInfo, offlineTaskKinds, taskReward, type GameState, type OfflineTaskKind } from './game.ts';
import { areaIds, areas, slots, type AreaId, type HouseView } from './house.ts';
import type { MapPick, createHouseWorld } from './houseWorld.ts';
import { dayPhaseAt } from './worldTime.ts';

type Props = {
  preview?: boolean; game: GameState; view: HouseView; zoom: number; editing: boolean; selected: FurnitureId | null;
  request: HouseRequest | null;
  taskMode: boolean; taskKind: OfflineTaskKind; now: number;
  onTaskMode: (enabled: boolean) => void; onTaskKind: (kind: OfflineTaskKind) => void;
  onView: (view: HouseView) => void; onPick: (choice: MapPick) => void;
  onRoom: (id: CatId, area: AreaId) => void;
  onZoom: Dispatch<SetStateAction<number>>;
};

const minZoom = .65;
const maxZoom = 2.8;

function scaleZoom(zoom: number, factor: number) {
  return Math.max(minZoom, Math.min(maxZoom, zoom * factor));
}

export function HouseMap({ preview = false, game, view, zoom, editing, selected, request, taskMode, taskKind, now, onTaskMode, onTaskKind, onView, onPick, onRoom, onZoom }: Props) {
  const property = currentProperty(game);
  const mount = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof createHouseWorld> | undefined>(undefined);
  const pickRef = useRef(onPick);
  const [mode, setMode] = useState<'loading' | '3d' | 'plan'>('loading');
  const options = { game, view, zoom, editing, selected, request };
  const optionsRef = useRef(options);
  const [previewAt, setPreviewAt] = useState(now);
  useEffect(() => { setPreviewAt(now); }, [taskMode, taskKind]);
  const source = selected && findItem(game.layout, selected);
  const day = dayPhaseAt(now);
  // Keep every room available as a destination while furniture is selected.
  const valid = slots.filter(slot => {
    const item = game.layout[slot.id];
    return (selected || view === 'all' || slot.area === view) &&
      (item ? !selected || (!!source && selected !== item) : !!selected);
  });
  const visibleAreas = selected || view === 'all' ? areaIds : [view];

  useEffect(() => {
    optionsRef.current = { game, view, zoom, editing, selected, request };
    pickRef.current = onPick;
    world.current?.sync(optionsRef.current);
  }, [game, view, zoom, editing, selected, request, onPick]);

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
      world.current = createHouseWorld(host, choice => pickRef.current(choice), onRoom, property, preview);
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
  }, [onRoom, property, preview]);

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
      {!preview && <div className="world-time" aria-label={`${day.label}, ${day.time}`}>
        <span aria-hidden="true">{day.icon}</span><strong>{day.label}</strong><time>{day.time}</time>
      </div>}
      {!preview && !editing && game.residents.length > 0 && <div className={`world-task-tools${taskMode ? ' world-task-tools--active' : ''}`}>
        <button type="button" className="world-task-toggle" aria-pressed={taskMode} onClick={() => onTaskMode(!taskMode)}>
          {taskMode ? 'Fechar tarefas' : 'Delegar tarefa'}
        </button>
      </div>}
      {taskMode && !editing && <section className="map-task-panel" aria-labelledby="map-task-title">
      <div className="map-task-heading"><span>ROTINA DA CASA</span><button type="button" aria-label="Fechar delegação" onClick={() => onTaskMode(false)}>×</button></div>
      <h2 id="map-task-title">Uma tarefa para cada gato</h2>
      <p className="map-task-lead">Escolha a atividade e toque em um gato no mapa para enviá-lo.</p>
      <div className="map-task-choices" role="group" aria-label="Escolher atividade">
        {offlineTaskKinds.map((kind, index) => <button key={kind} type="button" aria-pressed={taskKind === kind}
          className={`map-task-choice${taskKind === kind ? ' map-task-choice--selected' : ''}`} onClick={() => onTaskKind(kind)}>
          <span aria-hidden="true">{['✿', '⌕', '♡'][index]}</span><strong>{offlineTaskInfo[kind].title}</strong>
          <small>{offlineTaskInfo[kind].trait}</small>
        </button>)}
      </div>
      <div className="map-task-preview"><span>Prévia do cronômetro</span><strong aria-label="Cronômetro da atividade selecionada">{clock(now - previewAt)}</strong></div>
      <div className="map-task-residents">
        {game.residents.map(id => {
          const task = game.tasks[id];
          return <button className="map-task-resident" key={id} type="button" onClick={() => onPick({ kind: 'cat', id })}>
            <span className="map-task-cat-art"><Sprite id={catAppearance(game, id)} /></span>
            <span className="map-task-resident-copy"><strong>{catName(game, id)}</strong><small>{task ? offlineTaskInfo[task.kind].title : 'Sem tarefa'}</small></span>
            {task ? <span className="map-task-running"><strong>{clock(now - task.startedAt)}</strong><small>{taskReward(game, id, now)} moedas</small></span>
              : <span className="map-task-send">Enviar</span>}
          </button>;
        })}
      </div>
      </section>}
    </div>
    <div data-property={property} className={`world-stage world-stage--${mode}${editing ? ' world-stage--editing' : ''}`}>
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
              const enabled = preview ? false : editing ? valid.some(candidate => candidate.id === slot.id) : !!item;
              const label = item ? furniture[item].name : slot.name;
              const invited = !editing && item && request && 'item' in request && request.item === item ? catName(game, request.cat) : '';
              return <button type="button" key={slot.id} disabled={!enabled} data-invited={!!invited || undefined}
                aria-label={`${areas[area].name} · ${slot.name}${item ? ` · ${label}` : ''}${invited ? ` · Convite para ${invited}` : ''}`}
                onClick={() => editing ? onPick({ kind: 'slot', id: slot.id }) : item && onPick({ kind: 'item', id: item })}>
                {item ? <Sprite id={item} /> : <span aria-hidden="true">+</span>}{label}
                {invited && <small>Convite para {invited}</small>}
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
  </>;
}

function clock(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  return `${String(hours).padStart(2, '0')}:${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
