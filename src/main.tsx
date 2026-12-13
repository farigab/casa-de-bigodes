import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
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
    <button type="button" className="sound-toggle" aria-label="Configurações de som" aria-expanded={open} aria-haspopup="true"
      onClick={() => {
        if (!enabled) { audio.setMusic(true); audio.setEffects(true); }
        else audio.resume();
        setOpen(value => !value);
      }}>
      <span aria-hidden="true">♪</span>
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

function Album({ game }: { game: GameState }) {
  const entries = sceneIds.filter(id => game.album[id] !== undefined)
    .sort((a, b) => game.album[b]! - game.album[a]!);

  const cards = [...entries, ...sceneIds.filter(id => game.album[id] === undefined)].map(id => {
      const found = game.album[id] !== undefined;
      const scene = scenes[id];
      const hint = 'resident' in scene && !game.residents.includes(scene.resident)
        ? `Procure o bilhete de ${cats[scene.resident].name} no Caderno de gatos.`
        : scene.hint;
      return <article key={id} className={`photo-card ${found ? '' : 'photo-card--locked'}`}>
        <div className="photo-art">{found ? <Sprite id={scene.art} /> : <span aria-hidden="true">?</span>}</div>
        <div className="photo-copy"><h2>{found ? scene.title : 'Ainda por vir'}</h2>
          <p>{found ? scene.text : hint}</p></div>
      </article>;
  });
  const visible = Math.max(3, houseProgress(game).next ?? entries.length);
  return <>
    <div className="album-grid">{cards.slice(0, visible)}</div>
    {cards.length > visible && <details className="more-content"><summary>Mais cenas do álbum</summary>
      <div className="album-grid">{cards.slice(visible)}</div>
    </details>}
  </>;
}

function ProgressBar({ progress, label }: { progress: ReturnType<typeof catProgress>; label: string }) {
  const { start, next, points } = progress;
  return <progress className="progress-bar" aria-label={label} value={next ? points - start : 1} max={next ? next - start : 1} />;
}

function FurnitureCard({ id, game, selected, featured, compact, onClick }: {
  id: FurnitureId; game: GameState; selected?: boolean; featured?: boolean; compact?: boolean; onClick: () => void;
}) {
  const item = furniture[id];
  const owned = game.owned.includes(id);
  const placed = !!findItem(game.layout, id);
  const locked = !owned && houseProgress(game).level < item.level;
  const missing = Math.max(0, item.cost - game.coins);
  return <button className={`furniture-card ${selected ? 'furniture-card--selected' : ''} ${featured ? 'furniture-card--featured' : ''}`}
    data-tone={item.color} onClick={onClick}>
    <span className="furniture-art"><Sprite id={id} /></span>
    <strong>{item.name}</strong>
    {featured && !owned && !locked && <progress className="progress-bar" value={Math.min(game.coins, item.cost)} max={item.cost}
      aria-label={`Moedas reunidas para ${item.name}`} />}
    <span className={`item-state ${owned || locked ? '' : 'item-price'}`}>
      {selected ? 'Movendo' : owned ? (placed ? 'Na casa' : 'No inventário') : locked ? `Nível ${item.level}`
        : `${item.cost}${compact && missing ? '' : ' moedas'}${missing ? ` · faltam ${missing}` : ''}`}
    </span>
  </button>;
}

function catRoom(game: GameState, id: CatId, current?: AreaId) {
  const { slot } = activityFor(id, game.layout, Math.max(1, game.cycle));
  const area = current ?? (slot ? slotById.get(slot)?.area : undefined);
  switch (area) {
    case 'kitchen': return 'na cozinha';
    case 'bedroom': return 'no quarto';
    case 'garden': return 'no quintal';
    default: return 'na sala';
  }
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

function HomeContextPanel({ inspection, game, now, feedback, skillGain, onClose, onSelect, onInteract, onAlbum, onCare, onAdopt }: {
  inspection: Inspection; game: GameState; now: number; feedback: string; skillGain?: number;
  onClose: () => void; onSelect: (id: FurnitureId) => void; onInteract: (id: CatId) => void;
  onAlbum: () => void; onCare: (action: CareAction) => void; onAdopt: (id: VisitorId) => void;
}) {
  if (inspection.kind === 'item') return <aside className="home-context home-context--item" aria-labelledby="inspection-title">
    <button className="context-close" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button>
    <div className="context-portrait" data-tone={furniture[inspection.id].color}><Sprite id={inspection.id} /></div>
    <ItemDetails key={inspection.id} id={inspection.id} game={game} now={now} feedback={feedback} onSelect={onSelect} onCare={onCare} />
  </aside>;

  const { id } = inspection;
  const cat = cats[id];
  const visitor = visitorIds.find(candidate => candidate === id);
  const waiting = visitor && game.visitors.includes(visitor);
  if (waiting) {
    const hasRoom = game.residents.length < residentLimit(game);
    return <aside className="home-context home-context--visitor arch" aria-labelledby="inspection-title">
      <div className="context-portrait" data-tone={cat.color}><Sprite id={id} /></div>
      <p>Alguém bateu à porta</p>
      <h2 id="inspection-title">{cat.name}</h2>
      <blockquote>{visitors[visitor].verse.map(line => <span key={line}>{line}</span>)}</blockquote>
      <button className="button button--primary" disabled={!hasRoom} onClick={() => onAdopt(visitor)}>Deixar entrar</button>
      {!hasRoom && <p>Suba o nível da casa para liberar espaço.</p>}
      <button className="panel-return" onClick={onClose}>Agora não</button>
    </aside>;
  }

  const activity = activityFor(id, game.layout, Math.max(1, game.cycle));
  return <aside className={`home-context ${skillGain === undefined ? '' : 'home-context--skills arch'}`} aria-labelledby="inspection-title">
    {skillGain === undefined && <button className="context-close" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button>}
    <div className="context-portrait" data-tone={cat.color}><Sprite id={id} /></div>
    <h2 id="inspection-title">{cat.name}</h2>
    {skillGain === undefined ? <p className="cat-activity">{activity.label}.</p> : <div className="skill-result">
      <span>{cat.attribute}</span><span><strong>{number.format(game.attributes[id] ?? 1)} XP</strong> <b>+{number.format(skillGain)} nesta volta</b></span>
    </div>}
    <button className="button button--primary" onClick={() => onInteract(id)}>Interagir</button>
    {skillGain === undefined ? <button className="button button--outline" onClick={onAlbum}>Ver no álbum</button>
      : <button className="panel-return" onClick={onClose}>Voltar para a casa</button>}
    {feedback && <p role="status">{feedback}</p>}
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

function RecapDialog({ recap, onCat, onClose }: { recap: Recap; onCat: (id: CatId, gain: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const minutes = Math.floor(recap.elapsedMs / 60_000);
  const time = minutes < 1 ? 'Menos de 1 minuto' : minutes < 60 ? `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`
    : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`;
  return <dialog ref={ref} className="recap" aria-labelledby="recap-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <h2 id="recap-title">Enquanto você estava fora</h2>
    <p className="recap-time">{time} de casa tranquila.</p>
    <p className="recap-coins"><strong>+{number.format(recap.coins)}</strong> moedas</p>
    <div className="recap-values">
      {catIds.map(id => {
        const gain = recap.gains[id] ?? 0;
        return gain > 0 && <button className="recap-cat" type="button" key={id} onClick={() => onCat(id, gain)}>
          <span className="recap-portrait" data-tone={cats[id].color}><Sprite id={id} /></span>
          <span className="recap-cat-text"><strong>{cats[id].name}</strong><span>{cats[id].attribute}</span></span>
          <strong>+{number.format(gain)}</strong>
        </button>;
      })}
      {recap.visitors?.map(id => <span key={id}>{cats[id].name} apareceu na porta.</span>)}
    </div>
    {recap.scenes.length > 0 && <ul>{recap.scenes.map(id => <li key={id}>{scenes[id].title}</li>)}</ul>}
    <button className="button button--primary" onClick={onClose}>Ver a casa</button>
  </dialog>;
}

function LevelUpDialog({ level, onCatalog, onClose }: { level: number; onCatalog: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const unlocked = furnitureIds.filter(id => furniture[id].level === level);
  return <dialog ref={ref} className="level-up" aria-labelledby="level-up-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="level-up-mark" aria-hidden="true">{level}</div>
    <h2 id="level-up-title">A casa cresceu um pouco.</h2>
    <p>{unlocked.length ? `${unlocked.length} coisas novas chegaram ao catálogo.` : 'Novos cantinhos esperam por vocês.'}</p>
    {unlocked.length > 0 && <div className="level-up-items">{unlocked.map(id => <span key={id}>{furniture[id].name}</span>)}</div>}
    <button className="button button--primary" onClick={onCatalog}>Ver novidades</button>
    <button className="level-up-secondary" onClick={onClose}>Voltar para casa</button>
  </dialog>;
}

function WelcomeDialog({ onEnter }: { onEnter: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="welcome-screen" aria-labelledby="welcome-title" onCancel={event => event.preventDefault()}>
    <div className="welcome-copy">
      <span className="welcome-brand">Casa de Bigodes</span>
      <h1 id="welcome-title">Um lugar tranquilo para chamar de lar.</h1>
      <p>Decore a casa, receba visitas e acompanhe os momentos dos seus gatos.</p>
      <button className="button button--primary" onClick={onEnter}>Entrar em casa</button>
      <small>Seu progresso fica salvo neste navegador.</small>
    </div>
  </dialog>;
}

function App() {
  const { game, now, dispatch, saveFailed, firstVisit } = useGame();
  const audio = useAudio();
  const [tab, setTab] = useState<'house' | 'catalog' | 'cats' | 'album'>('house');
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<HouseView>('all');
  const [zoom, setZoom] = useState(1);
  const [rooms, setRooms] = useState<Partial<Record<CatId, AreaId>>>({});
  const updateRoom = useCallback((id: CatId, area: AreaId) => {
    setRooms(current => current[id] === area ? current : { ...current, [id]: area });
  }, []);
  const [selected, setSelected] = useState<FurnitureId | null>(null);
  const [status, setStatus] = useState('');
  const [filter, setFilter] = useState<'all' | 'owned' | 'shop'>('all');
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; at: number } | null>(null);
  const [interacting, setInteracting] = useState<CatId | null>(null);
  const [skillGain, setSkillGain] = useState<number>();
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [welcome, setWelcome] = useState(firstVisit);
  const progress = houseProgress(game);
  const seenLevel = useRef(progress.level);
  const remaining = progress.next ? progress.next - progress.points : 0;
  const selectedSlot = selected ? findItem(game.layout, selected) : undefined;
  const starterItems: FurnitureId[] = ['toy', 'scratcher', 'pillow', 'bed'];
  const dockItems = furnitureIds.filter(id => game.owned.includes(id) || starterItems.includes(id));
  const waiting = game.visitors[0];
  const visitorOpen = inspection?.kind === 'cat' && game.visitors.some(id => id === inspection.id);
  const recap = welcome ? null : game.recap;
  const residentKey = game.residents.join(',');
  const catalogItems = [...starterItems, ...furnitureIds.filter(id => !starterItems.includes(id))]
    .filter(id => filter === 'all' || (filter === 'owned' ? game.owned.includes(id) : !game.owned.includes(id)));
  const newItems = catalogItems.filter(id => progress.level > 1 && furniture[id].level === progress.level);
  const firstItems = catalogItems.filter(id => starterItems.includes(id));
  const primaryCatalog = filter === 'shop' ? [...newItems, ...firstItems] : [...firstItems, ...newItems];
  const otherCatalog = catalogItems.filter(id => !primaryCatalog.includes(id));
  const nextCatalogUnlocks = catalogItems.filter(id => !game.owned.includes(id) && furniture[id].level === progress.level + 1);

  useEffect(() => {
    const level = houseProgress(game).level;
    if (level > seenLevel.current) setLevelUp(level);
    seenLevel.current = level;
  }, [game]);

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
    setSkillGain(undefined);
    setInspection(inspection);
  }

  function changeTab(next: typeof tab) {
    setInspection(null);
    setInteracting(null);
    setSkillGain(undefined);
    if (next !== tab) setZoom(1);
    setTab(next);
    window.scrollTo(0, 0);
  }

  function toggleEditing() {
    setEditing(!editing);
    setInspection(null);
    setSelected(null);
    setView('all');
    setZoom(1);
    setStatus('');
  }

  function navigateMap(next: HouseView) {
    setView(next);
    setInspection(null);
    if (next === 'all') setZoom(1);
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
    if (choice.kind === 'area') navigateMap(choice.id);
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

  const screen = recap ? 'house' : tab;
  const atHome = screen === 'house';
  const decorating = atHome && editing && !recap;
  const panel = atHome && !decorating && !recap && !welcome ? inspection : null;
  const inScene = welcome || !!recap || !!panel;
  const residents = [...game.residents].sort((a, b) => Number(b === 'nina') - Number(a === 'nina'));
  const otherCats = visitorIds.filter(id => !game.residents.includes(id) && !game.visitors.includes(id));
  const moreItems = otherCatalog.filter(id => !nextCatalogUnlocks.includes(id));
  const dialogInspection = interacting ? { kind: 'cat' as const, id: interacting }
    : !welcome && !recap && (!atHome || decorating) ? inspection : null;

  function openResident(id: CatId, gain?: number) {
    changeTab('house');
    setEditing(false);
    setView('all');
    setZoom(1);
    inspect({ kind: 'cat', id });
    setSkillGain(gain);
  }

  return <>
    <div className={`app app--${screen}${decorating ? ' app--editing' : ''}${panel ? ' app--inspection' : ''}${visitorOpen && panel ? ' app--visitor' : ''}${welcome ? ' app--welcome' : ''}${recap ? ' app--recap' : ''}`}>
      <header className="header">
        <div className="header-inner">
          {!atHome && <button className="back-home" onClick={() => changeTab('house')}><span aria-hidden="true">←</span><span>Voltar para casa</span></button>}
          {screen !== 'catalog' && !decorating && <button className="brand" onClick={() => changeTab('house')}>Casa de Bigodes</button>}
          {decorating && <h1>Onde fica melhor?</h1>}
          {(atHome || screen === 'catalog') && <div className="header-tools">
            {atHome && !decorating && !panel && <div className="header-home-note">
              <i aria-hidden="true" style={{ '--level-progress': `${progress.next ? (progress.points - progress.start) / (progress.next - progress.start) * 100 : 100}%` } as CSSProperties} />
              <span><strong>Nível {progress.level}</strong>{remaining ? ` · ${remaining} ${remaining === 1 ? 'cena' : 'cenas'} para o próximo` : ' · Nível máximo'}</span>
            </div>}
            <div className="wallet">
              {atHome && !decorating && !panel && <span className="wallet-level">Nv {progress.level} · </span>}
              <strong>{number.format(game.coins)} moedas</strong>
              {decorating && <span> · {Object.keys(game.layout).length} de {slots.length} lugares</span>}
            </div>
            {decorating && <button className="button button--primary finish-editing" onClick={toggleEditing}>Concluir</button>}
            {atHome && !decorating && !panel && <SoundControl audio={audio} />}
          </div>}
        </div>
      </header>

      <main className={atHome ? 'main--home' : 'main--collection'}>
        {saveFailed && <p role="alert" className="save-warning">O navegador bloqueou o salvamento. O progresso desta sessão pode se perder ao fechar a aba.</p>}
        {atHome ? <>
          <div className="home-layout">
            {!inScene && !decorating && <div className="home-summary">
              <h1>{residents.slice(0, 2).map((id, index) => <span key={id}>
                <button onClick={() => inspect({ kind: 'cat', id })}>{cats[id].name}</button>{index === 0 ? ' está ' : ', '}{catRoom(game, id, rooms[id])}.{index === 0 && ' '}
              </span>)}</h1>
              <p>Toque em um gato ou objeto para chegar mais perto.</p>
            </div>}
            <section className="world-panel" id="room" aria-label="Mapa da casa">
              <HouseMap game={game} view={recap || welcome ? 'all' : view} zoom={recap || welcome ? 1 : zoom}
                editing={decorating} selected={decorating ? selected : null}
                onView={navigateMap} onZoom={setZoom} onPick={pick} onRoom={updateRoom} />
            </section>
            {panel && <HomeContextPanel inspection={panel} game={game} now={now} feedback={feedback?.text ?? ''}
              skillGain={skillGain} onClose={() => setInspection(null)} onSelect={select} onInteract={setInteracting}
              onAlbum={() => changeTab('album')} onCare={care} onAdopt={adopt} />}
          </div>

          {decorating ? <section className="edit-dock" aria-label="Objetos do lar">
            <div className="inventory">
              {dockItems.map(id => <FurnitureCard id={id} game={game} key={id} compact selected={selected === id}
                onClick={() => game.owned.includes(id) ? void select(id) : inspect({ kind: 'item', id })} />)}
              {nextCatalogUnlocks.length > 0 && <button className="dock-unlocks" onClick={() => changeTab('catalog')}>
                <strong>No nível {progress.level + 1}</strong><span>{nextCatalogUnlocks.map(id => furniture[id].name).join(', ')}</span>
              </button>}
            </div>
            {(selected || status) && <div className="edit-status">
              <span role="status">{status || 'Escolha um lugar no mapa ou na lista de destinos.'}</span>
              {selectedSlot && <button className="text-button" onClick={storeSelected}>Guardar objeto</button>}
              {selected && <button className="text-button" onClick={() => { setSelected(null); setStatus(''); }}>Cancelar seleção</button>}
            </div>}
          </section> : !inScene ? <div className="home-bottom">
            {waiting && <button className="door-prompt" onClick={() => inspect({ kind: 'cat', id: waiting })}>
              <span className="door-portrait"><Sprite id={waiting} /></span>
              <span>{cats[waiting].name} está à porta.</span><strong>Atender →</strong>
            </button>}
            <nav className="home-nav" aria-label="Navegação da casa">
              <button type="button" aria-current={view === 'all' && zoom === 1 ? 'page' : undefined} onClick={() => navigateMap('all')}>Casa</button>
              <button type="button" onClick={toggleEditing}>Decorar</button>
              <button type="button" onClick={() => changeTab('catalog')}>Catálogo</button>
              <button type="button" onClick={() => changeTab('cats')}>Gatos</button>
              <button type="button" onClick={() => changeTab('album')}>Álbum</button>
            </nav>
          </div> : panel?.kind === 'cat' && !visitorOpen && skillGain === undefined && <nav className="cat-switcher" aria-label="Escolher morador">
            {residents.map(id => <button key={id} aria-pressed={panel.id === id} onClick={() => inspect({ kind: 'cat', id })}>{cats[id].name}</button>)}
          </nav>}
        </> : screen === 'catalog' ? <>
          <div className="catalog-heading"><h1>Um cantinho a mais</h1></div>
          {primaryCatalog.length > 0 && <div className="catalog-grid">{primaryCatalog.map((id, index) => <FurnitureCard
            key={id} id={id} featured={index === 0} game={game} onClick={() => inspect({ kind: 'item', id })} />)}</div>}
          {nextCatalogUnlocks.length > 0 && <section className="catalog-unlocks">
            <h2>Chegam no nível {progress.level + 1}</h2>
            <div>{nextCatalogUnlocks.map(id => <button key={id} onClick={() => inspect({ kind: 'item', id })}>{furniture[id].name}</button>)}</div>
          </section>}
          {catalogItems.length === 0 && <p>{filter === 'owned' ? 'Você ainda não tem objetos.' : 'Você já tem todos os objetos do catálogo.'}</p>}
          {moreItems.length > 0 && <details className="more-content" open={primaryCatalog.length === 0 || undefined}>
            <summary>Mais objetos do catálogo</summary>
            <div className="catalog-grid">{moreItems.map(id => <FurnitureCard key={id} id={id} game={game} onClick={() => inspect({ kind: 'item', id })} />)}</div>
          </details>}
          <details className="catalog-filters">
            <summary>Filtrar objetos{filter === 'all' ? '' : filter === 'owned' ? ' · Meus objetos' : ' · Loja'}</summary>
            <div className="filters" aria-label="Filtrar objetos">
              <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Todos</button>
              <button aria-pressed={filter === 'owned'} onClick={() => setFilter('owned')}>Meus objetos</button>
              <button aria-pressed={filter === 'shop'} onClick={() => setFilter('shop')}>Loja</button>
            </div>
          </details>
        </> : screen === 'cats' ? <>
          <div className="collection-heading"><h1>Quem mora aqui</h1></div>
          <div className="cat-collection">{[...residents, ...game.visitors].map(id => {
            const resident = game.residents.includes(id);
            return <article className={`collection-card arch${resident ? '' : ' collection-card--visitor'}`} key={id}>
              <div className="collection-art" data-tone={cats[id].color}><Sprite id={id} /></div>
              <h2>{cats[id].name}</h2><p>{resident ? catRoom(game, id, rooms[id]) : 'Esperando à porta'}</p>
              <button className={`button ${resident ? 'button--primary' : 'button--outline'}`} onClick={() => openResident(id)}
                aria-label={`${resident ? 'Visitar' : 'Atender'} ${cats[id].name}`}>{resident ? 'Visitar' : 'Atender'}</button>
            </article>;
          })}</div>
          {otherCats.length > 0 && <details className="more-content cat-notes"><summary>Bilhetes dos visitantes</summary>
            <div>{otherCats.map(id => <button key={id} className="visitor-card" onClick={() => inspect({ kind: 'cat', id })}>
              <span className="portrait" data-tone={cats[id].color}><Sprite id={id} /></span>
              <span><strong>{cats[id].name}</strong><span>{visitors[id].verse[0]}</span></span><Icon name="arrow" />
            </button>)}</div>
          </details>}
        </> : <>
          <div className="collection-heading album-heading"><h1>Pequenos momentos</h1>
            <p>{progress.next ? `${progress.points - progress.start} de ${progress.next - progress.start} cenas guardadas neste nível`
              : `${progress.points} de ${sceneIds.length} cenas guardadas`}</p>
          </div>
          <Album game={game} />
        </>}
      </main>
    </div>
    {dialogInspection && <Inspector key={`${dialogInspection.kind}-${dialogInspection.id}`} inspection={dialogInspection} game={game} now={now}
      feedback={feedback?.text ?? ''} reactionKey={feedback?.at}
      onClose={() => interacting ? setInteracting(null) : setInspection(null)} onSelect={select} onCare={care} onAdopt={adopt} />}
    {recap && <RecapDialog recap={recap} onClose={() => { changeTab('house'); setEditing(false); navigateMap('all'); void dispatch({ type: 'dismiss-recap' }); }}
      onCat={(id, gain) => { openResident(id, gain); void dispatch({ type: 'dismiss-recap' }); }} />}
    {levelUp !== null && !recap && !welcome && <LevelUpDialog level={levelUp} onClose={() => setLevelUp(null)}
      onCatalog={() => { setLevelUp(null); setFilter('shop'); changeTab('catalog'); }} />}
    {welcome && <WelcomeDialog onEnter={() => { setWelcome(false); try { localStorage.setItem('casa-de-bigodes:welcome-seen', '1'); } catch { /* The session can still continue without storage. */ } }} />}
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
