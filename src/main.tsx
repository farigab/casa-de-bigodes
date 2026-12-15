import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
  cats, catIds, furniture, furnitureIds, sceneIds, scenes, slots, starterCats, visitorIds, visitors,
  type CatId, type FurnitureId, type SlotId, type VisitorId,
} from './catalog.ts';
import {
  activityFor, affectionProgress, BREED_COST, cafeMenu, cafeOrderStep, cafeOrderTip, cafeRoles, cafeSkill, cafeWorkerName, cafeUnlockRequirements, cafeUpgradeReady, CAFE_SUPPLY_COST, CARE_REWARD, careWait, catAppearance, catName, catProgress, findItem, houseProgress, kittenIsAdult, knownFavorites, memoryFor, offlineTaskInfo, offlineTaskKinds, rareVisitorReady, residentLimit, taskCoinsPerHour, taskReward, visitorReady, KITTEN_GROWTH_MS, MAX_AWAY_MS,
  type CafeRole, type CafeWorkerId, type CareAction, type GameAction, type GameState, type OfflineTaskKind, type Recap,
} from './game.ts';
import { useGame } from './useGame.ts';
import { useAudio, type SoundMode } from './useAudio.ts';
import { PropertyShop } from './PropertyShop.tsx';
import { currentProperty, properties } from './properties.ts';
import { HouseMap } from './HouseMap.tsx';
import { CatPlayDialog } from './CatPlayDialog.tsx';
import { areas, slotById, type AreaId, type HouseView } from './house.ts';
import type { MapPick } from './houseWorld.ts';
import { Sprite } from './Art.tsx';
import { CatModelPreview } from './CatModelPreview.tsx';
import { furnitureUse, type HouseRequest } from './furnitureUse.ts';
import { api } from './api.ts';
import { useAuth } from './useAuth.ts';
import './styles.css';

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
  const control = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const { music, effects, musicVolume, catVolume } = audio.settings;
  const mode = effects ? (music ? 'all' : 'cats') : music ? null : 'silent';
  const modes: { id: SoundMode; label: string }[] = [
    { id: 'all', label: 'Tudo' }, { id: 'cats', label: 'Só gatos' }, { id: 'silent', label: 'Silêncio' },
  ];
  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    }
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !control.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
    };
  }, [open]);
  return <div className="sound-control" ref={control}>
    <button type="button" ref={trigger} className="sound-toggle" aria-label="Configurações de som" aria-expanded={open} aria-controls="house-sound"
      aria-haspopup="dialog" onClick={() => setOpen(value => !value)}>
      <span aria-hidden="true">♪</span>
    </button>
    {open && <div className="sound-menu" id="house-sound" role="dialog" aria-labelledby="house-sound-title">
      <h2 id="house-sound-title">Som da casa</h2>
      <div className="sound-modes" role="group" aria-label="Modo de som">
        {modes.map(({ id, label }) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => audio.setMode(id)}>{label}</button>)}
      </div>
      <div className="sound-now-playing" aria-live="polite">
        <div>
          <small>{music ? 'TOCANDO AGORA' : 'FAIXA SELECIONADA'}</small>
          <strong>{audio.currentTrack.title}</strong>
          <span>Faixa {audio.currentTrack.index + 1} de {audio.currentTrack.total}</span>
        </div>
        <button type="button" onClick={audio.skipTrack} aria-label="Pular para a próxima música">Próxima <span aria-hidden="true">›</span></button>
      </div>
      <label className="sound-volume">
        <span><strong>Música</strong><span aria-hidden="true">{Math.round(musicVolume * 100)}%</span></span>
        <input type="range" min="0" max="100" value={Math.round(musicVolume * 100)}
          onChange={event => audio.setMusicVolume(event.currentTarget.valueAsNumber / 100)} />
      </label>
      <label className="sound-volume">
        <span><strong>Gatos</strong><span aria-hidden="true">{Math.round(catVolume * 100)}%</span></span>
        <input type="range" min="0" max="100" value={Math.round(catVolume * 100)}
          onChange={event => audio.setCatVolume(event.currentTarget.valueAsNumber / 100)} />
      </label>
    </div>}
  </div>;
}

function WakeLockControl() {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const lock = useRef<WakeLockSentinel | null>(null);
  const requesting = useRef(false);
  const enabledRef = useRef(false);
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  const requestLock = useCallback(async (shouldEnable = true) => {
    if (!shouldEnable || !supported || document.visibilityState !== 'visible' || lock.current || requesting.current) return;
    requesting.current = true;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      requesting.current = false;
      if (!enabledRef.current) { await sentinel.release(); return; }
      lock.current = sentinel;
      setActive(true);
      sentinel.addEventListener('release', () => {
        if (lock.current === sentinel) lock.current = null;
        setActive(false);
      }, { once: true });
    } catch {
      requesting.current = false;
      setActive(false);
    }
  }, [supported]);

  useEffect(() => {
    enabledRef.current = enabled;
    if (enabled) void requestLock();
    else {
      void lock.current?.release();
      lock.current = null;
      setActive(false);
    }
  }, [enabled, requestLock]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void requestLock();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void lock.current?.release();
      lock.current = null;
    };
  }, [requestLock]);

  const label = !supported ? 'Seu navegador não oferece bloqueio de tela'
    : enabled ? (active ? 'Manter tela ligada (ativo)' : 'Manter tela ligada') : 'Manter tela ligada';
  return <button type="button" className={`wake-lock-toggle${enabled && active ? ' is-active' : ''}`}
    aria-label={label} aria-pressed={enabled} disabled={!supported}
    title={!supported ? label : enabled && !active ? 'Aguardando a página ficar visível para ativar' : label}
    onClick={() => {
      enabledRef.current = !enabled;
      if (!enabled) void requestLock(true);
      setEnabled(value => !value);
    }}>
    <Icon name="lock" />
    <span>Tela ligada</span>
  </button>;
}

const number = new Intl.NumberFormat('pt-BR');
type Inspection = { kind: 'cat'; id: CatId } | { kind: 'item'; id: FurnitureId };

function Album({ game }: { game: GameState }) {
  const albumIds = [...new Set(sceneIds)];
  const entries = albumIds.filter(id => game.album[id] !== undefined)
    .sort((a, b) => game.album[b]! - game.album[a]!);

  const cards = [...entries, ...albumIds.filter(id => game.album[id] === undefined)].map(id => {
      const found = game.album[id] !== undefined;
      const scene = scenes[id];
      const personalize = (text: string) => text.replaceAll('Canela', catName(game, 'canela')).replaceAll('Nina', catName(game, 'nina'));
      const hint = 'resident' in scene && !game.residents.includes(scene.resident)
        ? `Procure o bilhete de ${catName(game, scene.resident)} e adote esse gato. Depois, ${personalize(scene.hint).toLowerCase()}`
        : personalize(scene.hint);
      return <article key={id} className={`photo-card ${found ? '' : 'photo-card--locked'}`}>
        <div className="photo-art">{found ? <Sprite id={id === 'home' ? catAppearance(game, game.residents[0] ?? 'nina') : scene.art} /> : <span aria-hidden="true">?</span>}</div>
        <div className="photo-copy"><h2>{scene.title}</h2>
          <p>{found ? personalize(scene.text) : hint}</p>
          {found && scene.reward > 0 && <span className="photo-reward"><span className="coin"><Icon name="paw" /></span> +{scene.reward} moedas</span>}</div>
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


function FurnitureCard({ id, game, selected, featured, compact, onClick }: {
  id: FurnitureId; game: GameState; selected?: boolean; featured?: boolean; compact?: boolean; onClick: () => void;
}) {
  const item = furniture[id];
  const owned = game.owned.includes(id);
  const placed = !!findItem(game.layout, id);
  const locked = !owned && houseProgress(game).level < item.level;
  return <button className={`furniture-card ${selected ? 'furniture-card--selected' : ''} ${featured ? 'furniture-card--featured' : ''}`}
    data-tone={item.color} onClick={onClick}>
    <span className="furniture-art"><Sprite id={id} /></span>
    <strong>{item.name}</strong>
    {featured && !owned && !locked && <progress className="progress-bar" value={Math.min(game.coins, item.cost)} max={item.cost}
      aria-label={`Moedas reunidas para ${item.name}`} />}
    <span className={`item-state ${owned || locked ? '' : 'item-price'}`}>
      {selected ? 'Movendo' : owned ? (placed ? 'Na casa' : 'No inventário') : locked ? `Nível ${item.level}`
        : `${item.cost}${compact ? '' : ' moedas'}`}
    </span>
  </button>;
}

function DecorationInventory({ items, game, selected, showUnlocks, onItem, onCatalog }: {
  items: FurnitureId[]; game: GameState; selected: FurnitureId | null; showUnlocks: boolean;
  onItem: (id: FurnitureId) => void; onCatalog: () => void;
}) {
  const [pageIndex, setPage] = useState(0);
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  const perPage = compact ? 3 : 5;
  const pages = Math.ceil((items.length + Number(showUnlocks)) / perPage);
  const page = Math.max(0, Math.min(pageIndex, pages - 1));
  const selectedIndex = selected ? items.indexOf(selected) : -1;

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)');
    const resize = () => setCompact(query.matches);
    query.addEventListener('change', resize);
    return () => query.removeEventListener('change', resize);
  }, []);

  useEffect(() => {
    if (selectedIndex >= 0) setPage(Math.floor(selectedIndex / perPage));
  }, [selectedIndex, perPage]);

  return <div className="edit-inventory-row" data-paged={pages > 1}>
    {pages > 1 && <button type="button" className="edit-page" aria-label="Objetos anteriores" aria-controls="edit-inventory"
      aria-disabled={page === 0} onClick={() => { if (page > 0) setPage(page - 1); }}>‹</button>}
    <div className="edit-inventory-pages" id="edit-inventory">
      {Array.from({ length: pages }, (_, index) => (
        <div className="inventory" key={index} inert={index !== page}>
          {items.slice(index * perPage, (index + 1) * perPage).map(id => <FurnitureCard id={id} game={game} key={id}
            selected={selected === id} onClick={() => onItem(id)} />)}
          {showUnlocks && index === pages - 1 && <button type="button" className="dock-unlocks" onClick={onCatalog}>
            <strong>No nível {houseProgress(game).level + 1}</strong><span>Ver catálogo</span>
          </button>}
        </div>
      ))}
    </div>
    {pages > 1 && <button type="button" className="edit-page" aria-label="Próximos objetos" aria-controls="edit-inventory"
      aria-disabled={page + 1 === pages} onClick={() => { if (page + 1 < pages) setPage(page + 1); }}>›</button>}
    {pages > 1 && <span className="edit-page-status" aria-live="polite">Página {page + 1} de {pages}</span>}
  </div>;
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
  const visitor = visitorIds.find(id => id === inspection.id);
  return <dialog ref={ref} className="inspector" aria-labelledby="inspection-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <button className="dialog-close" type="button" onClick={onClose} aria-label="Fechar ficha" autoFocus><Icon name="close" /></button>
    <div className="inspector-hero" data-tone={cat?.color ?? item?.color}>
      {inspection.kind === 'cat' ? <CatModelPreview id={catAppearance(game, inspection.id)} /> : <Sprite id={inspection.id} />}
      {feedback && <span className="profile-reaction" key={reactionKey} aria-hidden="true">
        <Icon name={feedback.startsWith('♥') ? 'heart' : 'spark'} />
      </span>}
    </div>
    {cat ? (
      <div className="inspector-body">
        <div className="inspector-title">
          <div><p>{cats[catAppearance(game, inspection.id as CatId)].breed} · {cats[catAppearance(game, inspection.id as CatId)].coat}</p><h2 id="inspection-title">{catName(game, inspection.id as CatId)}</h2></div><span className="trait-pill">{cat.trait}</span>
        </div>
        <div className="rarity-pill" data-rarity={cat.rarity.toLowerCase()}>{cat.rarity}</div>
        {visitor && <VisitorNote id={visitor} game={game} onAdopt={onAdopt} />}
      </div>
    ) : inspection.kind === 'item' && (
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
      <h2 id="inspection-title">{catName(game, id)}</h2>
      <blockquote>{visitors[visitor].verse.map(line => <span key={line}>{line}</span>)}</blockquote>
      <button className="button button--primary" disabled={!hasRoom} onClick={() => onAdopt(visitor)}>Deixar entrar</button>
      {!hasRoom && <p>Suba o nível da casa para liberar espaço.</p>}
      <button className="panel-return" onClick={onClose}>Agora não</button>
    </aside>;
  }

  const activity = activityFor(id, game.layout, Math.max(1, game.cycle));
  return <aside className={`home-context ${skillGain === undefined ? '' : 'home-context--skills arch'}`} aria-labelledby="inspection-title">
    {skillGain === undefined && <button className="context-close" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button>}
    <div className="context-portrait" data-tone={cats[catAppearance(game, id)].color}><CatModelPreview id={catAppearance(game, id)} /></div>
    <h2 id="inspection-title">{catName(game, id)}</h2>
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
      <button className="button button--primary" disabled={!hasRoom} onClick={() => onAdopt(id)}><Icon name="paw" /> Adotar {catName(game, id)}</button>
    </div>;
  }

  return <figure className="visitor-note">
    <figcaption><Icon name="spark" /> Bilhete na soleira</figcaption>
    <blockquote>{visitors[id].verse.map(line => <span key={line}>{line}</span>)}</blockquote>
    {visitorReady(id, game.layout) && (rareVisitorReady(game, id)
      ? <p role="status">Há pegadas frescas junto à porta.</p>
      : <p>Este visitante raro ainda espera que a casa e os vínculos amadureçam.</p>)}
  </figure>;
}


function ItemDetails({ id, game, now, feedback, onSelect, onCare }: {
  id: FurnitureId; game: GameState; now: number; feedback: string; onSelect: (id: FurnitureId) => void;
  onCare: (action: CareAction) => void;
}) {
  const [selection, setSelection] = useState<CatId | ''>('');
  const item = furniture[id];
  const owned = game.owned.includes(id);
  const placed = slots.find(slot => slot.id === findItem(game.layout, id));
  const locked = !owned && houseProgress(game).level < item.level;
  const short = !owned && game.coins < item.cost;
  const interested = game.residents.filter(cat => knownFavorites(game, cat).includes(id));
  const trainee = game.residents.find(cat => cat === selection) ?? game.residents[0];
  const wait = trainee ? Math.ceil(careWait(game, trainee, now) / 1_000) : 0;
  const training = trainee ? interested.includes(trainee) : false;
  return <div className="inspector-body">
    <div className="inspector-title">
      <div><p>{placed ? `${areas[placed.area].name} · ${placed.name}` : (owned ? 'No inventário' : 'Catálogo de objetos')}</p><h2 id="inspection-title">{item.name}</h2></div>
    </div>
    <p className="inspector-advice">{item.detail.replaceAll('Canela', catName(game, 'canela')).replaceAll('Nina', catName(game, 'nina'))}</p>
    {interested.length > 0 && <div className="training-progress">
      <strong>Interesse dos gatos</strong>
      <p>{interested.map(id => catName(game, id)).join(', ')}</p>
    </div>}
    <div className="inspector-actions">
      <button className="button button--primary" disabled={locked || short} onClick={() => onSelect(id)}>
        <Icon name={locked ? 'lock' : owned ? 'move' : 'plus'} />
        {owned ? (placed ? 'Mover objeto' : 'Posicionar na casa')
          : locked ? `Desbloqueia no nível ${item.level}` : `Comprar por ${item.cost} moedas`}
      </button>
    </div>
    {placed && <div className="bond-experiment">
      <label>Qual gato você quer convidar?
        <select value={trainee ?? ''} onChange={event => setSelection(game.residents.find(cat => cat === event.currentTarget.value) ?? '')}>
          {game.residents.map(cat => <option key={cat} value={cat}>{catName(game, cat)}</option>)}
        </select>
      </label>
      <button className="button button--quiet" disabled={!trainee || wait > 0}
        onClick={() => {
          if (!trainee) return;
          if (training) onCare({ type: 'care', cat: trainee, activity: 'practice', item: id });
          else onCare({ type: 'care', cat: trainee, activity: 'explore', item: id });
        }}>
        <Icon name="spark" /> {furnitureUse(id).action}
      </button>
    </div>}
    {feedback && <p className="inspector-status" role="status">{feedback}</p>}
    {wait > 0 && <p className="cooldown">Disponível novamente em {wait} s.</p>}
    {short && !locked && <p className="inspector-status">Faltam {item.cost - game.coins} moedas.</p>}
  </div>;
}

function RecapDialog({ recap, game, onCat, onClose }: { recap: Recap; game: GameState; onCat: (id: CatId, gain: number) => void; onClose: () => void }) {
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
    <p className="recap-coins"><span className="coin"><Icon name="paw" /></span><strong>+{number.format(recap.coins)}</strong> moedas</p>
    <div className="recap-values">
      {catIds.map(id => {
        const gain = recap.gains[id] ?? 0;
        return gain > 0 && <button className="recap-cat" type="button" key={id} onClick={() => onCat(id, gain)}>
          <span className="recap-portrait" data-tone={cats[catAppearance(game, id)].color}><Sprite id={catAppearance(game, id)} /></span>
          <span className="recap-cat-text"><strong>{catName(game, id)}</strong><span>{cats[id].attribute}</span></span>
          <strong>+{number.format(gain)}</strong>
        </button>;
      })}
      {recap.visitors?.map(id => <span key={id}>{catName(game, id)} apareceu na porta.</span>)}
    </div>
    {recap.scenes.length > 0 && <ul>{[...new Set(recap.scenes)].map(id => <li key={id}>{scenes[id].title}</li>)}</ul>}
    <button className="button button--primary" onClick={onClose}>Ver a casa</button>
  </dialog>;
}

function Nursery({ game, now, onBreed }: { game: GameState; now: number; onBreed: (parents: [CatId, CatId]) => void }) {
  const eligible = game.residents.filter(id => affectionProgress(game, id).level >= 3);
  const [first, setFirst] = useState<CatId | ''>(eligible[0] ?? '');
  const [second, setSecond] = useState<CatId | ''>(eligible.find(id => id !== first) ?? '');
  const remaining = game.litter ? Math.max(0, Math.ceil((game.litter.dueAt - now) / 60_000)) : 0;
  const genes = (kitten: GameState['kittens'][number]) => [
    `Agilidade ${Math.round(kitten.genes.agility * 100)}%`, `Curiosidade ${Math.round(kitten.genes.curiosity * 100)}%`,
    `Brincadeira ${Math.round(kitten.genes.playfulness * 100)}%`, `Sociabilidade ${Math.round(kitten.genes.sociability * 100)}%`,
  ];
  return <section className="nursery" aria-labelledby="nursery-title">
    <div className="nursery-heading"><div><p>Um novo capítulo</p><h2 id="nursery-title">Ninho de filhotes</h2></div>
      <span>{game.kittens.length}/4 filhotes</span></div>
    {game.litter ? <p className="nursery-status" role="status">A ninhada de {catName(game, game.litter.parents[0])} e {catName(game, game.litter.parents[1])} está a caminho. Cerca de {remaining} min.</p>
      : <div className="nursery-controls">
        <label>Primeiro gato<select value={first} onChange={event => setFirst(event.currentTarget.value as CatId)}>
          {game.residents.map(id => <option key={id} value={id} disabled={id === second}>{catName(game, id)} · afeto {affectionProgress(game, id).level}</option>)}
        </select></label>
        <label>Segundo gato<select value={second} onChange={event => setSecond(event.currentTarget.value as CatId)}>
          {game.residents.map(id => <option key={id} value={id} disabled={id === first}>{catName(game, id)} · afeto {affectionProgress(game, id).level}</option>)}
        </select></label>
        <button className="button button--primary" disabled={!first || !second || first === second || affectionProgress(game, first).level < 3
          || affectionProgress(game, second).level < 3 || game.coins < BREED_COST || game.kittens.length >= 4}
          onClick={() => first && second && onBreed([first, second])}>Preparar ninho · {BREED_COST} moedas</button>
        {eligible.length < 2 && <p>Dois gatos precisam chegar ao nível 3 de afeto para formar uma família.</p>}
        {game.kittens.length >= 4 && <p>O ninho está cheio. Cada família pode acolher até quatro filhotes.</p>}
      </div>}
      {game.kittens.length > 0 && <div className="kitten-list">{game.kittens.map(kitten => <article className="kitten-card" key={kitten.id}>
      <span className="kitten-art" data-tone={cats[kitten.portrait].color}><Sprite id={kitten.portrait} /></span>
      <div><h3>{kitten.name}</h3><p>Filho de {catName(game, kitten.parents[0])} e {catName(game, kitten.parents[1])}</p>
        <p className="kitten-stage">{kittenIsAdult(kitten, now) ? 'Cresceu e pode trabalhar no Cat Café.' : `Crescendo · ${Math.ceil((kitten.adultAt - now) / 60_000)} min para a vida adulta`}</p>
        <ul>{genes(kitten).map(gene => <li key={gene}>{gene}</li>)}</ul></div>
    </article>)}</div>}
    {game.kittens.length === 0 && !game.litter && <p className="nursery-note">Os traços dos pais se misturam para formar o perfil de cada filhote.</p>}
    <p className="nursery-note">Após {KITTEN_GROWTH_MS / 60_000} minutos, os filhotes crescem e podem assumir um posto no Cat Café. Seus genes influenciam a afinidade em cada função.</p>
  </section>;
}

const cafeRoleInfo: Record<CafeRole, { title: string; stat: string; note: string }> = {
  service: { title: 'Recepção', stat: 'Sociabilidade', note: 'Recebe clientes e faz a casa parecer acolhedora.' },
  discovery: { title: 'Novidades', stat: 'Curiosidade', note: 'Descobre preferências e atrai visitantes recorrentes.' },
  play: { title: 'Brincadeiras', stat: 'Brincadeira', note: 'Anima o salão e aumenta o movimento.' },
  calm: { title: 'Cantinho tranquilo', stat: 'Calma', note: 'Mantém um espaço confortável para clientes e gatos.' },
};

function CafeService({ game, now, onAction }: { game: GameState; now: number; onAction: (action: GameAction) => void }) {
  const nextGuestIn = Math.max(0, Math.ceil((game.cafe.lastGuestAt + 30_000 - now) / 1000));
  return <>
    <section className="cafe-menu-board">
      <div className="cafe-section-heading"><div><p>O que sai da cozinha</p><h2>Cardápio do dia</h2></div><span>{game.cafe.menu.filter(entry => entry.enabled).length} itens ativos</span></div>
      <div className="cafe-menu-grid">{game.cafe.menu.map(entry => <article className={`cafe-menu-item${entry.enabled ? '' : ' cafe-menu-item--off'}`} key={entry.id}>
        <span className="cafe-menu-icon" aria-hidden="true">{cafeMenu[entry.id].icon}</span>
        <div className="cafe-menu-copy"><strong>{cafeMenu[entry.id].name}</strong><small>{cafeMenu[entry.id].steps.join(' → ')}</small></div>
        <label className="cafe-price">Preço<input aria-label={`Preço: ${cafeMenu[entry.id].name}`} type="number" min={5} max={40} step={1} value={entry.price}
          onChange={event => onAction({ type: 'cafe-menu', item: entry.id, enabled: entry.enabled, price: Number(event.currentTarget.value) })} /></label>
        <label className="cafe-menu-switch"><input type="checkbox" checked={entry.enabled} aria-label={`${entry.enabled ? 'Retirar' : 'Incluir'} ${cafeMenu[entry.id].name} do cardápio`}
          onChange={event => onAction({ type: 'cafe-menu', item: entry.id, enabled: event.currentTarget.checked, price: entry.price })} /><span>{entry.enabled ? 'No cardápio' : 'Pausado'}</span></label>
      </article>)}</div>
    </section>
    <section className="cafe-service-floor" aria-labelledby="cafe-orders-title">
      <div className="cafe-section-heading"><div><p>Atendimento ao vivo</p><h2 id="cafe-orders-title">Salão de clientes</h2></div>
        <span>{game.cafe.orders.length}/3 pedidos na fila</span></div>
      {!game.cafe.open ? <p className="cafe-empty">Abra o salão para receber clientes e preparar os pedidos.</p>
        : game.cafe.orders.length === 0 ? <p className="cafe-empty">Aguardando o próximo cliente · chega em até {nextGuestIn}s.</p>
          : <div className="cafe-order-list">{game.cafe.orders.map(order => {
            const recipe = cafeMenu[order.item];
            const complete = order.step >= recipe.steps.length;
            const timeLeft = Math.max(0, Math.ceil((order.expiresAt - now) / 1000));
            const progress = Math.round(order.step / recipe.steps.length * 100);
            const menuEntry = game.cafe.menu.find(entry => entry.id === order.item);
            return <article className="cafe-order" key={order.id}>
              <div className="cafe-order-top"><span className="cafe-order-avatar" aria-hidden="true">{recipe.icon}</span><div><small>Pedido de {order.customer}</small><h3>{recipe.name}</h3></div>
                <span className={`cafe-order-clock${timeLeft < 20 ? ' cafe-order-clock--urgent' : ''}`}>◷ {timeLeft}s</span></div>
              <div className="cafe-order-progress" aria-label={`${order.step} de ${recipe.steps.length} etapas`}><span style={{ width: `${progress}%` }} /></div>
              <p className="cafe-order-step">{complete ? 'Pedido pronto para entregar!' : `Próxima etapa: ${cafeOrderStep(order)}`}</p>
              <div className="cafe-order-actions">{!complete ? <button className="button button--primary" onClick={() => onAction({ type: 'cafe-prep', order: order.id })}>Preparar próxima etapa</button>
                : <button className="button button--primary" onClick={() => onAction({ type: 'cafe-serve', order: order.id })}>Entregar · +{Math.max(0, (menuEntry?.price ?? 0) + cafeOrderTip(game) - CAFE_SUPPLY_COST[order.item])} moedas líquidas</button>}
                <span>Etapa {Math.min(order.step + 1, recipe.steps.length)} de {recipe.steps.length}</span></div>
            </article>;
          })}</div>}
    </section>
  </>;
}

function CafePage({ game, now, onAction }: { game: GameState; now: number; onAction: (action: GameAction) => void }) {
  const rarityRequirements: Record<string, string> = {
    Comum: 'Pistas e móveis certos.', Incomum: 'Móveis de nível intermediário.',
    Raro: 'Casa nível 2 e um vínculo nível 2.', Épico: 'Casa nível 3, dois vínculos nível 3 e um gato nível 2.',
  };
  const requirements = cafeUnlockRequirements(game);
  const checks = [
    ['Completar o álbum da casa', requirements.album],
    ['Receber os seis gatos', requirements.residents],
    ['Criar laços fortes com quatro gatos', requirements.bonds],
    ['Treinar agilidade, curiosidade, calma e sociabilidade até o nível 2', requirements.skills],
    [`Reunir 500 moedas · ${game.coins}/500`, requirements.coins],
  ] as const;
  return <>
    <div className="cafe-hero"><span className="cafe-mark" aria-hidden="true">☕</span>
      <div><p>Um projeto para o fim da jornada</p><h1>Cat Café</h1>
        <p>Clientes humanos chegam para pedir. Ajuste o cardápio, prepare cada receita e conte com os gatos da equipe.</p></div>
    </div>
    {game.cafe.level === 0 ? <section className="cafe-unlock">
      <p className="cafe-eyebrow">Projeto fechado</p><h2>Conquiste as chaves do café</h2>
      <p>O café só abre quando a casa, os vínculos e as habilidades dos moradores estiverem prontos.</p>
      <ul className="cafe-checklist">{checks.map(([label, done]) => <li key={label} data-done={done}>
        <span aria-hidden="true">{done ? '✓' : '○'}</span>{label}</li>)}</ul>
      <button className="button button--primary" disabled={!Object.values(requirements).every(Boolean)}
        onClick={() => onAction({ type: 'cafe-unlock' })}>Abrir o café · 500 moedas</button>
    </section> : <>
      <section className="cafe-management">
        <div className="cafe-level"><span>Nível {game.cafe.level} de 3</span><strong>{game.cafe.orders.length}/3</strong><small>pedidos aguardando</small></div>
        <div><p>{game.cafe.open ? 'Salão aberto. Receba clientes e conclua os pedidos antes que eles percam a paciência.' : 'Salão fechado. Abra para começar a receber clientes.'}
          {' '}Os traços da equipe ajudam no atendimento e na cozinha.</p>
          <button className={`button ${game.cafe.open ? 'button--outline' : 'button--primary'}`} onClick={() => onAction({ type: 'cafe-toggle' })}>
            {game.cafe.open ? 'Fechar o salão' : 'Abrir o salão'}</button></div>
      </section>
      <CafeService game={game} now={now} onAction={onAction} />
      <div className="cafe-crew">{cafeRoles.map((role, index) => {
        const info = cafeRoleInfo[role];
        const cat = game.cafe.crew[role];
        const open = index < game.cafe.level + 1;
        const assignedElsewhere = Object.entries(game.cafe.crew).filter(([key]) => key !== role).map(([, id]) => id);
        return <section className={`cafe-role${open ? '' : ' cafe-role--locked'}`} key={role}>
          <div><span>{open ? `Posto ${index + 1}` : `Desbloqueia no nível ${index}`}</span><h2>{info.title}</h2><p>{info.note}</p></div>
          <label>Gato responsável · {info.stat}<select value={cat ?? ''} onChange={event => onAction({ type: 'cafe-assign', role, cat: (event.currentTarget.value || null) as CafeWorkerId | null })}>
            <option value="">Sem responsável</option>
            {game.residents.map(id => <option key={id} value={id} disabled={assignedElsewhere.includes(id)}>
              {catName(game, id)} · nível {catProgress(game.attributes[id] ?? 1).level} · afinidade {cafeSkill(game, role, id)}
            </option>)}
            {game.kittens.filter(kitten => kittenIsAdult(kitten, now)).map(kitten => <option key={kitten.id} value={kitten.id} disabled={assignedElsewhere.includes(kitten.id)}>
              {kitten.name} · recém-adulto · afinidade {cafeSkill(game, role, kitten.id)}
            </option>)}
          </select></label>
          {cat && <p className="cafe-score">{cafeWorkerName(game, cat)} · afinidade e treino: {cafeSkill(game, role, cat)} pontos</p>}
          {!open && <p className="cafe-lock-note">Você pode preparar a equipe antes de ampliar o salão.</p>}
        </section>;
      })}</div>
      {game.cafe.level < 3 && <section className="cafe-upgrade">
        <h2>Próxima expansão · nível {game.cafe.level + 1}</h2>
        <p>{game.cafe.level === 1
          ? 'Treine a recepção e o posto de novidades até o nível 2, com afinidade de pelo menos 65 pontos.'
          : 'Treine brincadeiras e cantinho tranquilo até o nível 3, com afinidade de pelo menos 70 pontos.'}</p>
        <button className="button button--primary" disabled={!cafeUpgradeReady(game)} onClick={() => onAction({ type: 'cafe-upgrade' })}>
          Expandir · {game.cafe.level === 1 ? '900' : '1.800'} moedas</button>
      </section>}
    </>}
    <section className="rarity-guide"><h2>Gatos e raridade</h2><p>Visitantes especiais exigem mais do que móveis: eles observam o progresso da casa e os vínculos que você construiu.</p>
      <div>{(['Comum', 'Incomum', 'Raro', 'Épico'] as const).map(rarity => <article key={rarity} data-rarity={rarity.toLowerCase()}>
        <strong>{rarity}</strong><span>{catIds.filter(id => cats[id].rarity === rarity).map(id => catName(game, id)).join(', ')}</span>
        <small>{rarityRequirements[rarity]}</small>
      </article>)}</div></section>
  </>;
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

function WelcomeDialog({ onEnter, onLogin }: { onEnter: (cat: CatId, appearance: CatId, name: string) => void; onLogin: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [profile, setProfile] = useState<CatId>(starterCats[0]);
  const [appearance, setAppearance] = useState<CatId>(starterCats[0]);
  const [name, setName] = useState('');
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="welcome-screen" aria-labelledby="welcome-title" onCancel={event => event.preventDefault()}>
    <div className="welcome-copy">
      <span className="welcome-brand">Casa de Bigodes</span>
      <span className="adoption-kicker">Sua primeira adoção <span>1 de 1</span></span>
      <h1 id="welcome-title">Quem vai ser seu primeiro gato?</h1>
      <p>Escolha a personalidade, a aparência e um nome para começar a história de vocês.</p>
      <strong className="adoption-section-title">Personalidade inicial</strong>
      <div className="adoption-profiles" role="group" aria-label="Escolha o temperamento inicial">
        {starterCats.map(id => <button type="button" key={id} className={`adoption-profile${profile === id ? ' adoption-profile--selected' : ''}`}
          aria-pressed={profile === id} onClick={() => setProfile(id)}>
          <span className="adoption-profile-copy"><strong>{cats[id].trait}</strong><small>{cats[id].attribute}</small></span>
          <span className="adoption-check" aria-hidden="true">✓</span>
        </button>)}
      </div>
      <div className="adoption-appearance-heading"><strong>Raça e pelagem</strong><span>{cats[appearance].breed} · {cats[appearance].coat}</span></div>
      <div className="adoption-choices" role="group" aria-label="Escolha a aparência">
        {catIds.map(id => <button type="button" key={id} className={`adoption-choice${appearance === id ? ' adoption-choice--selected' : ''}`}
          aria-pressed={appearance === id} onClick={() => setAppearance(id)}>
          <span className="adoption-art" data-tone={cats[id].color}><Sprite id={id} /></span>
          <span className="adoption-choice-copy"><strong>{cats[id].breed}</strong><small>{cats[id].coat}</small></span>
          <span className="adoption-check" aria-hidden="true">✓</span>
        </button>)}
      </div>
      <label className="adoption-name">Nome do gato
        <input autoFocus maxLength={20} value={name} onChange={event => setName(event.currentTarget.value)} placeholder="Ex.: Amora" />
      </label>
      <button className="button button--primary adoption-submit" disabled={!name.trim()} onClick={() => onEnter(profile, appearance, name.trim())}>Adotar {name.trim() || 'meu gato'}</button>
      <button type="button" className="welcome-login" onClick={onLogin}>Já tenho uma conta · Entrar</button>
      <small className="adoption-note">A aparência é visual. Outros gatos e raridades serão descobertos durante o jogo.</small>
    </div>
  </dialog>;
}

function AuthDialog({ open, required, auth, cloudError, onClose }: {
  open: boolean; required: boolean; auth: ReturnType<typeof useAuth>; cloudError: string; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    else if (!open && ref.current?.open) ref.current.close();
  }, [open, required]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await auth.authenticate(mode, email, password)) {
      setPassword('');
      onClose();
    }
  }

  return <dialog ref={ref} className={`auth-dialog${required ? ' auth-dialog--gate' : ''}`} aria-labelledby="auth-title"
    onCancel={event => { event.preventDefault(); if (!required) onClose(); }}>
    {!required && <button type="button" className="dialog-close" aria-label="Fechar" onClick={onClose}>×</button>}
    {auth.user ? <div className="auth-copy">
      <p className="auth-eyebrow">Sua conta</p><h2 id="auth-title">Olá, {auth.user.displayName || auth.user.email}</h2>
      <p>{auth.user.email}</p>
      <button className="button button--outline" disabled={auth.busy} onClick={() => void auth.logout().then(done => { if (done) onClose(); })}>Sair da conta</button>
    </div> : <div className="auth-copy">
      <p className="auth-eyebrow">Casa de Bigodes</p><h2 id="auth-title">{required ? mode === 'login' ? 'Entre para começar sua história.' : 'Crie sua conta para adotar.' : mode === 'login' ? 'Que bom ter você de volta.' : 'Crie sua conta'}</h2>
      <p>{required ? 'Entre ou crie sua conta para depois escolher e adotar seu primeiro gato.' : 'Você está jogando como visitante. Crie uma conta quando quiser começar a salvar seu progresso e continuar em outros dispositivos.'}</p>
      {!required && <p className="auth-note">Ao criar sua conta, o progresso desta sessão começa a ser sincronizado.</p>}
      <form className="auth-form" onSubmit={event => void submit(event)}>
        <label>E-mail<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.currentTarget.value)} /></label>
        <label>Senha<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 12 : 1} maxLength={128}
          value={password} onChange={event => setPassword(event.currentTarget.value)} />{mode === 'register' && <small>Use pelo menos 12 caracteres.</small>}</label>
        <button className="button button--primary" type="submit" disabled={auth.busy}>{auth.busy ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Criar conta'}</button>
      </form>
      <button className="auth-mode-switch" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); auth.setError(''); }}>
        {mode === 'login' ? 'Ainda não tem conta? Criar conta' : 'Já tem uma conta? Entrar'}
      </button>
      {import.meta.env.VITE_GOOGLE_AUTH_ENABLED === 'true'
        ? <a className="button button--outline auth-google" href={api.googleStartURL}>Continuar com Google</a>
        : <button className="button button--outline auth-google" type="button" disabled title="Configure as credenciais Google no backend">Login Google · configurar servidor</button>}
      {auth.error && <p role="alert" className="auth-error">{auth.error}</p>}
      {cloudError && <p role="alert" className="auth-error">{cloudError}</p>}
    </div>}
  </dialog>;
}

function App() {
  const auth = useAuth();
  const { game, now, dispatch, saveFailed, cloudStatus, cloudError } = useGame(auth.user, auth.status === 'loading');
  const audio = useAudio();
  const [tab, setTab] = useState<'house' | 'catalog' | 'cats' | 'album' | 'cafe' | 'properties'>('house');
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<HouseView>('all');
  const [zoom, setZoom] = useState(1);
  const [taskMode, setTaskMode] = useState(false);
  const [taskKind, setTaskKind] = useState<OfflineTaskKind>('garden');
  const [rooms, setRooms] = useState<Partial<Record<CatId, AreaId>>>({});
  const updateRoom = useCallback((id: CatId, area: AreaId) => {
    setRooms(current => current[id] === area ? current : { ...current, [id]: area });
  }, []);
  const [selected, setSelected] = useState<FurnitureId | null>(null);
  const [pendingPurchase, setPendingPurchase] = useState<FurnitureId | null>(null);
  const [status, setStatus] = useState('');
  const [filter, setFilter] = useState<'all' | 'owned' | 'shop'>('all');
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; at: number } | null>(null);
  const [furnitureRequest, setFurnitureRequest] = useState<HouseRequest | null>(null);
  const [interacting, setInteracting] = useState<CatId | null>(null);
  const [skillGain, setSkillGain] = useState<number>();
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [welcome, setWelcome] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const progress = houseProgress(game);
  const seenLevel = useRef(progress.level);
  const seenAlbum = useRef(new Set(Object.keys(game.album)));
  const remaining = progress.next ? progress.next - progress.points : 0;
  const selectedSlot = selected ? findItem(game.layout, selected) : undefined;
  const purchaseItem = pendingPurchase ? furniture[pendingPurchase] : null;
  const starterItems: FurnitureId[] = ['toy', 'scratcher', 'pillow', 'bed', 'cardboard', 'yarn'];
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
    if (game.residents.length > 0) {
      setWelcome(false);
      return;
    }
    if (auth.status === 'guest' || (auth.status === 'signed-in' && cloudStatus === 'saved')) setWelcome(true);
  }, [auth.status, cloudStatus, game.residents.length]);

  useEffect(() => {
    const level = houseProgress(game).level;
    if (level > seenLevel.current) setLevelUp(level);
    seenLevel.current = level;
  }, [game]);

  useEffect(() => {
    const previous = seenAlbum.current;
    const discovered = sceneIds.some(id => game.album[id] !== undefined && !previous.has(id));
    seenAlbum.current = new Set(Object.keys(game.album));
    if (discovered) audio.play('achievement');
  }, [game.album]);

  useEffect(() => {
    if (!furnitureRequest) return;
    const timeout = window.setTimeout(() => setFurnitureRequest(null), 28_000);
    return () => window.clearTimeout(timeout);
  }, [furnitureRequest]);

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
    setPendingPurchase(null);
    if (next !== 'house') setFurnitureRequest(null);
    if (next !== tab) setZoom(1);
    setTab(next);
    window.scrollTo(0, 0);
  }

  function toggleEditing() {
    setEditing(!editing);
    setInspection(null);
    setSelected(null);
    setPendingPurchase(null);
    setView('all');
    setZoom(1);
    setStatus('');
  }

  function navigateMap(next: HouseView) {
    setView(next);
    setInspection(null);
    setZoom(next === 'all' ? 1 : 1.85);
  }

  async function select(item: FurnitureId) {
    const buying = !game.owned.includes(item);
    if (buying && !await dispatch({ type: 'buy', item })) return;
    if (buying) audio.play('reward');
    setInspection(null);
    setPendingPurchase(null);
    setTab('house');
    const current = findItem(game.layout, item);
    if (current) setView(slotById.get(current)?.area ?? 'all');
    setSelected(item);
    setEditing(true);
    setStatus('');
  }

  function chooseDecoration(id: FurnitureId) {
    if (game.owned.includes(id)) {
      void select(id);
    } else {
      setSelected(null);
      setStatus('');
      setPendingPurchase(id);
    }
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
    if (taskMode && !panel && !welcome && !recap && choice.kind === 'cat' && game.residents.includes(choice.id)) {
      void dispatch({ type: 'task-assign', cat: choice.id, kind: taskKind });
      setFeedback({ at: Date.now(), text: `${catName(game, choice.id)} recebeu a tarefa: ${offlineTaskInfo[taskKind].title.toLowerCase()}.` });
      setInspection(null);
      return;
    }
    if (choice.kind === 'feature') {
      setFurnitureRequest({ feature: choice.id, nonce: Date.now() });
      setInspection(null);
      setStatus(`${properties[currentProperty(game)][choice.id]} · um gato foi explorar.`);
      setFeedback({ at: Date.now(), text: `${properties[currentProperty(game)][choice.id]}: um gato vai até lá interagir.` });
    }
    else if (choice.kind === 'area') navigateMap(choice.id);
    else if (choice.kind === 'slot') void place(choice.id);
    else if (choice.kind === 'move') void moveFurniture(choice.item, choice.slot);
    else if (choice.kind === 'move-start') {
      setView('all');
      setEditing(true);
      setSelected(choice.item);
      setPendingPurchase(null);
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

  async function care(action: CareAction, inviteOnMap = false) {
    const result = await dispatch(action);
    if (!result) return;
    const { cat, activity } = action;
    const { before, after } = result;
    audio.playCat(cat, activity === 'pet' || activity === 'memory' ? 'purr'
      : activity === 'explore' ? 'meow' : 'chirp');
    const discoveredScene = sceneIds.some(id => before.album[id] === undefined && after.album[id] !== undefined);
    if (activity !== 'pet' && activity !== 'play' && !discoveredScene) audio.play('reward');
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
    const gains = [affection ? `+${affection} afeto` : '', xp ? `+${xp} XP` : '', `+${coins} ${coins === 1 ? 'moeda' : 'moedas'}`].filter(Boolean);
    const unlocked = bond.level !== oldBond.level ? ` Nível ${bond.level} de afeto alcançado.` : '';
    const displayName = catName(after, cat);
    let reaction = `♥ ${displayName} recebeu carinho.`;
    if (activity === 'practice') reaction = `✦ ${displayName} praticou ${profile.attribute.toLowerCase()}.`;
    if (activity === 'play') reaction = `♥ ${displayName} brincou com você.`;
    if (activity === 'explore') reaction = xp
      ? `✦ ${displayName} gostou de experimentar esse objeto.`
      : `♥ ${displayName} cheirou o objeto e preferiu sua companhia.`;
    if (inviteOnMap && 'item' in action && action.item) {
      const slot = findItem(after.layout, action.item);
      if (slot) {
        changeTab('house');
        navigateMap('all');
        setFurnitureRequest({ cat, item: action.item });
        reaction = `Convite para ${displayName} · ${furniture[action.item].name}.`;
      }
    }
    const points = gains.length ? ` ${gains.join(' · ')}.` : '';
    setFeedback({ at: Date.now(), text: `${reaction}${points}${unlocked}` });
  }

  async function adopt(cat: VisitorId) {
    if (await dispatch({ type: 'adopt', cat })) {
      audio.playCat(cat, 'meow');
      audio.play('adopt');
      setFeedback({ at: Date.now(), text: `♥ ${catName(game, cat)} agora mora na sua casa.` });
    }
  }

  async function startHome(cat: CatId, appearance: CatId, name: string) {
    if (!await dispatch({ type: 'adopt-first-cat', cat, appearance, name })) return;
    setWelcome(false);
    try { localStorage.setItem('casa-de-bigodes:welcome-seen', '1'); } catch { /* The game can continue without this flag. */ }
  }

  async function breed(parents: [CatId, CatId]) {
    if (await dispatch({ type: 'breed', parents })) {
      audio.play('adopt');
      setFeedback({ at: Date.now(), text: `O ninho de ${catName(game, parents[0])} e ${catName(game, parents[1])} está pronto.` });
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
  const dialogInspection = !welcome && !recap && !atHome ? inspection : null;
  const playId = interacting ?? (dialogInspection?.kind === 'cat' && game.residents.includes(dialogInspection.id) ? dialogInspection.id : null);
  const playActivity = playId ? activityFor(playId, game.layout, Math.max(1, game.cycle)) : null;
  const playArea = (playId && rooms[playId]) || (playActivity?.slot && slotById.get(playActivity.slot)?.area) || 'living';

  function openPlay(id: CatId) {
    setFeedback(null);
    setInteracting(id);
  }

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
          <div className="header-tools">
            {atHome && !decorating && !panel && <div className="header-home-note">
              <i aria-hidden="true" style={{ '--level-progress': `${progress.next ? (progress.points - progress.start) / (progress.next - progress.start) * 100 : 100}%` } as CSSProperties} />
              <span><strong>Nível {progress.level}</strong>{remaining ? ` · ${remaining} ${remaining === 1 ? 'cena' : 'cenas'} para o próximo` : ' · Nível máximo'}</span>
            </div>}
            {(atHome || screen === 'catalog' || screen === 'properties') && <div className="wallet">
              {atHome && !decorating && !panel && <span className="wallet-level">Nv {progress.level} · </span>}
              <span className="coin" aria-hidden="true"><Icon name="paw" /></span>
              <strong>{number.format(game.coins)} moedas</strong>
              {decorating && <span> · {Object.keys(game.layout).length} de {slots.length} lugares</span>}
            </div>}
            {decorating && <button className="button button--primary finish-editing" onClick={toggleEditing}>Concluir</button>}
            <WakeLockControl />
            {atHome && !decorating && !panel && <SoundControl audio={audio} />}
            <button type="button" className="account-button" onClick={() => setAccountOpen(true)} disabled={auth.status === 'loading'}
              title={auth.user ? 'Sua conta' : 'Criar conta para salvar o progresso'}>
              {auth.user ? auth.user.displayName || auth.user.email : auth.status === 'loading' ? '…' : 'Salvar progresso'}
            </button>
          </div>
        </div>
      </header>

      <main className={atHome ? 'main--home' : 'main--collection'}>
        {saveFailed && <p role="alert" className="save-warning">O navegador bloqueou o salvamento. O progresso desta sessão pode se perder ao fechar a aba.</p>}
        {atHome ? <>
          <div className="home-layout">
            {!inScene && !decorating && <div className="home-summary">
              <h1>{residents.slice(0, 2).map((id, index) => <span key={id}>
                <button onClick={() => inspect({ kind: 'cat', id })}>{catName(game, id)}</button>{index === 0 ? ' está ' : ', '}{catRoom(game, id, rooms[id])}.{index === 0 && ' '}
              </span>)}</h1>
              {furnitureRequest && feedback ? <p role="status">{feedback.text}</p>
                : <p>Toque num móvel para convidar um gato a usá-lo, ou num gato para cuidar dele.</p>}
            </div>}
            <section className="world-panel" id="room" aria-label="Mapa da casa">
              <HouseMap key={currentProperty(game)} game={game} view={recap || welcome ? 'all' : view} zoom={recap || welcome ? 1 : zoom}
                editing={decorating} selected={decorating ? selected : null} request={furnitureRequest}
                taskMode={taskMode && !panel && !welcome && !recap} taskKind={taskKind} now={now} onTaskMode={setTaskMode} onTaskKind={setTaskKind}
                onView={navigateMap} onZoom={setZoom} onPick={pick} onRoom={updateRoom} />
            </section>
            {panel && <HomeContextPanel inspection={panel} game={game} now={now} feedback={playId ? '' : feedback?.text ?? ''}
              skillGain={skillGain} onClose={() => setInspection(null)} onSelect={select} onInteract={openPlay}
              onAlbum={() => changeTab('album')} onCare={action => void care(action, true)} onAdopt={adopt} />}
          </div>

          {decorating ? <section className="edit-dock" aria-label="Objetos do lar">
            <p className="edit-hint">Escolha um móvel abaixo e toque num espaço destacado para colocá-lo. Para reorganizar, arraste um móvel no mapa.</p>
            <DecorationInventory items={dockItems} game={game} selected={selected} showUnlocks={nextCatalogUnlocks.length > 0}
              onItem={chooseDecoration} onCatalog={() => changeTab('catalog')} />
            {purchaseItem && pendingPurchase && <div className="edit-status">
              <span role="status">{purchaseItem.name} · {purchaseItem.cost} moedas
                {game.coins < purchaseItem.cost && ` · faltam ${purchaseItem.cost - game.coins}`}</span>
              <button type="button" className="text-button" disabled={game.coins < purchaseItem.cost || progress.level < purchaseItem.level}
                onClick={() => void select(pendingPurchase)}>Comprar</button>
              <button type="button" className="text-button" onClick={() => setPendingPurchase(null)}>Cancelar</button>
            </div>}
            {(selected || status) && <div className="edit-status">
              <span role="status">{status || 'Escolha um lugar destacado no mapa.'}</span>
              {selectedSlot && <button className="text-button" onClick={storeSelected}>Guardar objeto</button>}
              {selected && <button className="text-button" onClick={() => { setSelected(null); setStatus(''); }}>Cancelar seleção</button>}
            </div>}
          </section> : !inScene ? <div className="home-bottom">
            {waiting && <button className="door-prompt" onClick={() => inspect({ kind: 'cat', id: waiting })}>
              <span className="door-portrait"><Sprite id={waiting} /></span>
              <span>{catName(game, waiting)} está à porta.</span><strong>Atender →</strong>
            </button>}
            <nav className="home-nav" aria-label="Navegação da casa">
              <button type="button" aria-current={view === 'all' && zoom === 1 ? 'page' : undefined} onClick={() => navigateMap('all')}>Casa</button>
              <button type="button" aria-label="Mapas e propriedades" onClick={() => changeTab('properties')}>Mapas</button>
              <button type="button" onClick={toggleEditing}>Decorar</button>
              <button type="button" onClick={() => changeTab('catalog')}>Catálogo</button>
              <button type="button" onClick={() => changeTab('cats')}>Gatos</button>
              <button type="button" onClick={() => changeTab('album')}>Álbum</button>
              <button type="button" onClick={() => changeTab('cafe')}>Café</button>
            </nav>
          </div> : panel?.kind === 'cat' && !visitorOpen && skillGain === undefined && <nav className="cat-switcher" aria-label="Escolher morador">
            {residents.map(id => <button key={id} aria-pressed={panel.id === id} onClick={() => inspect({ kind: 'cat', id })}>{catName(game, id)}</button>)}
          </nav>}
        </> : screen === 'properties' ? <PropertyShop game={game} onMove={async (id, buying) => {
          const result = await dispatch({ type: buying ? 'buy-property' : 'move-home', id });
          if (!result) return false;
          setRooms({});
          setTaskMode(false);
          setFeedback(null);
          navigateMap('all');
          changeTab('house');
          audio.play('adopt');
          return true;
        }} /> : screen === 'catalog' ? <>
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
          <section className="offline-work" aria-labelledby="offline-work-title">
            <div className="offline-work-heading"><div><p>Enquanto você está fora</p><h2 id="offline-work-title">Tarefas dos gatos</h2></div>
              <span>Acúmulo limitado a 8 horas</span></div>
            <p className="offline-work-intro">Escolha uma atividade para cada morador. O traço, o treino e a raridade do gato influenciam as moedas encontradas.</p>
            {residents.length === 0 ? <p className="offline-work-empty">Adote seu primeiro gato para começar.</p> : <div className="offline-work-list">
              {residents.map(id => {
                const task = game.tasks[id];
                const earned = taskReward(game, id, now);
                const elapsed = task ? Math.min(MAX_AWAY_MS, Math.max(0, now - task.collectedAt)) : 0;
                const progressPercent = elapsed / MAX_AWAY_MS * 100;
                return <article className="offline-task-card" key={id}>
                  <span className="offline-task-art" data-tone={cats[catAppearance(game, id)].color}><Sprite id={catAppearance(game, id)} /></span>
                  <div className="offline-task-content"><div className="offline-task-title"><strong>{catName(game, id)}</strong><span>{cats[id].attribute} · {cats[id].rarity}</span></div>
                    <label className="offline-task-select">Atividade
                      <select value={task?.kind ?? ''} onChange={event => void dispatch({ type: 'task-assign', cat: id, kind: (event.currentTarget.value || null) as OfflineTaskKind | null })}>
                        <option value="">Sem tarefa</option>
                        {offlineTaskKinds.map(kind => <option value={kind} key={kind}>{offlineTaskInfo[kind].title} · {offlineTaskInfo[kind].trait}</option>)}
                      </select>
                    </label>
                    {task ? <><div className="offline-task-status"><span>{offlineTaskInfo[task.kind].description}</span><strong><span className="coin" aria-hidden="true"><Icon name="paw" /></span> {earned} moedas</strong></div>
                      <div className="offline-task-progress" role="progressbar" aria-label={`Tempo de tarefa de ${catName(game, id)}`} aria-valuenow={Math.round(progressPercent)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progressPercent}%` }} /></div>
                      <div className="offline-task-footer"><small>{elapsed >= MAX_AWAY_MS ? 'Limite atingido' : `${Math.floor(elapsed / 3_600_000)}h ${Math.floor(elapsed % 3_600_000 / 60_000)}min acumulados`} · {taskCoinsPerHour(game, id, task.kind)}/h</small>
                        <button className="button button--primary" disabled={earned < 1} onClick={() => void dispatch({ type: 'task-collect', cat: id })}>Coletar {earned}</button></div>
                    </> : <p className="offline-task-hint">A tarefa usa {cats[id].attribute.toLowerCase()} como traço principal. O gato continua explorando a casa normalmente.</p>}
                  </div>
                </article>;
              })}
            </div>}
          </section>
          <div className="cat-collection">{[...residents, ...game.visitors].map(id => {
            const resident = game.residents.includes(id);
            return <article className={`collection-card arch${resident ? '' : ' collection-card--visitor'}`} key={id}>
              <div className="collection-art" data-tone={cats[catAppearance(game, id)].color}><Sprite id={catAppearance(game, id)} /></div>
              <h2>{catName(game, id)}</h2><span className="rarity-pill" data-rarity={cats[id].rarity.toLowerCase()}>{cats[id].rarity}</span>
              <p>{resident ? catRoom(game, id, rooms[id]) : 'Esperando à porta'}</p>
              <button className={`button ${resident ? 'button--primary' : 'button--outline'}`} onClick={() => openResident(id)}
                aria-label={`${resident ? 'Visitar' : 'Atender'} ${catName(game, id)}`}>{resident ? 'Visitar' : 'Atender'}</button>
            </article>;
          })}</div>
          {otherCats.length > 0 && <details className="more-content cat-notes"><summary>Bilhetes dos visitantes</summary>
            <div>{otherCats.map(id => <button key={id} className="visitor-card" onClick={() => inspect({ kind: 'cat', id })}>
              <span className="portrait" data-tone={cats[id].color}><Sprite id={id} /></span>
              <span><strong>{catName(game, id)}</strong><span>{visitors[id].verse[0]}</span></span><Icon name="arrow" />
            </button>)}</div>
          </details>}
          <Nursery game={game} now={now} onBreed={parents => void breed(parents)} />
        </> : screen === 'cafe' ? <>
          <CafePage game={game} now={now} onAction={action => void dispatch(action)} />
        </> : <>
          <div className="collection-heading album-heading"><h1>Conquistas e lembranças</h1>
            <p>{progress.next ? `${progress.points - progress.start} de ${progress.next - progress.start} cenas guardadas neste nível`
              : `${progress.points} de ${sceneIds.length} cenas guardadas`}</p>
          </div>
          <Album game={game} />
        </>}
      </main>
    </div>
    {playId && !recap && <CatPlayDialog key={playId} id={playId} area={playArea} game={game} now={now} feedback={feedback?.text ?? ''}
      reactionKey={feedback?.at} onCare={care} onClose={() => interacting ? setInteracting(null) : setInspection(null)}
      onHome={() => { changeTab('house'); navigateMap('all'); }} />}
    {!playId && dialogInspection && <Inspector key={`${dialogInspection.kind}-${dialogInspection.id}`} inspection={dialogInspection} game={game} now={now}
      feedback={feedback?.text ?? ''} reactionKey={feedback?.at}
      onClose={() => setInspection(null)} onSelect={select} onCare={action => void care(action, true)} onAdopt={adopt} />}
    {recap && <RecapDialog recap={recap} game={game} onClose={() => { changeTab('house'); setEditing(false); navigateMap('all'); void dispatch({ type: 'dismiss-recap' }); }}
      onCat={(id, gain) => { openResident(id, gain); void dispatch({ type: 'dismiss-recap' }); }} />}
    {levelUp !== null && !recap && !welcome && <LevelUpDialog level={levelUp} onClose={() => setLevelUp(null)}
      onCatalog={() => { setLevelUp(null); setFilter('shop'); changeTab('catalog'); }} />}
    {welcome && <WelcomeDialog onEnter={(cat, appearance, name) => void startHome(cat, appearance, name)} onLogin={() => setAccountOpen(true)} />}
    <AuthDialog open={accountOpen} required={false} auth={auth} cloudError={cloudError} onClose={() => setAccountOpen(false)} />
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
