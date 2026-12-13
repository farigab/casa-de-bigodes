import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  bondHints, cats, catIds, furniture, furnitureIds, sceneIds, scenes, slots, visitorIds, visitors,
  type CatId, type FurnitureId, type SlotId, type VisitorId,
} from './catalog.ts';
import {
  activityFor, affectionProgress, CARE_REWARD, careWait, catProgress, findItem, houseProgress, knownFavorites, memoryFor, residentLimit, visitorReady,
  type CareAction, type GameState, type Recap,
} from './game.ts';
import { useGame } from './useGame.ts';
import { useAudio } from './useAudio.ts';
import { HouseMap } from './HouseMap.tsx';
import { areas, slotById, type AreaId, type HouseView } from './house.ts';
import type { MapPick } from './houseWorld.ts';
import { Sprite } from './Art.tsx';
import './styles.css';

const CatPlayScene = lazy(() => import('./CatPlayScene.tsx').then(module => ({ default: module.CatPlayScene })));

const icons = {
  paw: <><ellipse cx="6" cy="8" rx="2" ry="2.6" transform="rotate(-22 6 8)" /><ellipse cx="10" cy="5" rx="1.8" ry="2.5" /><ellipse cx="14.5" cy="5" rx="1.8" ry="2.5" /><ellipse cx="18.3" cy="8.2" rx="2" ry="2.6" transform="rotate(22 18 8)" /><path d="M6 17c0-2.3 3.4-5.5 6-5.5s6 3.2 6 5.5c0 2.6-2.5 3-4 2.3a4.4 4.4 0 0 0-4 0c-1.5.7-4 .3-4-2.3Z" /></>,
  home: <><path d="m3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6" /></>,
  album: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="9.5" r="1.6" /><path d="m4 17 5-4 3 2 4.5-4 4 4" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12 4 4L19 6" />,
  move: <path d="M12 3v18M3 12h18m-12-6 3-3 3 3m-6 12 3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3" />,
  moon: <path d="M20 15a8.5 8.5 0 0 1-11-11 8.6 8.6 0 1 0 11 11Z" />,
  heart: <path d="M20 8.5c0 4-8 8.6-8 8.6S4 12.5 4 8.5a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2Z" />,
  spark: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" />,
  box: <><path d="m3 8 9-4 9 4v9l-9 4-9-4zM3 8l9 4 9-4m-9 4v9M7 6l9 4" /></>,
  door: <><path d="M5 21h14M7 21V5l10-2v18M13 12h1" /></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" fill={name === 'paw' ? 'currentColor' : 'none'} stroke={name === 'paw' ? 'none' : 'currentColor'}
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function SoundControl({ audio }: { audio: ReturnType<typeof useAudio> }) {
  const [open, setOpen] = useState(false);
  const enabled = audio.settings.music || audio.settings.effects;
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);
  return <div className="sound-control">
    <button type="button" className="sound-toggle" aria-expanded={open} aria-haspopup="true"
      onClick={() => {
        if (!enabled) { audio.setMusic(true); audio.setEffects(true); }
        else audio.resume();
        setOpen(value => !value);
      }}>
      <span aria-hidden="true">♫</span> {enabled ? 'Som' : 'Ativar som'}
    </button>
    {open && <div className="sound-menu" role="dialog" aria-label="Configurações de som">
      <div className="sound-menu-head"><strong>Som da casa</strong>
        <button type="button" className="sound-close" onClick={() => setOpen(false)} aria-label="Fechar configurações de som">
          <Icon name="close" />
        </button>
      </div>
      <div className="sound-channel">
        <label className="sound-option"><input type="checkbox" checked={audio.settings.music}
          onChange={event => audio.setMusic(event.currentTarget.checked)} /> Música ambiente</label>
        <label className="sound-volume"><span>Volume da música · {Math.round(audio.settings.musicVolume * 100)}%</span>
          <input type="range" min="0" max="100" value={Math.round(audio.settings.musicVolume * 100)}
            onChange={event => audio.setMusicVolume(Number(event.currentTarget.value) / 100)} />
        </label>
      </div>
      <div className="sound-channel">
        <label className="sound-option"><input type="checkbox" checked={audio.settings.effects}
          onChange={event => audio.setEffects(event.currentTarget.checked)} /> Vozes e sons dos gatos</label>
        <label className="sound-volume"><span>Volume dos gatos · {Math.round(audio.settings.catVolume * 100)}%</span>
          <input type="range" min="0" max="100" value={Math.round(audio.settings.catVolume * 100)}
            onChange={event => audio.setCatVolume(Number(event.currentTarget.value) / 100)} />
        </label>
      </div>
    </div>}
  </div>;
}

const number = new Intl.NumberFormat('pt-BR');
type Inspection = { kind: 'cat'; id: CatId } | { kind: 'item'; id: FurnitureId };

function Album({ game, preview = false }: { game: GameState; preview?: boolean }) {
  const entries = sceneIds.filter(id => game.album[id] !== undefined)
    .sort((a, b) => game.album[b]! - game.album[a]!);

  if (preview) return <div className="album-list">
    {entries.slice(0, 3).map(id => <div className="album-entry" key={id}>
      <div className="photo-mini"><Sprite id={scenes[id].art} /></div>
      <div><strong>{scenes[id].title}</strong><span>{scenes[id].text}</span></div>
    </div>)}
  </div>;

  return <div className="album-grid">
    {[...entries, ...sceneIds.filter(id => game.album[id] === undefined)].map(id => {
      const found = game.album[id] !== undefined;
      const scene = scenes[id];
      const hint = 'resident' in scene && !game.residents.includes(scene.resident)
        ? `Procure o bilhete de ${cats[scene.resident].name} no Caderno de gatos.`
        : scene.hint;
      return <article key={id} className={`photo-card ${found ? '' : 'photo-card--locked'}`}>
        <div className="photo-art">{found ? <Sprite id={scene.art} /> : <Icon name="album" />}</div>
        <div className="photo-copy"><h2>{found ? scene.title : 'Cena a descobrir'}</h2>
          <p>{found ? scene.text : hint}</p></div>
      </article>;
    })}
  </div>;
}

function ProgressBar({ progress, label }: { progress: ReturnType<typeof catProgress>; label: string }) {
  const { start, next, points } = progress;
  return <progress className="progress-bar" aria-label={label} value={next ? points - start : 1} max={next ? next - start : 1} />;
}

function HouseLevel({ game }: { game: GameState }) {
  const progress = houseProgress(game);
  const remaining = progress.next ? progress.next - progress.points : 0;
  const unlocks = furnitureIds.filter(id => furniture[id].level === progress.level + 1).map(id => furniture[id].name);
  return <section className="house-level" aria-label="Progresso da casa">
    <span className="level-medallion"><Icon name="home" /></span>
    <div>
      <div className="level-heading"><strong>Casa nível {progress.level}</strong>
        <span>{progress.next ? `${progress.points}/${progress.next} cenas` : 'Nível máximo'}</span>
      </div>
      <ProgressBar label="Descobertas até o próximo nível da casa" progress={progress} />
      <p>{remaining ? `${remaining} ${remaining === 1 ? 'cena nova para subir' : 'cenas novas para subir'} de nível`
        : 'Todos os móveis estão desbloqueados.'}</p>
      {unlocks.length > 0 && <p className="level-unlocks">A seguir · {unlocks.join(' e ')}</p>}
    </div>
  </section>;
}

function FurnitureCard({ id, game, selected, onClick }: {
  id: FurnitureId; game: GameState; selected?: boolean; onClick: () => void;
}) {
  const item = furniture[id];
  const owned = game.owned.includes(id);
  const placed = !!findItem(game.layout, id);
  const locked = !owned && houseProgress(game).level < item.level;
  return <button className={`furniture-card ${selected ? 'furniture-card--selected' : ''}`}
    data-tone={item.color} onClick={onClick} aria-label={`Ver ${item.name}`}>
    <span className="furniture-art"><Sprite id={id} /></span>
    <strong>{item.name}</strong>
    <span className="furniture-detail">{item.detail}</span>
    <span className={`item-state ${owned || locked ? '' : 'item-price'}`}>
        {owned ? (placed ? <><Icon name="check" /> Na casa</> : 'No inventário')
        : locked ? <><Icon name="lock" /> Nível {item.level}</>
          : <><span className="coin"><Icon name="paw" /></span>{item.cost} moedas</>}
    </span>
  </button>;
}

function VisitorCard({ id, game, onClick }: { id: VisitorId; game: GameState; onClick: () => void }) {
  const cat = cats[id];
  const waiting = game.visitors.includes(id);
  const adopted = game.residents.includes(id);
  return <button className="visitor-card" onClick={onClick} aria-label={`Conhecer ${cat.name}`}>
    <span className="portrait" data-tone={cat.color}><Sprite id={id} /></span>
    <span><strong>{cat.name}</strong><span className={waiting || adopted ? undefined : 'visitor-verse'}>
      {waiting ? 'Na porta, esperando por você' : adopted ? 'Já mora na sua casa' : visitors[id].verse[0]}
    </span></span>
    <Icon name="arrow" />
  </button>;
}

function Inspector({ inspection, game, now, feedback, reactionKey, onClose, onSelect, onCare, onAdopt }: {
  inspection: Inspection; game: GameState; now: number; feedback: string; reactionKey?: number; onClose: () => void;
  onSelect: (id: FurnitureId) => void; onCare: (action: CareAction) => void; onAdopt: (id: VisitorId) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const cat = inspection.kind === 'cat' ? cats[inspection.id] : null;
  const item = inspection.kind === 'item' ? furniture[inspection.id] : null;
  const playableCat = inspection.kind === 'cat' && game.residents.includes(inspection.id);
  const activity = inspection.kind === 'cat' ? activityFor(inspection.id, game.layout, Math.max(1, game.cycle)) : null;
  const playArea: AreaId = activity?.slot ? slotById.get(activity.slot)?.area ?? 'living' : 'living';
  return <dialog ref={ref} className="inspector" aria-labelledby="inspection-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <button className="dialog-close" type="button" onClick={onClose} aria-label="Fechar ficha" autoFocus><Icon name="close" /></button>
    <div className={`inspector-hero${playableCat ? ' inspector-hero--playable' : ''}`} data-tone={cat?.color ?? item?.color}>
      {playableCat ? <Suspense fallback={<div className="cat-play-loading">Ajeitando o cantinho para a brincadeira…</div>}>
        <CatPlayScene id={inspection.id as CatId} area={playArea} canPlay={careWait(game, inspection.id as CatId, now) === 0}
          onCatch={() => onCare({ type: 'care', cat: inspection.id as CatId, activity: 'play' })} />
      </Suspense>
        : <Sprite id={inspection.id} />}
      {feedback && <span className="profile-reaction" key={reactionKey} aria-hidden="true">
        <Icon name={feedback.startsWith('♥') ? 'heart' : 'spark'} />
      </span>}
    </div>
    {inspection.kind === 'cat' ? (
      <CatDetails id={inspection.id} game={game} now={now} feedback={feedback} onCare={onCare} onAdopt={onAdopt} />
    ) : (
      <ItemDetails id={inspection.id} game={game} now={now} feedback={feedback} onSelect={onSelect} onCare={onCare} />
    )}
  </dialog>;
}

function HomeContextPanel({ inspection, game, view, now, feedback, visitors: waitingCats, onClose, onSelect, onInspectItem, onInspectCat, onCare, onAdopt }: {
  inspection: Inspection | null; game: GameState; view: HouseView; now: number; feedback: string; visitors: VisitorId[];
  onClose: () => void; onSelect: (id: FurnitureId) => void; onInspectItem: (id: FurnitureId) => void;
  onInspectCat: (id: CatId) => void;
  onCare: (action: CareAction) => void;
  onAdopt: (id: VisitorId) => void;
}) {
  if (!inspection) {
    const areaName = view === 'all' ? 'Casa toda' : areas[view].name;
    const roomSlots = slots.filter(slot => view === 'all' || slot.area === view);
    const objects = roomSlots.filter(slot => game.layout[slot.id]).length;
    return <aside className="home-context-column" aria-label="Informações do ambiente">
      <section className="home-context-empty">
        <span className="context-eyebrow">VISÃO GERAL</span>
        <h2>{areaName}</h2>
        <p>Escolha um gato ou objeto no mapa para ver detalhes e interagir.</p>
        <div className="context-stats">
          <span><strong>{objects}</strong> objetos</span>
          <span><strong>{game.residents.length}</strong> gatos em casa</span>
        </div>
        <HouseLevel game={game} />
        {waitingCats.length > 0 && <div className="context-visitors">
          <strong>Uma visita à porta</strong>
          {waitingCats.slice(0, 1).map(id => <VisitorCard key={id} id={id} game={game} onClick={() => onInspectCat(id)} />)}
        </div>}
        <button className="button button--quiet" type="button" onClick={() => onInspectItem('scratcher')}>
          <Icon name="box" /> Ver objetos do lar
        </button>
      </section>
    </aside>;
  }

  const catId = inspection.kind === 'cat' ? inspection.id : null;
  const resident = !!catId && game.residents.includes(catId);
  const catActivity = catId ? activityFor(catId, game.layout, Math.max(1, game.cycle)) : null;
  const playArea: AreaId = catActivity?.slot ? slotById.get(catActivity.slot)?.area ?? 'living' : 'living';
  return <aside className="home-context-column" aria-label="Painel de interação">
    <section className="panel home-context-panel">
      <div className="home-context-topline"><span className="context-eyebrow">INTERAÇÃO</span>
        <button className="context-close" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button>
      </div>
      {resident && catId ? <CatPlayScene id={catId} area={playArea} canPlay={careWait(game, catId, now) === 0}
        onCatch={() => onCare({ type: 'care', cat: catId, activity: 'play' })} />
        : <div className="home-context-art" data-tone={inspection.kind === 'cat' ? cats[inspection.id].color : furniture[inspection.id].color}>
          <Sprite id={inspection.id} />
        </div>}
      <div className="home-context-scroll">
        {inspection.kind === 'cat'
          ? <CatDetails id={inspection.id} game={game} now={now} feedback={feedback} onCare={onCare} onAdopt={onAdopt} />
          : <ItemDetails id={inspection.id} game={game} now={now} feedback={feedback} onSelect={onSelect} onCare={onCare} />}
      </div>
    </section>
  </aside>;
}

function VisitorNote({ id, game, onAdopt }: { id: VisitorId; game: GameState; onAdopt: (id: VisitorId) => void }) {
  if (game.visitors.includes(id)) {
    const hasRoom = game.residents.length < residentLimit(game);
    return <div className="training-progress visitor-arrival">
      <strong>Visitante na porta</strong>
      <p>{hasRoom ? 'Há espaço para mais um morador.' : 'Suba o nível da casa para liberar espaço.'}</p>
      <button className="button button--primary" disabled={!hasRoom} onClick={() => onAdopt(id)}><Icon name="paw" /> Adotar {cats[id].name}</button>
    </div>;
  }

  return <figure className="visitor-note">
    <figcaption><Icon name="spark" /> Bilhete na soleira</figcaption>
    <blockquote>{visitors[id].verse.map(line => <span key={line}>{line}</span>)}</blockquote>
    {visitorReady(id, game.layout) && <p role="status">Há pegadas frescas junto à porta.</p>}
  </figure>;
}

function CatDetails({ id, game, now, feedback, onCare, onAdopt }: {
  id: CatId; game: GameState; now: number; feedback: string;
  onCare: (action: CareAction) => void; onAdopt: (id: VisitorId) => void;
}) {
  const cat = cats[id];
  const resident = game.residents.includes(id);
  const progress = catProgress(game.attributes[id] ?? 1);
  const bond = affectionProgress(game, id);
  const favorites = knownFavorites(game, id);
  const available = furnitureIds.filter(item => findItem(game.layout, item));
  const wait = Math.ceil(careWait(game, id, now) / 1_000);
  const visitor = visitorIds.find(candidate => candidate === id);
  const bonus = Math.floor((progress.level - 1) / 2);
  const memory = scenes[memoryFor(id)];
  const memoryRecorded = game.album[memoryFor(id)] !== undefined;
  const nextUnlock = [
    'Um objeto favorito é revelado.',
    'O segundo favorito e uma dica de treino são revelados.',
    'Uma cena especial entra no álbum quando você a registrar.',
  ][bond.level - 1];
  return <div className="inspector-body">
    <div className="inspector-title">
      <div><p>{cat.breed}</p><h2 id="inspection-title">{cat.name}</h2></div>
      <span className="trait-pill">{cat.trait}</span>
    </div>
    {resident ? <>
      <section className="affection-panel" aria-label={`Afeto de ${cat.name}`}>
        <div className="affection-heading">
          <strong><Icon name="heart" /> Afeto nível {bond.level}</strong>
          <span>{bond.label}</span>
        </div>
        <ProgressBar progress={bond} label={`Afeto de ${cat.name}`} />
        <p className="affection-next">{bond.next ? `${bond.points}/${bond.next} pontos · ${nextUnlock}` : 'Vínculo no nível máximo.'}</p>
        <p className="affection-hint">{bond.level < 3 ? bondHints[id][bond.level - 1] : cat.advice}</p>
        {favorites.length > 0 && <div className="favorite-list" aria-label="Favoritos revelados">
          {favorites.map(item => <span key={item}><Sprite id={item} />{furniture[item].name}</span>)}
        </div>}
        {!bond.next && <button className="button button--quiet memory-button" disabled={memoryRecorded}
          onClick={() => onCare({ type: 'care', cat: id, activity: 'memory' })}>
          <Icon name={memoryRecorded ? 'check' : 'album'} /> {memoryRecorded ? 'Cena no álbum' : `Registrar ${memory.title.toLowerCase()}`}
        </button>}
      </section>
      <div className="training-progress">
        <div><strong>{cat.attribute} · Nível {progress.level}</strong>
          <span>{progress.next ? `${progress.points}/${progress.next} XP` : 'Nível máximo'}</span></div>
        <ProgressBar progress={progress} label={`Progresso em ${cat.attribute}`} />
        <p>{bonus ? `+${bonus} ${bonus === 1 ? 'moeda' : 'moedas'} por atividade com um objeto favorito.`
          : 'A partir do nível 3, os objetos favoritos rendem moedas extras.'}</p>
      </div>
      <div className="inspector-actions">
        <button className="button button--quiet" disabled={wait > 0} onClick={() => onCare({ type: 'care', cat: id, activity: 'pet' })}>
          <Icon name="heart" /> Fazer carinho <small>{bond.next ? '+3 afeto' : '+1 XP'}</small>
        </button>
      </div>
      {available.length > 0 && <details className="bond-objects">
        <summary>Apresentar um objeto da casa</summary>
        <div className="bond-object-list">{available.map(object => {
          const favorite = favorites.includes(object);
          return <button key={object} type="button" disabled={wait > 0}
            onClick={() => favorite
              ? onCare({ type: 'care', cat: id, activity: 'practice', item: object })
              : onCare({ type: 'care', cat: id, activity: 'explore', item: object })}>
            <Sprite id={object} /><span>{furniture[object].name}</span>
            <small>{favorite ? 'Treinar favorito' : 'Explorar juntos'}</small>
          </button>;
        })}</div>
      </details>}
      {feedback && <p role="status" className="inspector-status">{feedback}</p>}
      {wait > 0 && <p className="cooldown">Disponível novamente em {wait} s.</p>}
    </> : visitor && <VisitorNote id={visitor} game={game} onAdopt={onAdopt} />}
  </div>;
}

function ItemDetails({ id, game, now, feedback, onSelect, onCare }: {
  id: FurnitureId; game: GameState; now: number; feedback: string; onSelect: (id: FurnitureId) => void;
  onCare: (action: CareAction) => void;
}) {
  const [selection, setSelection] = useState('');
  const item = furniture[id];
  const owned = game.owned.includes(id);
  const placed = slots.find(slot => slot.id === findItem(game.layout, id));
  const locked = !owned && houseProgress(game).level < item.level;
  const short = !owned && game.coins < item.cost;
  const interested = game.residents.filter(cat => knownFavorites(game, cat).includes(id));
  const users = placed ? game.residents.filter(cat => activityFor(cat, game.layout, Math.max(1, game.cycle)).slot === placed.id) : [];
  const trainee = game.residents.find(cat => cat === selection);
  const wait = trainee ? Math.ceil(careWait(game, trainee, now) / 1_000) : 0;
  const training = trainee ? interested.includes(trainee) : false;
  return <div className="inspector-body">
    <div className="inspector-title">
      <div><p>{placed ? `${areas[placed.area].name} · ${placed.name}` : (owned ? 'No inventário' : 'Catálogo de objetos')}</p><h2 id="inspection-title">{item.name}</h2></div>
    </div>
    <p className="inspector-advice">{item.detail}</p>
    {(users.length > 0 || interested.length > 0) && <div className="training-progress">
      <strong>{users.length ? 'Usando agora' : 'Interesse dos gatos'}</strong>
      <p>{(users.length ? users : interested).map(id => cats[id].name).join(', ')}</p>
    </div>}
    <div className="inspector-actions">
      <button className="button button--primary" disabled={locked || short} onClick={() => onSelect(id)}>
        <Icon name={locked ? 'lock' : owned ? 'move' : 'plus'} />
        {owned ? (placed ? 'Mover objeto' : 'Posicionar na casa')
          : locked ? `Desbloqueia no nível ${item.level}` : `Comprar por ${item.cost} moedas`}
      </button>
    </div>
    {placed && <div className="bond-experiment">
      <label>Gato para experimentar
        <select value={trainee ?? ''} onChange={event => setSelection(event.currentTarget.value)}>
          <option value="">Escolha um gato</option>
          {game.residents.map(cat => <option key={cat} value={cat}>{cats[cat].name}</option>)}
        </select>
      </label>
      <button className="button button--quiet" disabled={!trainee || wait > 0}
        onClick={() => {
          if (!trainee) return;
          if (training) onCare({ type: 'care', cat: trainee, activity: 'practice', item: id });
          else onCare({ type: 'care', cat: trainee, activity: 'explore', item: id });
        }}>
        <Icon name="spark" /> {training ? 'Treinar' : 'Apresentar'}
      </button>
    </div>}
    {feedback && <p className="inspector-status" role="status">{feedback}</p>}
    {wait > 0 && <p className="cooldown">Disponível novamente em {wait} s.</p>}
    {short && !locked && <p className="inspector-status">Faltam {item.cost - game.coins} moedas.</p>}
  </div>;
}

function RecapDialog({ recap, onClose }: { recap: Recap; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const minutes = Math.floor(recap.elapsedMs / 60_000);
  const time = minutes < 1 ? 'menos de 1 minuto' : minutes < 60 ? `${minutes} min`
    : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`;
  return <dialog ref={ref} className="recap" aria-labelledby="recap-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="recap-icon"><Icon name="moon" /></div>
    <h2 id="recap-title">Enquanto você estava fora</h2>
    <p>Seus gatos aproveitaram {time} na casa.</p>
    <div className="recap-values">
      <strong>+{number.format(recap.coins)} moedas</strong>
      {catIds.filter(id => (recap.gains[id] ?? 0) > 0).map(id => <span key={id}>{cats[id].name} · +{number.format(recap.gains[id] ?? 0)} em {cats[id].attribute.toLowerCase()}</span>)}
      {recap.visitors?.map(id => <span key={id}>{cats[id].name} apareceu na porta.</span>)}
    </div>
    {recap.scenes.length > 0 && <ul>{recap.scenes.map(id => <li key={id}>{scenes[id].title}</li>)}</ul>}
    <button className="button button--primary" onClick={onClose} autoFocus>Ver a casa <Icon name="arrow" /></button>
  </dialog>;
}

function App() {
  const { game, now, dispatch, saveFailed } = useGame();
  const audio = useAudio();
  const [tab, setTab] = useState<'house' | 'catalog' | 'cats' | 'album'>('house');
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<HouseView>('all');
  const [selected, setSelected] = useState<FurnitureId | null>(null);
  const [status, setStatus] = useState('');
  const [filter, setFilter] = useState<'all' | 'owned' | 'shop'>('all');
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; at: number } | null>(null);
  const discovered = Object.keys(game.album).length;
  const selectedSlot = selected ? findItem(game.layout, selected) : undefined;
  const featuredItems = furnitureIds.filter((id, index) => index < 4 || game.owned.includes(id));
  const hintVisitor = visitorIds.find(id => !game.residents.includes(id));
  const invitees = game.visitors.length ? game.visitors : hintVisitor ? [hintVisitor] : [];
  const residentKey = game.residents.join(',');
  const catalogItems = furnitureIds.filter(id => filter === 'all' || game.owned.includes(id) === (filter === 'owned'));

  useEffect(() => {
    if (tab === 'house' && selected) document.getElementById('room')?.scrollIntoView({ block: 'nearest' });
  }, [tab, selected]);

  useEffect(() => {
    if (!audio.settings.effects || game.residents.length === 0) return;
    let timer = 0;
    const scheduleMeow = () => {
      timer = window.setTimeout(() => {
        if (document.visibilityState === 'visible' && Math.random() < .72) {
          const cat = game.residents[Math.floor(Math.random() * game.residents.length)];
          audio.playCat(cat, Math.random() < .72 ? 'meow' : 'chirp');
        }
        scheduleMeow();
      }, 28_000 + Math.random() * 34_000);
    };
    scheduleMeow();
    return () => window.clearTimeout(timer);
  }, [audio.settings.effects, residentKey]);

  function inspect(inspection: Inspection) {
    setFeedback(null);
    setInspection(inspection);
  }

  function changeTab(next: typeof tab) {
    setInspection(null);
    setTab(next);
    window.scrollTo(0, 0);
  }

  async function select(item: FurnitureId) {
    const buying = !game.owned.includes(item);
    if (buying && !await dispatch({ type: 'buy', item })) return;
    if (buying) audio.play('reward');
    setInspection(null);
    setTab('house');
    const current = findItem(game.layout, item);
    if (current) setView(slotById.get(current)?.area ?? 'all');
    setSelected(item);
    setEditing(true);
    setStatus('');
  }

  async function place(slot: SlotId) {
    if (!selected) {
      const picked = game.layout[slot];
      if (picked) await select(picked);
      return;
    }
    await moveFurniture(selected, slot);
  }

  async function moveFurniture(item: FurnitureId, slot: SlotId) {
    if (await dispatch({ type: 'place', item, slot })) {
      const position = slotById.get(slot)!;
      setView(position.area);
      setStatus(`${furniture[item].name} · ${areas[position.area].name} · ${position.name}`);
      setSelected(null);
      audio.play('move');
    }
  }

  function pick(choice: MapPick) {
    if (choice.kind === 'area') { setView(choice.id); setInspection(null); }
    else if (choice.kind === 'slot') void place(choice.id);
    else if (choice.kind === 'move') void moveFurniture(choice.item, choice.slot);
    else if (choice.kind === 'move-start') {
      setView('all');
      setEditing(true);
      setSelected(choice.item);
      setStatus(`Segure e arraste ${furniture[choice.item].name.toLowerCase()} para outro lugar.`);
    }
    else inspect(choice);
  }

  async function storeSelected() {
    if (selected && await dispatch({ type: 'store', item: selected })) {
      setStatus(`${furniture[selected].name} · no inventário`);
      setSelected(null);
    }
  }

  async function care(action: CareAction) {
    const result = await dispatch(action);
    if (!result) return;
    const { cat, activity } = action;
    audio.playCat(cat, activity === 'pet' || activity === 'memory' ? 'purr'
      : activity === 'explore' ? 'meow' : 'chirp');
    if (activity !== 'pet' && activity !== 'play') audio.play('reward');
    const { before, after } = result;
    const profile = cats[cat];
    if (activity === 'memory') {
      const { title } = scenes[memoryFor(cat)];
      setFeedback({ at: Date.now(), text: `♥ ${title} entrou no álbum. +${scenes[memoryFor(cat)].reward} moedas.` });
      return;
    }
    const oldBond = affectionProgress(before, cat);
    const bond = affectionProgress(after, cat);
    const affection = bond.points - oldBond.points;
    const xp = (after.attributes[cat] ?? 0) - (before.attributes[cat] ?? 0);
    const firstPet = activity === 'pet' && before.album.bond === undefined;
    const coins = CARE_REWARD[activity] + (firstPet ? scenes.bond.reward : 0);
    const gains = [affection ? `+${affection} afeto` : '', xp ? `+${xp} XP` : '', `+${coins} moedas`].filter(Boolean);
    const unlocked = bond.level !== oldBond.level ? ` Nível ${bond.level} de afeto alcançado.` : '';
    let reaction = `♥ ${profile.name} recebeu carinho.`;
    if (activity === 'practice') reaction = `✦ ${profile.name} praticou ${profile.attribute.toLowerCase()}.`;
    if (activity === 'play') reaction = `♥ ${profile.name} brincou com você.`;
    if (activity === 'explore') reaction = xp
      ? `✦ ${profile.name} gostou de experimentar esse objeto.`
      : `♥ ${profile.name} cheirou o objeto e preferiu sua companhia.`;
    const points = gains.length ? ` ${gains.join(' · ')}.` : '';
    setFeedback({ at: Date.now(), text: `${reaction}${points}${unlocked}` });
  }

  async function adopt(cat: VisitorId) {
    if (await dispatch({ type: 'adopt', cat })) {
      audio.playCat(cat, 'meow');
      audio.play('adopt');
      setFeedback({ at: Date.now(), text: `♥ ${cats[cat].name} agora mora na sua casa.` });
    }
  }

  return <>
    <header className="header">
      <div className="header-inner">
        <button className="brand" onClick={() => changeTab('house')}><span className="brand-icon"><Icon name="paw" /></span>Casa de Bigodes</button>
        {tab === 'house' ? <div className="header-home-note"><span>SEU REFÚGIO</span><strong>{game.residents.length} gatos em casa</strong></div> : <nav aria-label="Navegação">
          <button onClick={() => changeTab('house')}><Icon name="home" /> Casa</button>
          <button aria-current={tab === 'catalog' ? 'page' : undefined} onClick={() => changeTab('catalog')}><Icon name="box" /> Objetos</button>
          <button aria-current={tab === 'cats' ? 'page' : undefined} onClick={() => changeTab('cats')}><Icon name="paw" /> Gatos</button>
          <button aria-current={tab === 'album' ? 'page' : undefined} onClick={() => changeTab('album')}><Icon name="album" /> Álbum</button>
        </nav>}
        <div className="header-tools">
          <SoundControl audio={audio} />
          <div className="wallet" aria-label={`${game.coins} moedas`}><span className="coin"><Icon name="paw" /></span><strong>{number.format(game.coins)}</strong><span className="wallet-label">moedas</span></div>
        </div>
      </div>
    </header>

    <main className={tab === 'house' ? 'main--home' : undefined}>
      {saveFailed && <p role="alert" className="save-warning">O navegador bloqueou o salvamento. O progresso desta sessão pode se perder ao fechar a aba.</p>}
      {tab === 'house' ? <>
        <div className="home-layout">
          <nav className="home-tool-rail" aria-label="Atalhos">
            <span className="home-tool-level" title={`Casa nível ${houseProgress(game).level}`}>{houseProgress(game).level}</span>
            <span className="home-tool-divider" />
            <button type="button" title="Ver a casa toda" aria-label="Ver a casa toda" onClick={() => { setView('all'); setInspection(null); }}><Icon name="home" /></button>
            <button type="button" className={editing ? 'is-active' : ''} title={editing ? 'Concluir decoração' : 'Decorar casa'}
              aria-label={editing ? 'Concluir decoração' : 'Decorar casa'} onClick={() => { setEditing(!editing); setSelected(null); setStatus(''); }}>
              <Icon name="move" />
            </button>
            <button type="button" title="Objetos" aria-label="Abrir catálogo de objetos" onClick={() => changeTab('catalog')}><Icon name="box" /></button>
            <button type="button" title="Gatos" aria-label="Abrir caderno de gatos" onClick={() => changeTab('cats')}><Icon name="paw" /></button>
            <button type="button" title="Álbum" aria-label="Abrir álbum de cenas" onClick={() => changeTab('album')}><Icon name="album" /></button>
          </nav>
          <section className="home-map-column" aria-label="Casa dos gatos">
            <section className="panel world-panel" id="room" aria-label="Mapa da casa">
              <HouseMap game={game} view={view} editing={editing} selected={selected} onView={next => { setView(next); setInspection(null); }} onPick={pick}
                onEdit={() => { setEditing(!editing); setSelected(null); setStatus(''); }} />
              <div className="world-footer">
                <span role="status">{status || (selected ? 'Escolha um lugar no mapa ou na lista de destinos.'
                  : editing ? 'Arraste um móvel para outro cômodo ou toque nele para escolher um destino.'
                  : 'Clique nos gatos e objetos para interagir. Segure um móvel para reposicioná-lo.')}</span>
                {selectedSlot && <button className="text-button" onClick={storeSelected}>Guardar objeto</button>}
                {selected && !selectedSlot && <button className="text-button" onClick={() => setSelected(null)}><Icon name="close" /> Cancelar</button>}
                {!editing && <span className="world-count">{Object.keys(game.layout).length}/{slots.length} lugares</span>}
              </div>
            </section>
            <section className="panel home-inventory-dock" aria-label="Objetos do lar">
              <div className="panel-heading"><h2>Objetos do lar</h2>
                <button className="text-button" onClick={() => changeTab('catalog')}>Ver catálogo <Icon name="arrow" /></button>
              </div>
              <div className="inventory">
                {featuredItems.map(id => <FurnitureCard id={id} game={game} key={id} selected={selected === id}
                  onClick={() => editing && game.owned.includes(id) ? void select(id) : inspect({ kind: 'item', id })} />)}
              </div>
            </section>
          </section>
          <HomeContextPanel inspection={inspection} game={game} view={view} now={now} feedback={feedback?.text ?? ''} visitors={invitees}
            onClose={() => setInspection(null)} onSelect={select} onInspectItem={id => inspect({ kind: 'item', id })}
            onInspectCat={id => inspect({ kind: 'cat', id })} onCare={care} onAdopt={adopt} />
        </div>
      </> : tab === 'catalog' ? <>
        <div className="page-heading page-heading--house">
          <div><h1>Catálogo de objetos</h1><p>Escolha objetos para decorar os cômodos e o quintal.</p></div>
          <HouseLevel game={game} />
        </div>
        <div className="filters" aria-label="Filtrar objetos">
          <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Todos</button>
          <button aria-pressed={filter === 'owned'} onClick={() => setFilter('owned')}>Meus objetos</button>
          <button aria-pressed={filter === 'shop'} onClick={() => setFilter('shop')}>Loja</button>
        </div>
        <div className="catalog-grid">
          {catalogItems.map(id => <FurnitureCard key={id} id={id} game={game} onClick={() => inspect({ kind: 'item', id })} />)}
          {catalogItems.length === 0 && <p className="empty-catalog">Você já tem todos os objetos do catálogo.</p>}
        </div>
      </> : tab === 'cats' ? <>
        <div className="page-heading"><h1>Caderno de gatos</h1><p>Conheça os moradores e leia os bilhetes que os visitantes deixaram.</p></div>
        <div className="cat-collection">
          {catIds.map(id => {
            const profile = cats[id];
            const resident = game.residents.includes(id);
            const bond = affectionProgress(game, id);
            const visitor = visitorIds.find(candidate => candidate === id);
            const pending = visitor && game.visitors.includes(visitor);
            return <button className="collection-card" data-tone={profile.color} key={id} onClick={() => inspect({ kind: 'cat', id })}>
              <span className="collection-art"><Sprite id={id} />
                <span className="collection-state">{resident ? `Afeto nível ${bond.level}` : pending ? 'Na porta' : 'Pode visitar'}</span>
              </span>
              <span className="collection-text"><strong>{profile.name}</strong><span>{profile.breed} · {profile.trait}</span>
                <span className={visitor && !resident && !pending ? 'visitor-verse' : undefined}>
                  {visitor && !resident ? (pending ? 'Na porta, esperando por você' : visitors[visitor].verse[0])
                    : (bond.level >= 3 ? profile.advice : bondHints[id][bond.level - 1])}
                </span>
              </span>
            </button>;
          })}
        </div>
      </> : <>
        <div className="page-heading"><h1>Álbum de cenas</h1><p>{discovered} de {sceneIds.length} cenas descobertas na sua casa.</p></div>
        <Album game={game} />
      </>}
      <footer><Icon name="paw" /> {saveFailed ? 'Sessão sem salvamento' : 'Progresso salvo neste navegador'}</footer>
    </main>
    {inspection && tab !== 'house' && <Inspector key={`${inspection.kind}-${inspection.id}`} inspection={inspection} game={game} now={now}
      feedback={feedback?.text ?? ''} reactionKey={feedback?.at}
      onClose={() => setInspection(null)} onSelect={select} onCare={care} onAdopt={adopt} />}
    {game.recap && <RecapDialog recap={game.recap} onClose={() => void dispatch({ type: 'dismiss-recap' })} />}
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
