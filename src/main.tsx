import { objectGoals, type ChristmasEvent } from './christmasAchievements.ts';
import { useVillageDecor } from './useVillageDecor.ts';
import { furnitureInfo, christmasItems, initialDecor } from './christmasFurniture.ts';
import { festival, festivalDeadline, festivals, festivalYear, nextFestivalChange, sceneryTime } from './christmasCats.ts';
import { ChristmasGarden } from './ChristmasGarden.tsx';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';
import {
  cats, catGenes, catIds, furnitureIds, sceneIds, scenes, slots, starterCats, visitorIds, visitors,
  type CatId, type FurnitureId, type SlotId, type VisitorId,
} from './catalog.ts';
import {
  activityFor, affectionProgress, CARE_REWARD, careWait, catAppearance, catName, litterTemperament, personalizeCatNames, catWellbeing, countAlbumScenes, countPropertyMemories, findItem, gameAchievements, houseProgress, knownFavorites, memoryFor, residentLimit, restoreGame, visitorUnlockSteps,
  type CareAction, type GameState, type Recap,
} from './game.ts';
import { useGame } from './useGame.ts';
import { useAudio, type SoundMode } from './useAudio.ts';
import { PropertyShop } from './PropertyShop.tsx';
import { currentProperty, ownsProperty, properties, propertyIds, propertyMemoryFeatures } from './properties.ts';
import { HouseClock, HouseMap } from './HouseMap.tsx';
import { MeiAssistant } from './MeiAssistant.tsx';
import { CatPlayDialog } from './CatPlayDialog.tsx';
import { areas, slotById, type AreaId, type HouseFeatureId, type HouseView } from './house.ts';
import type { MapPick } from './houseWorld.ts';
import { Sprite } from './Art.tsx';
import { catPoseStyle } from './catArt.ts';
import { CatModelPreview } from './CatModelPreview.tsx';
import { landscapeStyle } from './landscapes.ts';
import { dayPhaseAt, worldBackdropAt } from './worldTime.ts';
import { furnitureUse, type HouseRequest } from './furnitureUse.ts';
import { api, type Account, type SocialHouse, type SocialVisit } from './api.ts';
import { useAuth } from './useAuth.ts';
import './styles.css';
import { MiniGamesPage } from './MiniGamesPage.tsx';
import { LitterPage } from './LitterPage.tsx';
import { KittenPortrait } from './KittenPortrait.tsx';
import { litterPortraits } from './kittenArt.ts';
import { albumArt } from './albumArt.ts';
import { artFor, placeArt, sealedMemories } from './achievementArt.ts';

const ignoreHouseRoom = (_id: CatId, _area: AreaId) => {};

function explorationWish(game: GameState) {
  const property = currentProperty(game);
  const feature = propertyMemoryFeatures.find(id => game.propertyMemories?.[property]?.[id] === undefined);
  if (!feature || game.residents.length === 0) return undefined;
  const gene = feature === 'flowerbed' ? 'curiosity' : 'playfulness';
  const cat = [...game.residents].sort((a, b) => catGenes[b][gene] - catGenes[a][gene])[0];
  return { property, feature, cat };
}

type UnlockKind = 'achievement' | 'album' | 'place';
type UnlockNoticeItem = { kinds: UnlockKind[]; title: string; painting: Painting };
const unlockKindLabels: Record<UnlockKind, string> = {
  achievement: 'Conquista', album: 'Lembrança', place: 'Lugar',
};
import walletCoin from './assets/wallet-coin.svg';

const icons = {
  paw: <><ellipse cx="6" cy="8" rx="2" ry="2.6" transform="rotate(-22 6 8)" /><ellipse cx="10" cy="5" rx="1.8" ry="2.5" /><ellipse cx="14.5" cy="5" rx="1.8" ry="2.5" /><ellipse cx="18.3" cy="8.2" rx="2" ry="2.6" transform="rotate(22 18 8)" /><path d="M6 17c0-2.3 3.4-5.5 6-5.5s6 3.2 6 5.5c0 2.6-2.5 3-4 2.3a4.4 4.4 0 0 0-4 0c-1.5.7-4 .3-4-2.3Z" /></>,
  home: <><path d="m3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6" /></>,
  album: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="9.5" r="1.6" /><path d="m4 17 5-4 3 2 4.5-4 4 4" /></>,
  zoomIn: <><circle cx="10" cy="10" r="6.5" /><path d="m15 15 6 6M10 7v6M7 10h6" /></>,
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
  more: <path d="M5 12h.1m6.9 0h.1m6.9 0h.1" strokeWidth="3.5" />,
  sofa: <path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M5 18v2m14-2v2M3 16v-4a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15" /><circle cx="6" cy="10" r="1.2" /></>,
  game: <><path d="M7 8h10a4 4 0 0 1 3.8 5l-1 3.4a2.5 2.5 0 0 1-4.1 1.1L13.8 15h-3.6l-1.9 2.5a2.5 2.5 0 0 1-4.1-1.1l-1-3.4A4 4 0 0 1 7 8Z" /><path d="M7 10v4m-2-2h4m8-1h.1m2 2h.1" /></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
  unlock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 7.4-2.1M12 15v2" /></>,
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" fill={name === 'paw' ? 'currentColor' : 'none'} stroke={name === 'paw' ? 'none' : 'currentColor'}
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function HeaderDottedDivider() {
  return <span className="header-tools-divider" aria-hidden="true">
    <svg viewBox="0 0 12 34" fill="none">
      <path d="M6 2C3 7 9 11 6 16s3 8 0 16" stroke="#82755f" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="1 3.5" />
    </svg>
  </span>;
}

function useDisclosure() {
  const [open, setOpen] = useState(false);
  const control = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    }
    function closeOutside(event: Event) {
      if (event.target instanceof Node && !control.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);
  return { open, control, trigger, toggle: () => setOpen(value => !value) };
}

function SoundControl({ audio }: { audio: ReturnType<typeof useAudio> }) {
  const { open, control, trigger, toggle } = useDisclosure();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showVideo, setShowVideo] = useState(false);
  const [tracksOpen, setTracksOpen] = useState(false);
  const [playback, setPlayback] = useState(audio.getPlaybackProgress);
  const { music, effects, musicVolume, catVolume } = audio.settings;
  const mode: SoundMode = music ? effects ? 'all' : 'music' : effects ? 'cats' : 'silent';
  const modes: { id: SoundMode; label: string }[] = [
    { id: 'all', label: 'Tudo' }, { id: 'music', label: 'Só música' },
    { id: 'cats', label: 'Só gatos' }, { id: 'silent', label: 'Silêncio' },
  ];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (music) void video.play().catch(() => {});
    else video.pause();
  }, [music, audio.currentTrack.src, open, showVideo]);

  useEffect(() => {
    function updatePlayback() {
      const next = audio.getPlaybackProgress();
      setPlayback(previous => Math.floor(previous.currentTime) === Math.floor(next.currentTime) &&
        previous.duration === next.duration ? previous : next);
    }
    updatePlayback();
    const timer = window.setInterval(updatePlayback, 1000);
    return () => window.clearInterval(timer);
  }, [audio.getPlaybackProgress]);

  const progressPercent = playback.duration > 0 ? Math.min(100, playback.currentTime / playback.duration * 100) : 0;
  const remainingSeconds = Math.max(0, Math.ceil(playback.duration - playback.currentTime));
  const remainingTime = `${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, '0')}`;

  return <div className="sound-control" ref={control}>
    <div className={`sound-control-actions${music ? ' is-playing' : ''}`}>
      <button type="button" className="sound-toggle" aria-label={music ? 'Desligar música' : 'Ligar música'}
        aria-pressed={music} onClick={audio.toggleMusic} title={music ? 'Desligar música' : 'Ligar música'}>
        <span className="sound-note" aria-hidden="true">♫</span>
        <span className="sound-label">Música {music ? 'ligada' : 'desligada'}</span>
        <span className="sound-equalizer" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className={`ribbon-dot${music ? ' is-on' : ''}`} aria-hidden="true" />
      </button>
      <button type="button" ref={trigger} className="sound-settings-toggle" aria-label="Configurações de som"
        aria-expanded={open} aria-controls="house-sound" aria-haspopup="dialog" onClick={toggle}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h16M4 17h16M4 12h16" />
          <circle cx="9" cy="7" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="15" cy="12" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="11" cy="17" r="1.7" fill="currentColor" stroke="none" />
        </svg>
      </button>
    </div>
    {open && <div className="sound-menu" id="house-sound" role="dialog" aria-labelledby="house-sound-title">
      <div className="sound-menu-heading">
        <h2 id="house-sound-title">Som da casa</h2>
        <button type="button" aria-label="Fechar som da casa" onClick={() => { toggle(); trigger.current?.focus(); }}>×</button>
      </div>
      <div className="sound-modes" role="group" aria-label="Modo de som">
        {modes.map(({ id, label }) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => audio.setMode(id)}>{label}</button>)}
      </div>
      <div className="sound-now-playing" aria-live="polite">
        {audio.currentTrack.src.endsWith('.mp4') ? <button type="button" className="sound-cover" onClick={() => setShowVideo(value => !value)}
          aria-label={`${showVideo ? 'Ver capa' : 'Ver vídeo'} de ${audio.currentTrack.title}`}>
          {showVideo
            ? <video ref={videoRef} key={audio.currentTrack.src} src={audio.currentTrack.src}
                poster={audio.currentTrack.cover} muted loop playsInline aria-hidden="true" />
            : <img src={audio.currentTrack.cover} alt="" />}
          <span>{showVideo ? 'Ver capa' : 'Ver vídeo'}</span>
        </button> : <div className="sound-cover"><img src={audio.currentTrack.cover} alt="" /></div>}
        <div className="sound-track-details">
          <small>{music ? 'Tocando agora' : 'Faixa selecionada'}</small>
          <div className="sound-track-marquee is-moving" aria-label={audio.currentTrack.title}>
            <span><strong>{audio.currentTrack.title}</strong><strong aria-hidden="true">{audio.currentTrack.title}</strong></span>
          </div>
          <span>Faixa {audio.currentTrack.index + 1} de {audio.currentTrack.total}</span>
          <div className="sound-progress-row">
            <div className="sound-progress" role="progressbar" aria-label="Progresso da faixa"
              aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progressPercent)}>
              <span style={{ width: `${progressPercent}%` }} />
            </div>
            <small aria-label={`${remainingTime} restantes`}>−{remainingTime}</small>
          </div>
        </div>
        <div className="sound-player-controls" role="group" aria-label="Controles do player de música">
          <button type="button" onClick={audio.previousTrack} aria-label="Tocar música anterior" title="Anterior">⏮</button>
          <button type="button" className="sound-player-toggle" onClick={audio.toggleMusic}
            aria-label={music ? 'Pausar música' : 'Tocar música'} title={music ? 'Pausar' : 'Tocar'}>
            {music ? 'Ⅱ' : '▶'}
          </button>
          <button type="button" onClick={audio.skipTrack} aria-label="Tocar próxima música" title="Próxima">⏭</button>
        </div>
      </div>
      <div className="sound-track-picker">
        <button type="button" className="sound-track-picker-toggle" aria-expanded={tracksOpen}
          aria-controls="sound-track-list" onClick={() => setTracksOpen(value => !value)}>
          <span className="sound-track-picker-label"><i aria-hidden="true">♫</i>Escolha uma faixa</span>
          <span className="sound-track-picker-meta">{audio.tracks.length} {audio.tracks.length === 1 ? 'faixa' : 'faixas'}<i aria-hidden="true" /></span>
        </button>
        {tracksOpen && <div className="sound-track-list" id="sound-track-list" role="group" aria-label="Faixas de música">
          {audio.tracks.map((track, index) => <SoundTrackCard key={track.src} track={track}
            selected={index === audio.currentTrack.index} onSelect={() => audio.selectTrack(index)} />)}
        </div>}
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

function SoundTrackCard({ track, selected, onSelect }: {
  track: ReturnType<typeof useAudio>['tracks'][number]; selected: boolean; onSelect: () => void;
}) {
  return <button type="button" className="sound-track-card" aria-pressed={selected}
    aria-label={`Selecionar ${track.title}${track.property ? `, exclusiva de ${properties[track.property].name}` : ', faixa geral'}`}
    onClick={onSelect}>
    <img className="sound-track-art" src={track.cover} loading="lazy" alt="" />
    <strong>{track.title}</strong>
    <small>{track.property ? properties[track.property].name : 'Faixa geral'}</small>
  </button>;
}

const wakeLockPetals = [
  { x: 8, y: 0, dx: -12, dy: 44, size: 9, delay: 0, color: '#d99a9b' },
  { x: 26, y: 12, dx: 11, dy: 38, size: 8, delay: .55, color: '#e5b697' },
  { x: 47, y: 2, dx: -8, dy: 51, size: 10, delay: 1.1, color: '#c98fa4' },
  { x: 67, y: 15, dx: 13, dy: 42, size: 8, delay: .3, color: '#e7c69a' },
  { x: 84, y: 0, dx: -10, dy: 48, size: 9, delay: .85, color: '#d99a9b' },
  { x: 96, y: 18, dx: 8, dy: 36, size: 7, delay: 1.4, color: '#e5b1aa' },
];

function shuffled<T>(items: readonly T[]) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function WakeLockChase({ cats }: { cats: CatId[] }) {
  const prefersReducedMotion = useReducedMotion();
  const controls = useAnimationControls();
  const [visibleCount, setVisibleCount] = useState(1);
  const [catOrder, setCatOrder] = useState<CatId[]>(() => shuffled(cats));
  const [movingRight, setMovingRight] = useState(true);
  const [lap, setLap] = useState(0);
  const residentKey = cats.join(',');

  useEffect(() => {
    setVisibleCount(cats.length ? 1 : 0);
    setCatOrder(shuffled(cats));
    setMovingRight(true);
    setLap(0);
  }, [residentKey]);

  useEffect(() => {
    if (prefersReducedMotion || cats.length === 0) {
      controls.stop();
      return;
    }

    let cancelled = false;
    let direction: 'right' | 'left' = 'right';
    const runLap = async () => {
      while (!cancelled) {
        controls.set({ x: direction === 'right' ? '-100%' : '100vw' });
        await controls.start({ x: direction === 'right' ? '100vw' : '-100%', transition: { duration: 6.5, ease: 'linear' } });
        if (cancelled) return;
        setVisibleCount(count => Math.min(cats.length, count + 1));
        setCatOrder(current => shuffled(current));
        setLap(current => current + 1);
        direction = direction === 'right' ? 'left' : 'right';
        setMovingRight(direction === 'right');
        controls.set({ x: direction === 'right' ? '-100%' : '100vw' });
        await new Promise(resolve => window.setTimeout(resolve, 450));
      }
    };
    void runLap();
    return () => { cancelled = true; controls.stop(); };
  }, [cats.length, controls, prefersReducedMotion, residentKey]);

  if (cats.length === 0) return null;
  const displayedCats = [...(prefersReducedMotion ? cats : catOrder.slice(0, visibleCount))];
  if (!movingRight) displayedCats.reverse();
  const hoppingCat = catOrder.length ? catOrder[lap % catOrder.length] : null;

  return <div className={`wake-lock-chase${prefersReducedMotion ? ' wake-lock-chase--still' : ''}`} aria-hidden="true">
    <motion.div className="wake-lock-chase-party" initial={prefersReducedMotion ? false : { x: '-100%' }}
      animate={prefersReducedMotion ? undefined : controls}>
      {displayedCats.map((id, index) => {
        return <motion.span key={`${id}-${index}-${id === hoppingCat ? lap : 'steady'}`} className="wake-lock-cat-unit"
          animate={prefersReducedMotion || id !== hoppingCat ? { y: 0 } : { y: [0, -6, 0], scaleY: [1, .92, 1] }}
          transition={prefersReducedMotion || id !== hoppingCat ? { duration: .12 } : { duration: .58, delay: 2.2, ease: 'easeOut' }}
          style={{ '--stride-speed': `${.42 + (index % 3) * .06}s`, '--stride-delay': `${index * -.1}s` } as CSSProperties}>
          {[0, 1].map(step => <motion.span key={step} className="wake-lock-paw"
            style={{ left: movingRight ? '8%' : '92%', bottom: `${step * 7 + 3}px` }}
            initial={prefersReducedMotion ? { opacity: .25, scale: .7 } : { opacity: 0, scale: .35 }}
            animate={prefersReducedMotion ? { opacity: .25, scale: .7 } : {
              opacity: [0, .42, 0], scale: [.35, .8, .55],
              x: movingRight ? [0, -14] : [0, 14], y: [0, 4],
            }}
            transition={prefersReducedMotion ? undefined : {
              duration: 1.3, delay: index * .22 + step * .4, repeat: Infinity, repeatDelay: .25, ease: 'easeOut',
            }}>
            <Icon name="paw" />
          </motion.span>)}
          <span style={catPoseStyle(id, 'walk')} className={`wake-lock-runner${movingRight ? '' : ' wake-lock-runner--reverse'}`} />
        </motion.span>;
      })}
    </motion.div>
  </div>;
}

function WakeLockControl({ onEnabledChange, onActivate }: {
  onEnabledChange: (enabled: boolean) => void; onActivate: () => void;
}) {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const prefersReducedMotion = useReducedMotion();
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

  const label = !supported ? 'Manter tela ligada indisponível neste navegador'
    : enabled ? (active ? 'Tela mantida ligada (Wake Lock ativo)' : 'Manter tela ligada (aguardando a página ficar visível)')
      : 'Manter tela ligada';
  return <div className={`wake-lock-control${enabled && active ? ' is-active' : ''}`}>
    <button type="button" className="wake-lock-toggle"
      aria-label={label} aria-pressed={enabled} disabled={!supported}
      title={label}
      onClick={() => {
        const nextEnabled = !enabled;
        enabledRef.current = nextEnabled;
        onEnabledChange(nextEnabled);
        if (!enabled) { void requestLock(true); onActivate(); }
        setEnabled(nextEnabled);
      }}>
      <Icon name={enabled ? 'lock' : 'unlock'} />
      <span className="wake-lock-label">{enabled ? 'Tela mantida ligada' : 'Manter tela ligada'}</span>
      <span className={`ribbon-dot${enabled ? ' is-on' : ''}`} aria-hidden="true" />
    </button>
    {enabled && active && <span className="wake-lock-spark-field" aria-hidden="true">
      {wakeLockPetals.map((petal, index) => <motion.span key={index} className="wake-lock-petal"
        style={{ left: `${petal.x}%`, top: `${petal.y}%`, width: petal.size, height: petal.size * 1.35, color: petal.color }}
        initial={prefersReducedMotion ? { opacity: .75, scale: 1 } : { opacity: 0, scale: .65 }}
        animate={prefersReducedMotion ? { opacity: .7, scale: 1 } : {
          opacity: [0, .9, .75, 0], scale: [.65, 1, .8, .65],
          x: [0, petal.dx * .45, petal.dx], y: [0, petal.dy * .48, petal.dy], rotate: [0, 65, 145],
        }}
        transition={prefersReducedMotion ? undefined : {
          duration: 3.8, delay: petal.delay, repeat: Infinity, repeatDelay: .15, ease: 'easeInOut',
        }}>
        <svg viewBox="0 0 16 22" fill="currentColor" aria-hidden="true">
          <path d="M8 1C2.7 4 .8 10.4 8 21c7.2-10.6 5.3-17 0-20Z" />
          <path d="M8 3.5c.4 5 .4 10.1 0 15" fill="none" stroke="#fff8e8" strokeOpacity=".65" strokeWidth=".8" strokeLinecap="round" />
        </svg>
      </motion.span>)}
    </span>}
  </div>;
}

const number = new Intl.NumberFormat('pt-BR');

function Wallet({ coins, announceRewards }: { coins: number; announceRewards: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const [displayedCoins, setDisplayedCoins] = useState(coins);
  const [coinBumping, setCoinBumping] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const previousCoins = useRef(coins);
  const displayedCoinsRef = useRef(coins);

  useEffect(() => {
    const previous = previousCoins.current;
    previousCoins.current = coins;
    let frame = 0;
    let bumpTimeout = 0;
    let announcementTimeout = 0;

    if (coins > previous && announceRewards) {
      const gain = coins - previous;
      setAnnouncement('');
      announcementTimeout = window.setTimeout(() => setAnnouncement(`Mais ${number.format(gain)} ${gain === 1 ? 'moeda' : 'moedas'}`), 60);
    }

    if (coins <= previous || prefersReducedMotion !== false) {
      displayedCoinsRef.current = coins;
      setDisplayedCoins(coins);
      setCoinBumping(false);
    } else {
      const start = displayedCoinsRef.current;
      const startTime = performance.now();
      setCoinBumping(true);
      bumpTimeout = window.setTimeout(() => setCoinBumping(false), 500);

      const countUp = (time: number) => {
        const progress = Math.min(1, (time - startTime) / 700);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(start + (coins - start) * eased);
        displayedCoinsRef.current = value;
        setDisplayedCoins(value);
        if (progress < 1) frame = window.requestAnimationFrame(countUp);
      };
      frame = window.requestAnimationFrame(countUp);
    }

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(bumpTimeout);
      window.clearTimeout(announcementTimeout);
    };
  }, [coins, prefersReducedMotion, announceRewards]);

  return <>
    <div className="wallet" role="img" aria-label={`${number.format(coins)} moedas`}>
      <span className={`wallet-coin${coinBumping ? ' wallet-coin--bump' : ''}`} aria-hidden="true">
        <img src={walletCoin} alt="" />
      </span>
      <span className="wallet-copy" aria-hidden="true">
        <span className="wallet-number-stack"><strong className="wallet-amount">{number.format(displayedCoins)}</strong>
          <svg className="wallet-ink-stroke" viewBox="0 0 180 8" preserveAspectRatio="none">
            <path d="M1 5.3C14 3.4 21 2.1 34 4S54 6.8 68 4.7 90 2.4 104 4.4s23 3.2 37 .6 24-3 38-2.5" />
          </svg>
        </span>
        <span className="wallet-label">moedas</span>
      </span>
    </div>
    <span className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</span>
  </>;
}

type Inspection = { kind: 'cat'; id: CatId } | { kind: 'item'; id: FurnitureId };

type Painting = {
  src: string;
  title: string;
  description: string;
  kind: 'photo-art' | 'achievement-art' | 'property-vignette';
};

function AlbumPreview({ painting, onClose }: { painting: Painting; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="album-preview" data-kind={painting.kind} aria-labelledby="memory-title" onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
    <button type="button" className="dialog-close" onClick={() => ref.current?.close()} aria-label="Fechar lembrança" autoFocus>
      <Icon name="close" />
    </button>
    <img src={painting.src} alt={painting.description} />
    <h2 id="memory-title">{painting.title}</h2>
  </dialog>;
}

function PaintingButton(painting: Painting) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className={`painting-button ${painting.kind}`} aria-label={`Ampliar ${painting.title}`}
      aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <img className="album-illustration" loading="lazy" decoding="async" src={painting.src} alt="" />
      <span className="photo-zoom"><Icon name="zoomIn" /></span>
    </button>
    {open && <AlbumPreview painting={painting} onClose={() => setOpen(false)} />}
  </>;
}

function SealedMemory({ index }: { index: number }) {
  return <img className="sealed-memory" loading="lazy" decoding="async"
    src={sealedMemories[index % sealedMemories.length]} alt="Cena a descobrir" />;
}

function AchievementIllustration({ item, inBook = false }: {
  item: ReturnType<typeof gameAchievements>[number]; inBook?: boolean;
}) {
  const art = artFor(item);
  if (item.complete && inBook) {
    return <PaintingButton kind="achievement-art" src={art.revealed} title={item.title} description={item.story} />;
  }
  return <img className={item.complete ? 'achievement-art' : 'sealed-memory'}
    src={item.complete ? art.revealed : art.closed} loading="lazy" decoding="async" alt="" />;
}

function Album({ game }: { game: GameState }) {
  const albumIds = sceneIds;
  const entries = albumIds.filter(id => game.album[id] !== undefined)
    .sort((a, b) => game.album[b]! - game.album[a]!);
  const adoptionMemories = game.litters.flatMap(litter => litterPortraits(litter)
    .filter(({ kitten }) => kitten.adoptedAt !== undefined)
    .map(({ kitten, art }) => ({ litter, kitten, art })))
    .sort((a, b) => (b.kitten.adoptedAt ?? 0) - (a.kitten.adoptedAt ?? 0));

  const cards = [...entries, ...albumIds.filter(id => game.album[id] === undefined)].map(id => {
      const found = game.album[id] !== undefined;
      const scene = scenes[id];
      const sceneHint = personalizeCatNames(game, scene.hint);
      const hint = 'resident' in scene && !game.residents.includes(scene.resident)
        ? `Procure o bilhete de ${catName(game, scene.resident)} e adote esse gato. Depois, ${sceneHint.charAt(0).toLowerCase() + sceneHint.slice(1)}`
        : sceneHint;
      return <article key={id} className={`photo-card ${found ? '' : 'photo-card--locked'}`}>
        {found ? <PaintingButton kind="photo-art" src={albumArt[id]} title={scene.title} description={personalizeCatNames(game, scene.text)} />
          : <div className="photo-art"><SealedMemory index={sceneIds.indexOf(id)} /></div>}
        <div className="photo-copy"><h2>{scene.title}</h2>
          <p>{found ? personalizeCatNames(game, scene.text) : hint}</p>
          {found && scene.reward > 0 && <span className="photo-reward"><span className="coin"><Icon name="paw" /></span> +{scene.reward} moedas</span>}</div>
      </article>;
  });
  const visible = Math.max(3, houseProgress(game).next ?? entries.length);
  return <>
    <AchievementShelf game={game} />
    <div className="collection-heading"><h2>Álbum de convivência</h2>
      <p>{entries.length} de {albumIds.length} cenas guardadas</p>
    </div>
    <div className="album-grid">{cards.slice(0, visible)}</div>
    {cards.length > visible && <details className="more-content"><summary>Mais cenas do álbum</summary>
      <div className="album-grid">{cards.slice(visible)}</div>
    </details>}
    {adoptionMemories.length > 0 && <section className="litter-album" aria-labelledby="litter-album-title">
      <div className="collection-heading"><h2 id="litter-album-title">Um novo lar para cada focinho</h2>
        <p>{adoptionMemories.length} lembranças de adoção</p></div>
      <div className="album-grid">{adoptionMemories.map(({ litter, kitten, art }) => {
        const temperament = litterTemperament(kitten);
        return <article className="litter-album-card" key={kitten.id}>
          <KittenPortrait art={art} name={kitten.name} stage="adult" />
          <div><p className="litter-eyebrow">{temperament?.name ?? 'Adoção'}</p><h3>{kitten.name}</h3>
            <p>{temperament?.story ?? 'As patinhas seguiram para uma nova família.'}</p>
            {kitten.poem && <blockquote className="kitten-poem">{kitten.poem}</blockquote>}
            <p>Filhote de {catName(game, litter.parents[0])} e {catName(game, litter.parents[1])}.</p>
            {kitten.adoptedAt && <time dateTime={new Date(kitten.adoptedAt).toISOString()}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(kitten.adoptedAt)}</time>}
          </div>
        </article>;
      })}</div>
    </section>}
  </>;
}

function PropertyAlbum({ game }: { game: GameState }) {
  const current = currentProperty(game);
  const total = propertyIds.reduce((sum, id) => sum + countPropertyMemories(game, id), 0);
  return <section className="property-album" aria-labelledby="property-album-title">
    <div className="property-album-heading"><h3 id="property-album-title">Álbum de lugares</h3>
      <span>{total} de {propertyIds.length * propertyMemoryFeatures.length} atrações exploradas</span>
    </div>
    <div className="achievement-grid">{propertyIds.map(id => {
      const property = properties[id];
      const visited = countPropertyMemories(game, id);
      const hint = id === current ? 'Toque na atração no mapa para um gato explorar.'
        : ownsProperty(game, id) ? 'Volte a morar nesta propriedade para explorar.'
          : `Adquira esta propriedade a partir do nível ${property.level}.`;
      const complete = visited === propertyMemoryFeatures.length;
      return <article className={`achievement-card${complete ? ' is-complete' : ''}`} key={id}>
        <PaintingButton kind="property-vignette" src={placeArt[id]} title={property.name}
          description={`${property.flowerbed} e ${property.pond.toLowerCase()} em ${property.name}`} />
        <div className="achievement-copy">
          <h4>{property.name}</h4>
          <ul className="property-memories">{propertyMemoryFeatures.map(feature => {
            const found = game.propertyMemories?.[id]?.[feature] !== undefined;
            return <li key={feature} data-found={found}>
              <span aria-hidden="true">{found ? '✓' : '○'}</span>
              {property[feature]}<span className="memory-status">{found ? ' · Explorada' : ' · A explorar'}</span>
            </li>;
          })}</ul>
          <div className="achievement-meter" role="progressbar" aria-label={`Atrações exploradas em ${property.name}`}
            aria-valuenow={visited} aria-valuemin={0} aria-valuemax={propertyMemoryFeatures.length}>
            <i style={{ width: `${visited / propertyMemoryFeatures.length * 100}%` }} />
          </div>
          <small>{complete ? 'Exploração completa' : hint}</small>
        </div>
      </article>;
    })}</div>
  </section>;
}

function achievementKey(item: ReturnType<typeof gameAchievements>[number]) {
  return 'year' in item ? item.kind + ':' + item.year + ':' + item.id : item.id;
}

function AchievementCards({ achievements }: { achievements: ReturnType<typeof gameAchievements> }) {
  return (
    <div className="achievement-grid">{achievements.map(item => <article className={`achievement-card${item.complete ? ' is-complete' : ''}`} key={item.id} data-achievement={item.id}>
      <AchievementIllustration item={item} inBook />
      <div className="achievement-copy"><h3>{item.title}</h3><p>{item.story}</p>
        <div className="achievement-meter" role="progressbar" aria-label={item.title} aria-valuenow={item.progress} aria-valuemin={0} aria-valuemax={item.goal}><i style={{ width: `${item.progress / item.goal * 100}%` }} /></div>
        <small>{item.complete && item.id === 'star' ? '✦ Selo de ouro' : item.complete ? 'Conquistada' : `${item.progress} de ${item.goal}`}</small></div>
    </article>)}</div>
  );
}

function AchievementShelf({ game }: { game: GameState }) {
  const all = gameAchievements(game);
  const holiday = all.filter(item => 'christmas' in item);
  const achievements = all.filter(item => !('christmas' in item));
  const completed = achievements.filter(item => item.complete).length;
  const editions = [...new Map(holiday.map(item => [item.kind + item.year, item])).values()];
  return <>
    {editions.map(({ year, kind }, index) => {
      const edition = holiday.filter(item => item.year === year && item.kind === kind);
      const count = edition.filter(item => item.complete).length;
      const active = festival() === kind && festivalYear() === year;
      const heading = index ? kind + '-title-' + year : 'christmas-title';
      return <section className="christmas-album" key={kind + year} aria-labelledby={heading}>
        <div className="collection-heading">
          <h2 id={heading}>Memórias {festivals[kind].collection} {year}</h2>
          <p>{count} de 8 conquistas{active && count < 8 ? ' · Até ' + festivalDeadline(kind, year) : ''}</p>
        </div>
        <AchievementCards achievements={edition} />
      </section>;
    })}
    <details className="achievement-shelf">
      <summary className="achievement-summary"><span><i aria-hidden="true">✦</i> Caderno de conquistas</span>
        <strong>{completed} de {achievements.length} floresceram</strong></summary>
      <AchievementCards achievements={achievements} />
      <PropertyAlbum game={game} />
    </details>
  </>;
}

function HomeAchievementCarousel({ game, onOpen, spotlightId, spotlightToken }: {
  game: GameState; onOpen: () => void; spotlightId?: string; spotlightToken?: number;
}) {
  const achievements = gameAchievements(game);
  const completed = achievements.filter(item => item.complete);
  const upcoming = achievements.filter(item => !item.complete).sort((a, b) =>
    b.progress / b.goal - a.progress / a.goal || (a.goal - a.progress) - (b.goal - b.progress));
  const slides = [...completed, ...upcoming];
  const [activeId, setActiveId] = useState<string | null>(null);
  useEffect(() => { if (spotlightId) setActiveId(spotlightId); }, [spotlightId]);
  const current = slides.find(item => achievementKey(item) === activeId)
    ?? upcoming[0] ?? completed[0];
  const currentIndex = current ? slides.indexOf(current) : 0;

  function showSlide(index: number) {
    const next = slides[index];
    if (next) setActiveId(achievementKey(next));
  }

  if (!current) return null;
  const percentage = Math.round(current.progress / current.goal * 100);

  return <section className={`home-achievements${spotlightToken ? ' is-unlocking' : ''}`} aria-label="Conquistas"
    data-unlock={spotlightToken || undefined}>
    <div className="home-achievements-heading">
      <span><i aria-hidden="true">✦</i> Caderno de conquistas</span>
      <small>{completed.length} de {achievements.length}</small>
    </div>
    <article key={achievementKey(current)} className={`home-achievement${current.complete ? ' is-complete' : ''}`} data-achievement={current.id} aria-live="polite">
      <AchievementIllustration item={current} />
      <div className="home-achievement-copy">
        <span className="home-achievement-state">{current.complete ? 'Conquistada' : 'Mais próxima'}</span>
        <h2>{current.title}</h2>
        <p>{current.story}</p>
        <div className="achievement-meter" role="progressbar" aria-label={`Progresso: ${current.title}`}
          aria-valuenow={current.progress} aria-valuemin={0} aria-valuemax={current.goal}>
          <i style={{ width: `${percentage}%` }} />
        </div>
        <small>{current.complete ? 'Conquistada' : `${current.progress} de ${current.goal}`}</small>
      </div>
    </article>
    <div className="home-achievements-footer">
      <div className="home-achievement-controls" role="group" aria-label="Navegar pelas conquistas">
        <button type="button" aria-label="Conquista anterior" disabled={currentIndex === 0}
          onClick={() => showSlide(currentIndex - 1)}>‹</button>
        <span aria-live="polite">{currentIndex + 1} de {slides.length}</span>
        <button type="button" aria-label="Próxima conquista" disabled={currentIndex === slides.length - 1}
          onClick={() => showSlide(currentIndex + 1)}>›</button>
      </div>
      <button type="button" className="home-achievements-link" onClick={onOpen}>Ver caderno <span aria-hidden="true">→</span></button>
    </div>
  </section>;
}


function FurnitureCard({ id, game, selected, featured, compact, onClick }: {
  id: FurnitureId; game: GameState; selected?: boolean; featured?: boolean; compact?: boolean; onClick: () => void;
}) {
  const item = furnitureInfo(id);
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
  const shelf = useRef<HTMLDivElement>(null);
  const [perPage, setPerPage] = useState(3);
  const pages = Math.ceil((items.length + Number(showUnlocks)) / perPage);
  const page = Math.max(0, Math.min(pageIndex, pages - 1));
  const selectedIndex = selected ? items.indexOf(selected) : -1;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      // Reserve two 44px arrows and both gaps even when pagination disappears.
      const available = entry.contentRect.width - 96;
      setPerPage(Math.max(1, Math.min(5, Math.floor(available / 88))));
    });
    if (shelf.current) observer.observe(shelf.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (selectedIndex >= 0) setPage(Math.floor(selectedIndex / perPage));
  }, [selectedIndex, perPage]);

  return <div ref={shelf} className="edit-inventory-row" data-paged={pages > 1}
    style={{ '--shelf-size': perPage } as CSSProperties}>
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
  const wellbeing = catWellbeing(game, id);
  const { slot } = activityFor(id, game.layout, Math.max(1, game.cycle), wellbeing.energy, wellbeing.mood);
  const area = current ?? (slot ? slotById.get(slot)?.area : undefined);
  switch (area) {
    case 'kitchen': return 'na cozinha';
    case 'bedroom': return 'no quarto';
    case 'garden': return 'no quintal';
    default: return 'na sala';
  }
}

function catMoodLabel(mood: number) {
  if (mood >= 75) return 'Feliz';
  if (mood >= 45) return 'Tranquilo';
  if (mood >= 25) return 'Entediado';
  return 'Triste';
}

function catFatigueLabel(energy: number) {
  const fatigue = 100 - energy;
  if (fatigue >= 75) return 'Muito cansado';
  if (fatigue >= 45) return 'Com sono';
  if (fatigue >= 25) return 'Um pouco cansado';
  return 'Descansado';
}

function CatWellbeingStatus({ game, cat, compact = false }: { game: GameState; cat: CatId; compact?: boolean }) {
  const { mood, energy } = catWellbeing(game, cat);
  const fatigue = 100 - energy;
  const meters = [
    { label: 'Humor', value: mood, status: catMoodLabel(mood), tone: 'mood' },
    { label: 'Cansaço', value: fatigue, status: catFatigueLabel(energy), tone: 'fatigue' },
  ];
  return <div className={`cat-wellbeing${compact ? ' cat-wellbeing--compact' : ''}`} aria-label={`Humor: ${catMoodLabel(mood)}. Cansaço: ${catFatigueLabel(energy)}.`}>
    {meters.map(({ label, value, status, tone }) => <div className="cat-wellbeing-meter" data-meter={tone} key={tone}>
      <span><b>{label}</b><strong>{status}</strong></span>
      {!compact && <div className="wellbeing-segments" role="progressbar" aria-label={`${label}: ${value}%`} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        {Array.from({ length: 5 }, (_, index) => <i key={index} data-filled={value >= (index + 1) * 20} />)}
      </div>}
    </div>)}
  </div>;
}

function Inspector({ inspection, game, now, feedback, reactionKey, onClose, onSelect, onCare, onAdopt }: {
  inspection: Inspection; game: GameState; now: number; feedback: string; reactionKey?: number; onClose: () => void;
  onSelect: (id: FurnitureId) => void; onCare: (action: CareAction) => void; onAdopt: (id: VisitorId) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const cat = inspection.kind === 'cat' ? cats[inspection.id] : null;
  const item = inspection.kind === 'item' ? furnitureInfo(inspection.id) : null;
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
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const stacked = window.matchMedia('(max-width: 519px), (max-width: 760px) and (orientation: portrait)');
    const showPanel = () => {
      const panel = panelRef.current;
      if (!panel) return;
      panel.scrollTop = 0;
      if (stacked.matches) panel.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    };
    showPanel();
    stacked.addEventListener('change', showPanel);
    return () => stacked.removeEventListener('change', showPanel);
  }, [inspection]);

  if (inspection.kind === 'item') return <aside ref={panelRef} className="home-context home-context--item" aria-labelledby="inspection-title">
    <button className="context-close" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button>
    <div className="context-portrait" data-tone={furnitureInfo(inspection.id).color}><Sprite id={inspection.id} /></div>
    <ItemDetails key={inspection.id} id={inspection.id} game={game} now={now} feedback={feedback} onSelect={onSelect} onCare={onCare} />
  </aside>;

  const { id } = inspection;
  const cat = cats[id];
  const visitor = visitorIds.find(candidate => candidate === id);
  const waiting = visitor && game.visitors.includes(visitor);
  if (waiting) {
    const hasRoom = game.residents.length < residentLimit(game);
    return <aside ref={panelRef} className="home-context home-context--visitor arch" aria-labelledby="inspection-title">
      <div className="context-portrait" data-tone={cat.color}><Sprite id={id} /></div>
      <p>Alguém bateu à porta</p>
      <h2 id="inspection-title">{catName(game, id)}</h2>
      <blockquote>{visitors[visitor].arrivalVerse.map(line => <span key={line}>{line}</span>)}</blockquote>
      <button className="button button--primary" disabled={!hasRoom} onClick={() => onAdopt(visitor)}>Deixar entrar</button>
      {!hasRoom && <p>Suba o nível da casa para liberar espaço.</p>}
      <button className="panel-return" onClick={onClose}>Agora não</button>
    </aside>;
  }

  const wellbeing = catWellbeing(game, id);
  const activity = activityFor(id, game.layout, Math.max(1, game.cycle), wellbeing.energy, wellbeing.mood);
  const bond = affectionProgress(game, id);
  return <aside ref={panelRef} className={`home-context ${skillGain === undefined ? '' : 'home-context--skills arch'}`} aria-labelledby="inspection-title">
    {skillGain === undefined && <button className="context-close" type="button" onClick={onClose} aria-label="Fechar painel"><Icon name="close" /></button>}
    <div className="context-portrait" data-tone={cats[catAppearance(game, id)].color}><CatModelPreview id={catAppearance(game, id)} /></div>
    <div className="cat-profile-title"><h2 id="inspection-title">{catName(game, id)}</h2><span className="cat-bond-pill">Afeto · Nível {bond.level}</span></div>
    {skillGain === undefined ? <p className="cat-activity">{activity.label}.</p> : <div className="skill-result">
      <span>{cat.attribute}</span><span><strong>{number.format(game.attributes[id] ?? 1)} XP</strong> <b>+{number.format(skillGain)} nesta volta</b></span>
    </div>}
    <CatWellbeingStatus game={game} cat={id} />
    {feedback && <p role="status" className="cat-care-reward"><Icon name={feedback.startsWith('♥') ? 'heart' : 'spark'} /><span>{feedback}</span></p>}
    <button className="button button--primary" onClick={() => onInteract(id)}>Interagir</button>
    {skillGain === undefined ? <button className="button button--outline" onClick={onAlbum}>Ver no álbum</button>
      : <button className="panel-return" onClick={onClose}>Voltar para a casa</button>}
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
    <VisitorProgress id={id} game={game} />
  </figure>;
}

function VisitorProgress({ id, game }: { id: VisitorId; game: GameState }) {
  const steps = visitorUnlockSteps(game, id);
  const ready = steps.every(step => step.done);
  const visits = game.lureProgress[id] ?? 0;
  return <div className="visitor-progress">
    <strong>{ready ? 'A trilha está pronta' : 'O que falta para chegar'}</strong>
    <ul>{steps.map((step, index) => <li key={`${id}-${index}`} data-done={step.done}><span aria-hidden="true">{step.done ? '✓' : '○'}</span>{step.label}</li>)}</ul>
    {ready && <p role="status">{visits ? `Pegadas no caminho: ${visits} de 3 voltas. A visita está cada vez mais perto.` : 'Deixe a casa viver mais um pouquinho; as pegadas podem surgir nas próximas voltas.'}</p>}
  </div>;
}


function ItemDetails({ id, game, now, feedback, onSelect, onCare }: {
  id: FurnitureId; game: GameState; now: number; feedback: string; onSelect: (id: FurnitureId) => void;
  onCare: (action: CareAction) => void;
}) {
  const [selection, setSelection] = useState<CatId | ''>('');
  const item = furnitureInfo(id);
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
    <p className="inspector-advice">{personalizeCatNames(game, item.detail)}</p>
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
      <span className="invite-label" id="invite-cat-label">Quem você quer convidar?</span>
      <div className="invite-cat-list" role="group" aria-labelledby="invite-cat-label">
        {game.residents.map(cat => <button key={cat} type="button" className="invite-cat-option"
          aria-pressed={trainee === cat} onClick={() => setSelection(cat)}>
          <span className="invite-cat-portrait" data-tone={cats[catAppearance(game, cat)].color}><Sprite id={catAppearance(game, cat)} /></span>
          <span>{catName(game, cat)}</span>
        </button>)}
      </div>
      {trainee && <p className="invite-note">{training ? 'Este objeto é um dos favoritos dele.' : 'Ele vai conhecer este objeto.'}</p>}
      <button className="button button--quiet invite-action" disabled={!trainee || wait > 0}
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
  const activeCats = catIds.filter(id => (recap.gains[id] ?? 0) > 0);
  return <dialog ref={ref} className="recap" aria-labelledby="recap-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="recap-heading">
      <span className="recap-heading-mark" aria-hidden="true">✦</span>
      <div><span className="recap-kicker">Um bilhete de volta</span>
        <h2 id="recap-title">Enquanto você estava fora</h2>
        <p>O tempo passou devagar, mas a casa continuou viva.</p>
      </div>
    </header>
    <section className="recap-ledger" aria-label="Resumo da casa">
      <div className="recap-ledger-item recap-ledger-time"><span className="recap-ledger-label">Casa tranquila</span><strong>{time}</strong></div>
      <div className="recap-ledger-item recap-ledger-coins"><span className="recap-ledger-label">Moedas encontradas</span>
        <strong><span className="coin"><Icon name="paw" /></span>+{number.format(recap.coins)}</strong></div>
    </section>
    {activeCats.length > 0 && <section className="recap-cat-section" aria-labelledby="recap-cats-title">
      <header className="recap-section-heading"><h3 id="recap-cats-title">Quem aproveitou a calmaria</h3>
        <span>{activeCats.length} {activeCats.length === 1 ? 'gato' : 'gatos'}</span></header>
      <div className="recap-values">
      {activeCats.map(id => {
        const gain = recap.gains[id] ?? 0;
        return <button className="recap-cat" type="button" key={id} onClick={() => onCat(id, gain)}>
          <span className="recap-portrait" data-tone={cats[catAppearance(game, id)].color}><Sprite id={catAppearance(game, id)} /></span>
          <span className="recap-cat-text"><strong>{catName(game, id)}</strong><span>{cats[id].attribute}</span></span>
          <strong>+{number.format(gain)}</strong>
        </button>;
      })}
      </div>
    </section>}
    {(recap.visitors?.length || recap.scenes.length > 0) ? <section className="recap-moments" aria-label="Acontecimentos">
      {recap.visitors?.map(id => <p key={id}><span aria-hidden="true">🐾</span><strong>{catName(game, id)}</strong> apareceu na porta.</p>)}
      {recap.scenes.length > 0 && <ul>{[...new Set(recap.scenes)].map(id => <li key={id}>{scenes[id].title}</li>)}</ul>}
    </section> : null}
    <button className="button button--primary recap-return" onClick={onClose}>Ver a casa <span aria-hidden="true">→</span></button>
  </dialog>;
}


function GiftDialog({ amount, onClose }: { amount: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="coin-gift" aria-labelledby="gift-title" aria-describedby="gift-detail"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <img src={new URL('./assets/presente.webp', import.meta.url).href} width="880" height="495"
      alt="Gato ruivo aconchegado numa caixa de moedas com um laço rosa" />
    <h2 id="gift-title">Um mimo para você</h2>
    <p id="gift-detail">Você ganhou <strong>{amount.toLocaleString('pt-BR')} {amount === 1 ? 'moeda' : 'moedas'}</strong>!<br />O presente já está no seu saldo.</p>
    <button className="button button--primary" onClick={onClose}>Voltar para casa</button>
  </dialog>;
}

function LevelUpDialog({ level, onCatalog, onClose }: { level: number; onCatalog: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const unlocked = !!festival() ? [] : furnitureIds.filter(id => furnitureInfo(id).level === level);
  return <dialog ref={ref} className="level-up" aria-labelledby="level-up-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="level-up-mark" aria-hidden="true">{level}</div>
    <h2 id="level-up-title">A casa cresceu um pouco.</h2>
    <p>{unlocked.length ? `${unlocked.length} coisas novas chegaram ao catálogo.` : 'Novos cantinhos esperam por vocês.'}</p>
    {unlocked.length > 0 && <div className="level-up-items">{unlocked.map(id => <span key={id}>{furnitureInfo(id).name}</span>)}</div>}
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
      <div className="welcome-brand">Casa de Bigodes
        <button type="button" className="welcome-login" onClick={onLogin}>Já tenho conta</button>
      </div>
      <h1 id="welcome-title">Quem vai ser seu primeiro gato?</h1>
      <strong className="adoption-section-title">Personalidade inicial</strong>
      <div className="adoption-profiles" role="group" aria-label="Escolha o temperamento inicial">
        {starterCats.map(id => <button type="button" key={id} className={`adoption-profile${profile === id ? ' adoption-profile--selected' : ''}`}
          aria-pressed={profile === id} onClick={() => setProfile(id)}>
          <span className="adoption-profile-copy"><strong>{cats[id].trait}</strong><small>{cats[id].attribute}</small></span>
          <span className="adoption-check" aria-hidden="true">✓</span>
        </button>)}
      </div>
      <strong className="adoption-section-title">Raça e pelagem</strong>
      <div className="adoption-choices" role="group" aria-label="Escolha a aparência">
        {catIds.map(id => <button type="button" key={id} className={`adoption-choice${appearance === id ? ' adoption-choice--selected' : ''}`}
          aria-label={cats[id].breed + ' · ' + cats[id].coat} title={cats[id].breed + ' · ' + cats[id].coat}
          aria-pressed={appearance === id} onClick={() => setAppearance(id)}>
          <span className="adoption-art" data-tone={cats[id].color}><Sprite id={id} /></span>
          <span className="adoption-check" aria-hidden="true">✓</span>
        </button>)}
      </div>
      <p className="adoption-appearance" aria-live="polite"><strong>{cats[appearance].breed}</strong> · {cats[appearance].coat}</p>
      <label className="adoption-name">Nome do gato
        <input maxLength={20} value={name} onChange={event => setName(event.currentTarget.value)} placeholder="Ex.: Amora" />
      </label>
      <button className="button button--primary adoption-submit" disabled={!name.trim()} onClick={() => onEnter(profile, appearance, name.trim())}>Adotar {name.trim() || 'meu gato'}</button>
      <small className="adoption-note">A pelagem não muda a personalidade.</small>
    </div>
  </dialog>;
}

function AuthDialog({ open, required, auth, cloudError, onClose }: {
  open: boolean; required: boolean; auth: ReturnType<typeof useAuth>; cloudError: string; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(() => new URLSearchParams(window.location.search).has('reset') ? 'reset' : 'login');
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    else if (!open && ref.current?.open) ref.current.close();
  }, [open, required]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === 'forgot') { try { const result = await api.forgotPassword(email); setNotice(result.message); auth.setError(''); } catch (error) { auth.setError(error instanceof Error ? error.message : 'Não foi possível enviar o link.'); } return; }
    if (mode === 'reset') { try { await api.resetPassword(new URLSearchParams(window.location.search).get('reset') || '', password); window.history.replaceState({}, '', window.location.pathname); setMode('login'); setPassword(''); setNotice('Senha atualizada. Entre com sua nova senha.'); } catch (error) { auth.setError(error instanceof Error ? error.message : 'Link inválido.'); } return; }
    if (await auth.authenticate(mode, email, password)) {
      setPassword('');
      onClose();
    }
  }

  return <dialog ref={ref} className={`auth-dialog${required ? ' auth-dialog--gate' : ''}${mode === 'forgot' || mode === 'reset' ? ' auth-dialog--recovery' : ''}`} aria-labelledby="auth-title"
    onCancel={event => { event.preventDefault(); if (!required) onClose(); }}>
    {!required && <button type="button" className="dialog-close" aria-label="Fechar" onClick={onClose}>×</button>}
    {auth.user ? <div className="auth-copy">
      <p className="auth-eyebrow">Sua conta</p><h2 id="auth-title">Olá, {auth.user.displayName || auth.user.email}</h2>
      <p>{auth.user.email}</p>
      <button className="button button--outline" disabled={auth.busy} onClick={() => void auth.logout().then(done => { if (done) onClose(); })}>Sair da conta</button>
    </div> : <div className="auth-copy">
      <p className="auth-eyebrow">Casa de Bigodes</p><h2 id="auth-title">{mode === 'forgot' ? 'Recupere sua senha' : mode === 'reset' ? 'Escolha uma nova senha' : required ? mode === 'login' ? 'Entre para começar sua história.' : 'Crie sua conta para adotar.' : mode === 'login' ? 'Que bom ter você de volta.' : 'Crie sua conta'}</h2>
      <p>{mode === 'forgot' ? 'Enviaremos um link de recuperação se houver uma conta com esse e-mail.' : mode === 'reset' ? 'Use pelo menos 12 caracteres.' : required ? 'Entre ou crie sua conta para depois escolher e adotar seu primeiro gato.' : 'Você está jogando como visitante. Crie uma conta quando quiser começar a salvar seu progresso e continuar em outros dispositivos.'}</p>
      {!required && (mode === 'login' || mode === 'register') && <p className="auth-note">Ao criar sua conta, o progresso desta sessão começa a ser sincronizado.</p>}
      <form className="auth-form" onSubmit={event => void submit(event)}>
        {mode !== 'reset' && <label>E-mail<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.currentTarget.value)} /></label>}
        {mode !== 'forgot' && <label>Senha<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 12 : 1} maxLength={128}
          value={password} onChange={event => setPassword(event.currentTarget.value)} />{mode === 'register' && <small>Use pelo menos 12 caracteres.</small>}</label>}
        <button className="button button--primary" type="submit" disabled={auth.busy}>{auth.busy ? 'Aguarde…' : mode === 'login' ? 'Entrar' : mode === 'register' ? 'Criar conta' : mode === 'forgot' ? 'Enviar link' : 'Salvar nova senha'}</button>
      </form>
      {mode === 'login' && <button className="auth-mode-switch" onClick={() => { setMode('forgot'); auth.setError(''); }}>Esqueci minha senha</button>}
      {notice && <p className="auth-status" role="status">Solicitação enviada. Verifique sua caixa de entrada e spam.</p>}
      <button className="auth-mode-switch" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setNotice(''); auth.setError(''); }}>
        {mode === 'register' ? 'Já tem uma conta? Entrar' : mode === 'login' ? 'Ainda não tem conta? Criar conta' : 'Voltar para entrar'}
      </button>
      {mode === 'login' && import.meta.env.VITE_GOOGLE_AUTH_ENABLED === 'true'
        ? <a className="button button--outline auth-google" href={api.googleStartURL}>Continuar com Google</a>
        : mode === 'login' && <button className="button button--outline auth-google" type="button" disabled title="Configure as credenciais Google no backend">Login Google · configurar servidor</button>}
      {auth.error && <p role="alert" className="auth-error">{auth.error}</p>}
      {cloudError && <p role="alert" className="auth-error">{cloudError}</p>}
    </div>}
  </dialog>;
}

function FriendVisitsDialog({ open, user, onLogin, onClose }: { open: boolean; user: Account | null; onLogin: () => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState('');
  const [friends, setFriends] = useState<Array<{ id: string; displayName: string }>>([]);
  const [friendsOwnerId, setFriendsOwnerId] = useState('');
  const [house, setHouse] = useState<SocialHouse | null>(null);
  const [visits, setVisits] = useState<SocialVisit[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(1);
  const remoteGame = house ? restoreGame(house.state) : null;
  const holidayVisit = !!festival();

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    else if (!open && dialog.current?.open) dialog.current.close();
  }, [open]);
  useEffect(() => {
    if (!open || !user) return;
    let active = true;
    void api.socialVisits().then(result => { if (active) setVisits(result.visits); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Não foi possível carregar as visitas.'); });
    return () => { active = false; };
  }, [open, user]);
  useEffect(() => {
    if (!user) { setFriends([]); setFriendsOwnerId(''); return; }
    const key = `casa-de-bigodes:friends:${user.id}`;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? (localStorage.getItem('casa-de-bigodes:friends') ?? '[]'));
      const entries = Array.isArray(saved) ? saved : [];
      setFriends(entries.flatMap(item => {
        if (typeof item === 'string') return [{ id: item, displayName: '' }];
        if (item && typeof item === 'object' && 'id' in item && typeof item.id === 'string')
          return [{ id: item.id, displayName: 'displayName' in item && typeof item.displayName === 'string' ? item.displayName : '' }];
        return [];
      }));
      setFriendsOwnerId(user.id);
    } catch { setFriends([]); setFriendsOwnerId(user.id); }
  }, [user]);
  useEffect(() => {
    if (!user || friendsOwnerId !== user.id) return;
    try { localStorage.setItem(`casa-de-bigodes:friends:${user.id}`, JSON.stringify(friends)); } catch { /* A lista pode ficar na memória nesta sessão. */ }
  }, [friends, friendsOwnerId, user]);

  async function openHouse(id: string) {
    setBusy(true); setError(''); setNotice(''); setHouse(null);
    try {
      const result = await api.socialHouse(id.trim());
      if (!restoreGame(result.state)) throw new Error('Esta casa ainda não está pronta para visitas.');
      setHouse(result); setCode(id.trim()); setZoom(1);
      setFriends(current => current.some(friend => friend.id.toLowerCase() === result.owner.id.toLowerCase())
        ? current.map(friend => friend.id.toLowerCase() === result.owner.id.toLowerCase()
          ? { ...friend, displayName: result.owner.displayName || friend.displayName } : friend)
        : [...current, { id: result.owner.id, displayName: result.owner.displayName }]);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Não foi possível abrir esta casa.'); }
    finally { setBusy(false); }
  }
  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = code.trim();
    if (!id) return;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      setError('Confira o código de visita: ele deve ter 36 caracteres.'); setNotice(''); return;
    }
    if (id.toLowerCase() === user?.id.toLowerCase()) {
      setError('Esse é o seu código. Use o código de um amigo para visitar outra casa.'); setNotice(''); return;
    }
    await openHouse(id);
  }
  async function leaveSnack(cat: CatId) {
    if (!house || !remoteGame) return;
    setBusy(true); setError('');
    try {
      await api.socialSnack(house.owner.id, cat);
      setHouse({ ...house, canSnack: false });
      setNotice(`${catName(remoteGame, cat)} ganhou um petisco. Que carinho!`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Não foi possível deixar o petisco.'); }
    finally { setBusy(false); }
  }
  async function copyCode() {
    if (!user) return;
    try { await navigator.clipboard.writeText(user.id); setNotice('Código copiado. Envie para seu amigo.'); }
    catch { setNotice(`Seu código de visita: ${user.id}`); }
  }

  return <dialog ref={dialog} className="friends-dialog" aria-labelledby="friends-title"
    onClose={onClose} onCancel={event => { event.preventDefault(); onClose(); }}>
    <button type="button" className="dialog-close" onClick={onClose} aria-label="Fechar visitas"><Icon name="close" /></button>
    <header className="friends-heading"><span aria-hidden="true">✦</span><div><h2 id="friends-title">Visitas e petiscos</h2><p>Uma casa fica mais alegre quando alguém passa para dar oi.</p></div></header>
    {!user ? <section className="friends-signin"><p>Entre ou crie uma conta para visitar casas e receber amigos.</p>
      <button className="button button--primary" onClick={() => { onClose(); onLogin(); }}>Entrar ou criar conta</button></section> : <>
      <section className="friend-code-card"><div><strong>Seu código de visita</strong><small>Compartilhe para seus amigos encontrarem sua casa.</small></div>
        <code>{user.id}</code><button className="button button--quiet" onClick={() => void copyCode()}>Copiar código</button></section>
      <form className="friend-code-form" onSubmit={event => void submitCode(event)}>
        <label htmlFor="friend-code">Visitar a casa de um amigo</label>
        <div><input id="friend-code" value={code} onChange={event => setCode(event.currentTarget.value)} placeholder="Cole o código de visita" autoComplete="off" />
          <button className="button button--primary" type="submit" disabled={busy || !code.trim()}>{busy ? 'Abrindo…' : 'Visitar'}</button></div>
      </form>
      <section className="friend-list" aria-labelledby="friend-list-title">
        <header><h3 id="friend-list-title">Seus amigos</h3><span>{friends.length}</span></header>
        {friends.length ? <ul>{friends.map(friend => <li key={friend.id}>
          <span className="friend-list-avatar" aria-hidden="true">🐾</span>
          <span className="friend-list-name"><strong>{friend.displayName || 'Amigo da casa'}</strong><small>Amigo desde uma visita</small></span>
          <button type="button" className="button button--quiet" onClick={() => void openHouse(friend.id)} disabled={busy}>Visitar</button>
          <button type="button" className="friend-remove" aria-label={`Remover ${friend.displayName || 'amigo'} da lista`} disabled={busy}
            onClick={() => { setFriends(current => current.filter(item => item.id !== friend.id)); if (house?.owner.id === friend.id) setHouse(null); }}>×</button>
        </li>)}</ul> : <p>A lista começa quando você visitar a primeira casa com um código de amigo.</p>}
      </section>
      {error && <p className="friends-error" role="alert">{error}</p>}
      {notice && <p className="friends-notice" role="status" aria-live="polite">{notice}</p>}
      {house && remoteGame && <section className="friend-house" aria-label={`Casa de ${house.owner.displayName || 'seu amigo'}`}>
        <header><div><h3>Casa de {house.owner.displayName || 'seu amigo'}</h3><p>{remoteGame.residents.length} {remoteGame.residents.length === 1 ? 'gato' : 'gatos'} por aqui</p></div>
          <button type="button" className="text-button" onClick={() => setHouse(null)}>Fechar casa</button></header>
        <div className="friend-house-map"><HouseMap key={house.owner.id + festival()} festive={holidayVisit} preview showAreas={false} game={holidayVisit ? { ...remoteGame, ...initialDecor, owned: christmasItems } : remoteGame} view="all" zoom={zoom} editing={false} selected={null} request={null}
          onView={() => {}} onPick={() => {}} onRoom={ignoreHouseRoom} onZoom={setZoom} /></div>
        <div className="friend-treats"><h4>Deixar um petisco</h4><p>Escolha um gato. Dá para presentear esta casa uma vez por dia.</p>
          {remoteGame.residents.length ? <div>{remoteGame.residents.map(cat => <button key={cat} type="button" disabled={!house.canSnack || busy} onClick={() => void leaveSnack(cat)}>
            <span className="friend-cat-portrait" data-tone={cats[catAppearance(remoteGame, cat)].color}><Sprite id={catAppearance(remoteGame, cat)} /></span>
            <strong>{catName(remoteGame, cat)}</strong><small>{house.canSnack ? 'Oferecer petisco' : 'Petisco entregue hoje'}</small></button>)}</div>
            : <p>Esta casa ainda está esperando seus primeiros gatos.</p>}
        </div>
      </section>}
      <section className="friend-guestbook"><h3>Quem passou na sua casa</h3>
        {visits.length ? <ul>{visits.map(visit => <li key={visit.id}><span aria-hidden="true">🐾</span><span><strong>{visit.visitorName || 'Uma visita'}</strong> deixou um petisco para <strong>{cats[visit.catId as CatId]?.name ?? 'um gato'}</strong></span>
          <time dateTime={visit.createdAt}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(new Date(visit.createdAt))}</time></li>)}</ul>
          : <p>Ainda não há visitas. Compartilhe seu código para abrir a porta.</p>}
      </section>
    </>}
  </dialog>;
}

function App() {
  const [kind, setFestival] = useState(() => festival());
  const festive = !!kind;
  const event = kind && festivals[kind];
  const year = festivalYear();
  const deadline = kind && festivalDeadline(kind, year);
  const fountain = festive && kind !== 'christmas';
  useEffect(() => {
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      setFestival(festival(now));
      const next = nextFestivalChange(now);
      if (next) timer = window.setTimeout(refresh, Math.min(next - now, 86400000));
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const auth = useAuth();
  const { game, now, dispatch, saveFailed, cloudStatus, cloudError, gift, dismissGift } = useGame(auth.user, auth.status === 'loading');
  const { village, decorate } = useVillageDecor(game, kind, auth.user?.id);
  const mapProperty = festive ? 'snow' : currentProperty(game);
  const audio = useAudio(currentProperty(game), kind);
  const [wakeLockEnabled, setWakeLockEnabled] = useState(false);
  const [tab, setTab] = useState<'house' | 'catalog' | 'cats' | 'album' | 'minigames' | 'properties' | 'litter'>('house');
  const swapDialog = useRef<HTMLDialogElement>(null);
  const [swap, setSwap] = useState<{ item: FurnitureId; other: FurnitureId; slot: SlotId; source: SlotId } | null>(null);
  useEffect(() => { if (swap) swapDialog.current?.showModal(); }, [swap]);
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<HouseView>('all');
  const [zoom, setZoom] = useState(1);
  const [cameraReset, setCameraReset] = useState(0);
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
  useEffect(() => {
    setSelected(null);
    setSwap(null);
    setPendingPurchase(null);
    setInspection(current => current?.kind === 'item' ? null : current);
    setFurnitureRequest(null);
    setStatus('');
    setFilter('all');
  }, [kind, auth.user?.id]);
  const [interacting, setInteracting] = useState<CatId | null>(null);
  const [skillGain, setSkillGain] = useState<number>();
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [poppingLeaf, setPoppingLeaf] = useState<number | null>(null);
  const [welcome, setWelcome] = useState(false);
  const [accountOpen, setAccountOpen] = useState(() => new URLSearchParams(window.location.search).has('reset'));
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [notebookExpanded, setNotebookExpanded] = useState(() => !window.matchMedia('(max-width: 760px), (max-height: 560px)').matches);
  const [saveAnnouncement, setSaveAnnouncement] = useState('');
  const [unlockNotice, setUnlockNotice] = useState<{ id: number; items: UnlockNoticeItem[] } | null>(null);
  const [unlockPainting, setUnlockPainting] = useState<Painting | null>(null);
  const [unlockHovered, setUnlockHovered] = useState(false);
  const [unlockFocused, setUnlockFocused] = useState(false);
  const [achievementSpotlight, setAchievementSpotlight] = useState<{ id: string; token: number } | null>(null);
  const progress = houseProgress(game);
  const backdropTime = sceneryTime(now, festive);
  const day = dayPhaseAt(backdropTime);
  const seenLevel = useRef(progress.level);
  const seenUnlocks = useRef<{
    album: Set<string>;
    places: Set<string>;
    achievements: Set<string>;
  } | null>(null);
  const unlockTrackingReady = useRef(false);
  const unlockNoticeSerial = useRef(0);
  const achievementSpotlightSerial = useRef(0);

  useEffect(() => {
    const compact = window.matchMedia('(max-width: 760px), (max-height: 560px)');
    const sync = () => setNotebookExpanded(!compact.matches);
    sync();
    compact.addEventListener('change', sync);
    return () => compact.removeEventListener('change', sync);
  }, []);
  const previousCloudStatus = useRef(cloudStatus);
  const remaining = progress.next ? progress.next - progress.points : 0;
  const sceneTotal = progress.next ? progress.next - progress.start : sceneIds.length;
  const scenesDone = progress.next ? Math.max(0, progress.points - progress.start) : countAlbumScenes(game);
  const selectedSlot = selected ? findItem(village.layout, selected) : undefined;
  const purchaseItem = pendingPurchase ? furnitureInfo(pendingPurchase) : null;
  const starterItems: FurnitureId[] = festive ? christmasItems : ['toy', 'scratcher', 'pillow', 'bed', 'cardboard', 'yarn'];
  const dockItems = festive ? christmasItems : furnitureIds.filter(id => village.owned.includes(id) || starterItems.includes(id));
  const waiting = game.visitors[0];
  const visitorOpen = inspection?.kind === 'cat' && game.visitors.some(id => id === inspection.id);
  const recap = welcome ? null : game.recap;
  const residentKey = game.residents.join(',');
  const catalogItems = festive ? christmasItems : [...starterItems, ...furnitureIds.filter(id => !starterItems.includes(id))]
    .filter(id => filter === 'all' || (filter === 'owned' ? village.owned.includes(id) : !village.owned.includes(id)));
  const newItems = festive ? [] : catalogItems.filter(id => progress.level > 1 && furnitureInfo(id).level === progress.level);
  const firstItems = catalogItems.filter(id => starterItems.includes(id));
  const primaryCatalog = filter === 'shop' ? [...newItems, ...firstItems] : [...firstItems, ...newItems];
  const otherCatalog = catalogItems.filter(id => !primaryCatalog.includes(id));
  const nextCatalogUnlocks = catalogItems.filter(id => !village.owned.includes(id) && furnitureInfo(id).level === progress.level + 1);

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
    const previous = previousCloudStatus.current;
    previousCloudStatus.current = cloudStatus;
    if (saveFailed) {
      setSaveAnnouncement('Não foi possível salvar. Tentar de novo.');
      return;
    }
    if (previous === 'saving' && cloudStatus === 'saved') {
      setSaveAnnouncement('Progresso salvo.');
      const timeout = window.setTimeout(() => setSaveAnnouncement(''), 2400);
      return () => window.clearTimeout(timeout);
    }
    if (previous !== cloudStatus) setSaveAnnouncement('');
  }, [cloudStatus, saveFailed]);

  useEffect(() => {
    const current = {
      album: new Set(Object.keys(game.album)),
      places: new Set(propertyIds.flatMap(property => propertyMemoryFeatures
        .filter(feature => game.propertyMemories?.[property]?.[feature] !== undefined)
        .map(feature => `${property}:${feature}`))),
      achievements: new Set(gameAchievements(game).filter(item => item.complete).map(achievementKey)),
    };
    const previous = seenUnlocks.current;
    seenUnlocks.current = current;
    // Cloud hydration replaces the local snapshot; it should not replay old discoveries.
    if (cloudStatus === 'loading') {
      unlockTrackingReady.current = false;
      return;
    }
    if (!previous || !unlockTrackingReady.current) {
      unlockTrackingReady.current = true;
      return;
    }

    const newScenes = sceneIds.filter(id => current.album.has(id) && !previous.album.has(id));
    const newPlaces = [...current.places].filter(id => !previous.places.has(id));
    const newAchievements = gameAchievements(game).filter(item => item.complete && !previous.achievements.has(achievementKey(item)));
    if (newAchievements.length) {
      achievementSpotlightSerial.current += 1;
      setAchievementSpotlight({ id: achievementKey(newAchievements[0]), token: achievementSpotlightSerial.current });
    }
    const events: Array<{ kind: UnlockKind; title: string; painting: Painting }> = [
      ...newScenes.map(id => ({ kind: 'album' as const, title: scenes[id].title,
        painting: { kind: 'photo-art' as const, src: albumArt[id], title: scenes[id].title, description: personalizeCatNames(game, scenes[id].text) } })),
      ...newPlaces.map(key => {
        const [property, feature] = key.split(':') as [typeof propertyIds[number], typeof propertyMemoryFeatures[number]];
        return { kind: 'place' as const, title: `${properties[property][feature]} · ${properties[property].name}`,
          painting: { kind: 'property-vignette' as const, src: placeArt[property], title: properties[property].name,
            description: `${properties[property].flowerbed} e ${properties[property].pond.toLowerCase()} em ${properties[property].name}` } };
      }),
      ...newAchievements.map(item => ({ kind: 'achievement' as const, title: item.title,
        painting: { kind: 'achievement-art' as const, src: artFor(item).revealed, title: item.title, description: item.story } })),
    ];
    if (!events.length) return;

    // Different paintings remain individually accessible even when titles match.
    const items: UnlockNoticeItem[] = events.map(event => ({ title: event.title, kinds: [event.kind], painting: event.painting }));

    audio.play('achievement');
    unlockNoticeSerial.current += 1;
    const noticeId = unlockNoticeSerial.current;
    setUnlockNotice(previous => ({ id: noticeId, items: [...(previous?.items ?? []), ...items] }));
    const currentProgress = houseProgress(game);
    const completed = currentProgress.points - currentProgress.start;
    if (newScenes.length && completed > 0) {
      setPoppingLeaf(completed - 1);
      const timeout = window.setTimeout(() => setPoppingLeaf(null), 700);
      return () => window.clearTimeout(timeout);
    }
  }, [game, cloudStatus]);

  useEffect(() => {
    if (!unlockNotice || unlockHovered || unlockFocused || unlockPainting) return;
    const timeout = window.setTimeout(() => setUnlockNotice(null), 12000);
    return () => window.clearTimeout(timeout);
  }, [unlockNotice, unlockHovered, unlockFocused, unlockPainting]);

  useEffect(() => {
    if (!achievementSpotlight) return;
    const timeout = window.setTimeout(() => setAchievementSpotlight(null), 1500);
    return () => window.clearTimeout(timeout);
  }, [achievementSpotlight]);

  useEffect(() => {
    if (!furnitureRequest) return;
    const timeout = window.setTimeout(() => setFurnitureRequest(null), 28_000);
    return () => window.clearTimeout(timeout);
  }, [furnitureRequest]);

  useEffect(() => {
    if (!audio.settings.effects || game.residents.length === 0 || tab !== 'house') return;
    let timer = 0;
    const scheduleMeow = () => {
      timer = window.setTimeout(() => {
        if (document.visibilityState === 'visible' && Math.random() < .55) {
          const cat = game.residents[Math.floor(Math.random() * game.residents.length)];
          audio.playCat(cat, Math.random() < .72 ? 'meow' : 'chirp');
        }
        scheduleMeow();
      }, 80_000 + Math.random() * 80_000);
    };
    scheduleMeow();
    return () => window.clearTimeout(timer);
  }, [audio.settings.effects, residentKey, tab]);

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
    window.scrollTo(0, 0);
    setEditing(!editing);
    setSelected(null);
    setPendingPurchase(null);
    navigateMap('all');
    setStatus('');
  }

  function navigateMap(next: HouseView) {
    setCameraReset(value => value + 1);
    setView(next);
    setInspection(null);
    setZoom(next === 'all' ? 1 : 1.85);
  }

  async function changeDecor(action: Parameters<typeof decorate>[0]) {
    if (kind !== festival()) return false;
    return festive ? decorate(action) : dispatch(action);
  }

  async function select(item: FurnitureId) {
    if (festive && !christmasItems.some(id => id === item)) return;
    const buying = !village.owned.includes(item);
    if (buying && !await dispatch({ type: 'buy', item })) return;
    if (buying) audio.play('reward');
    setInspection(null);
    setPendingPurchase(null);
    setTab('house');
    const current = findItem(village.layout, item);
    if (current) setView(slotById.get(current)?.area ?? 'all');
    setSelected(item);
    setEditing(true);
    setStatus('');
  }

  function chooseDecoration(id: FurnitureId) {
    if (village.owned.includes(id)) {
      void select(id);
    } else {
      setSelected(null);
      setStatus('');
      setPendingPurchase(id);
    }
  }

  async function place(slot: SlotId) {
    if (!selected) {
      const picked = village.layout[slot];
      if (picked) await select(picked);
      return;
    }
    await moveFurniture(selected, slot);
  }

  async function moveFurniture(item: FurnitureId, slot: SlotId) {
    const other = village.layout[slot];
    const source = findItem(village.layout, item);
    if (other) {
      if (source && source !== slot) setSwap({ item, other, slot, source });
      return;
    }
    await commitMove(item, slot);
  }

  async function commitMove(item: FurnitureId, slot: SlotId) {
    if (await changeDecor({ type: 'place', item, slot })) {
      const position = slotById.get(slot)!;
      setView(position.area);
      setStatus(`${furnitureInfo(item).name} · ${areas[position.area].name} · ${position.name}`);
      setSelected(null);
      audio.play('move');
    }
  }

  async function rotateFurniture(item: FurnitureId) {
    if (await changeDecor({ type: 'rotate', item })) {
      const angle = ((village.rotations?.[item] ?? 0) + 1) % 4 * 90;
      setSelected(item);
      setStatus(`${furnitureInfo(item).name} · ${angle}°`);
      audio.play('move');
    }
  }

  function pick(choice: MapPick) {
    if (choice.kind === 'feature') {
      if (!game.residents.length) return;
      setFurnitureRequest({ feature: choice.id, nonce: Date.now() });
      setInspection(null);
    }
    else if (choice.kind === 'area') navigateMap(choice.id);
    else if (choice.kind === 'rotate') void rotateFurniture(choice.item);
    else if (choice.kind === 'slot') void place(choice.id);
    else if (choice.kind === 'move') void moveFurniture(choice.item, choice.slot);
    else if (choice.kind === 'move-start') {
      setView('all');
      setEditing(true);
      setSelected(choice.item);
      setPendingPurchase(null);
      setStatus(`Segure e arraste ${furnitureInfo(choice.item).name.toLowerCase()} para outro lugar.`);
    }
    else inspect(choice);
  }

  async function recordFeatureVisit(feature: HouseFeatureId, cat?: CatId) {
    // Event visits must never unlock a memory for the player's saved home.
    if (fountain) {
      const resident = cat ?? game.residents[0];
      if (feature === 'pond' && resident) recordChristmas({ event: 'fountain', cat: resident });
      return;
    }
    if (festive && currentProperty(game) !== 'snow') return;
    const property = currentProperty(game);
    if (game.propertyMemories?.[property]?.[feature] !== undefined) return;
    if (await dispatch({ type: 'visit-feature', property, feature, cat })) {
      setFeedback({ at: Date.now(), text: `${properties[property][feature]} entrou no álbum. +12 moedas pela descoberta!` });
    }
  }

  async function storeSelected() {
    if (selected && await changeDecor({ type: 'store', item: selected })) {
      setStatus(`${furnitureInfo(selected).name} · no inventário`);
      setSelected(null);
    }
  }

  async function care(action: CareAction, inviteOnMap = false) {
    if (festive && 'item' in action && action.item) {
      if (!findItem(village.layout, action.item)) return;
      changeTab('house');
      setInteracting(null);
      navigateMap('all');
      setFurnitureRequest({ cat: action.cat, item: action.item, nonce: Date.now() });
      audio.playCat(action.cat, 'chirp');
      return;
    }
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
        reaction = `Convite para ${displayName} · ${furnitureInfo(action.item).name}.`;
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
    audio.playCat(cat, 'meow');
    audio.play('adopt');
    setWelcome(false);
    try { localStorage.setItem('casa-de-bigodes:welcome-seen', '1'); } catch { /* The game can continue without this flag. */ }
  }

  const screen = recap || (festive && tab === 'properties') ? 'house' : tab;
  const atHome = screen === 'house';
  const season = kind ? game[`${kind}${year}`] : undefined;
  const sent = useRef(new Set<string>());
  const recordChristmas = useCallback((event: ChristmasEvent) => {
    if (!kind || kind !== festival() || cloudStatus === 'loading' || cloudStatus === 'error') return;
    if (season?.earned?.[event.event]) return;
    if (event.event === 'music' && season?.songs?.[event.song]) return;
    const key = kind + year + ':' + (auth.user?.id ?? 'guest') + ':' + (event.event === 'music' ? event.song : event.event);
    if (sent.current.has(key)) return;
    sent.current.add(key);
    void dispatch({ type: kind, year, ...event, utcOffset: -new Date().getTimezoneOffset() })
      .finally(() => { window.setTimeout(() => sent.current.delete(key), 3000); });
  }, [auth.user?.id, cloudStatus, dispatch, kind, season, year]);
  const onObjectVisit = useCallback((item: FurnitureId, cat: CatId) => {
    const event = objectGoals[item];
    if (event) recordChristmas({ event, cat });
  }, [recordChristmas]);
  useEffect(() => {
    if (atHome && !welcome && game.residents.length && (cloudStatus === 'guest' || cloudStatus === 'saved')) {
      recordChristmas({ event: 'arrival' });
    }
  }, [atHome, welcome, game.residents.length, cloudStatus, recordChristmas]);
  useEffect(() => {
    if (kind !== 'christmas' || season?.earned?.music) return;
    const check = () => {
      const song = audio.heardSong();
      if (song) recordChristmas({ event: 'music', song });
    };
    const timer = window.setInterval(check, 350);
    return () => window.clearInterval(timer);
  }, [kind, audio.heardSong, season, recordChristmas]);
  const decorating = atHome && editing && !recap;
  const panel = atHome && !decorating && !recap && !welcome ? inspection : null;
  const inScene = welcome || !!recap || !!panel;
  const exploring = atHome && !inScene && !decorating;
  const showClockInHeader = exploring || decorating || (!!panel && !visitorOpen);
  const residents = [...game.residents].sort((a, b) => Number(b === 'nina') - Number(a === 'nina'));
  const otherCats = visitorIds.filter(id => !game.residents.includes(id) && !game.visitors.includes(id));
  const moreItems = otherCatalog.filter(id => !nextCatalogUnlocks.includes(id));
  const dialogInspection = !welcome && !recap && !atHome ? inspection : null;
  const playId = interacting ?? (dialogInspection?.kind === 'cat' && game.residents.includes(dialogInspection.id) ? dialogInspection.id : null);
  const playActivity = playId ? activityFor(playId, village.layout, Math.max(1, game.cycle),
    catWellbeing(game, playId).energy, catWellbeing(game, playId).mood) : null;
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
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <filter id="fur-edge" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0 0.11 0.33 0.56 0.76 0.91 0.98 1" />
          </feComponentTransfer>
        </filter>
      </defs>
    </svg>
    {swap && <dialog ref={swapDialog} className="swap-dialog" aria-labelledby="swap-title" onCancel={() => setSwap(null)}>
      <h2 id="swap-title">Trocar de lugar?</h2>
      <p>{furnitureInfo(swap.item).name} e {furnitureInfo(swap.other).name} vão trocar de posição.</p>
      <div>
        <button className="button" autoFocus onClick={() => setSwap(null)}>Cancelar</button>
        <button className="button button--primary" onClick={() => {
          setSwap(null);
          if (village.layout[swap.slot] === swap.other && village.layout[swap.source] === swap.item) {
            void commitMove(swap.item, swap.slot);
          }
        }}>Confirmar troca</button>
      </div>
    </dialog>}
    <div className={`app app--${screen}${exploring ? ' app--exploring' : ''}${decorating ? ' app--editing' : ''}${panel ? ' app--inspection' : ''}${visitorOpen && panel ? ' app--visitor' : ''}${welcome ? ' app--welcome' : ''}${recap ? ' app--recap' : ''}`}
      data-festival={kind ?? undefined} data-phase={day.phase} data-property={atHome ? mapProperty : undefined}
      style={atHome ? { ...landscapeStyle(mapProperty, festive), '--daylight-wash': worldBackdropAt(backdropTime) } as CSSProperties : undefined}>
      {atHome && <ChristmasGarden timestamp={now} />}
      <header className="header">
        <div className="header-inner">
          {(!atHome || decorating) && <button type="button" className="back-home" onClick={() => {
            if (decorating) toggleEditing();
            changeTab('house');
          }}><span aria-hidden="true">←</span><span>Voltar para casa</span></button>}
          {showClockInHeader && <HouseClock now={now} festive={festive && atHome} />}
          <div className="header-tools">
            {(atHome || screen === 'catalog' || screen === 'properties') && <div className="home-stats">
              {atHome && !decorating && !panel && <div className="header-home-note" role="img"
                aria-label={`Nível ${progress.level}, ${scenesDone} de ${sceneTotal} cenas${remaining ? `, faltam ${remaining}` : ', nível máximo'}`}>
                <span className="level-copy" aria-hidden="true"><strong>Nível {progress.level}</strong>
                  <small>{remaining ? `Faltam ${remaining} ${remaining === 1 ? 'cena' : 'cenas'}` : 'Nível máximo'}</small></span>
                <svg className="scene-sprig" viewBox="0 0 150 34" aria-hidden="true">
                  <path className="scene-stem" d="M3 19C30 12 52 24 80 17S124 13 147 18" />
                  {Array.from({ length: sceneTotal }, (_, index) => {
                    const step = sceneTotal > 1 ? 134 / (sceneTotal - 1) : 0;
                    const x = 8 + index * step;
                    const y = 18 + 2.2 * Math.sin(index * .9);
                    const complete = index < scenesDone;
                    const flipped = index % 2 !== 0;
                    return <g key={index} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) ${flipped ? 'scale(1 -1) rotate(-28)' : 'rotate(-28)'}`}>
                      <path className={`scene-leaf${complete ? ' is-complete' : ''}${poppingLeaf === index ? ' is-popping' : ''}`}
                        d="M0 0C2 -9 10 -12 16 -10C15 -3 8 3 0 0Z" />
                      {complete && <path className="scene-leaf-vein" d="M2 -2C6 -4 10 -6 13 -8" />}
                    </g>;
                  })}
                </svg>
              </div>}
              <div className="wallet-group">
                <Wallet coins={game.coins} announceRewards={cloudStatus !== 'loading'} />
                {decorating && <span className="wallet-layout-count">{Object.keys(village.layout).length} de {slots.length} lugares</span>}
              </div>
            </div>}
            {(atHome || screen === 'catalog' || screen === 'properties') && <HeaderDottedDivider />}
            <div className="control-ribbon">
              <WakeLockControl onEnabledChange={setWakeLockEnabled} onActivate={() => audio.play('move')} />
              <SoundControl audio={audio} />
            </div>
            {(atHome || screen === 'catalog' || screen === 'properties') && <HeaderDottedDivider />}
            <button type="button" className="account-button save-cta" onClick={() => setAccountOpen(true)} disabled={auth.status === 'loading'}
              data-dirty={saveFailed || cloudStatus === 'saving' || cloudStatus === 'error'}
              aria-label={saveFailed || cloudStatus === 'saving' || cloudStatus === 'error'
                ? 'Salvar progresso, há alterações não salvas' : auth.user ? `Sua conta, ${auth.user.displayName || auth.user.email}` : 'Salvar progresso'}
              title={saveFailed || cloudStatus === 'error' ? 'O salvamento falhou. Abra sua conta para verificar a sincronização.' : auth.user ? 'Sua conta' : 'Criar conta para salvar o progresso'}>
              {auth.user ? <span className="account-avatar" aria-hidden="true">{(auth.user.displayName || auth.user.email).trim().charAt(0).toLocaleUpperCase('pt-BR')}</span>
                : <svg className="save-progress-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 3h11l3 3v15H5z" /><path d="M8 3v6h8V4M8 21v-7h8v7" />
                </svg>}
              {!auth.user && <span className="account-full">{auth.status === 'loading' ? '…' : 'Salvar progresso'}</span>}
              {!auth.user && <span className="account-short">{auth.status === 'loading' ? '…' : 'Salvar'}</span>}
              <span className="save-ink" aria-hidden="true" />
            </button>
            <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{saveAnnouncement}</span>
          </div>
        </div>
      </header>
      {wakeLockEnabled && <WakeLockChase cats={game.residents.map(id => catAppearance(game, id))} />}
    {unlockNotice && <aside className="unlock-notice" aria-label="Novas descobertas"
      onMouseEnter={() => setUnlockHovered(true)} onMouseLeave={() => setUnlockHovered(false)}
      onFocus={() => setUnlockFocused(true)} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setUnlockFocused(false);
      }}>
      <div className="unlock-notice-copy">
        <span className="sr-only" role="status">{unlockNotice.items.map(item => `${unlockKindLabels[item.kinds[0]]}: ${item.title}`).join('. ')}</span>
        <span className="unlock-notice-heading">{unlockNotice.items.length > 1 ? 'Novas histórias no caderno' : unlockNotice.items[0].kinds.length > 1
          ? 'Conquista e lembrança' : unlockNotice.items[0].kinds[0] === 'achievement'
            ? 'Conquista desbloqueada' : unlockNotice.items[0].kinds[0] === 'place' ? 'Lugar descoberto' : 'Lembrança guardada'}</span>
        <ul>{unlockNotice.items.map((item, index) => <li key={`${item.painting.src}:${index}`}>
          <button type="button" className="unlock-notice-open" aria-haspopup="dialog"
            aria-label={`Ver foto: ${item.title}`} onClick={() => setUnlockPainting(item.painting)}>
            <img src={item.painting.src} alt="" />
            <span className="unlock-notice-details">
              <span className="unlock-notice-kinds">{item.kinds.map(kind => <span key={kind}>{unlockKindLabels[kind]}</span>)}</span>
              <strong>{item.title}</strong>
              <span className="unlock-notice-action">Ver foto <span aria-hidden="true">→</span></span>
            </span>
          </button>
        </li>)}</ul>
      </div>
      <button type="button" className="unlock-notice-close" aria-label="Fechar aviso" onClick={() => {
        setUnlockNotice(null); setUnlockHovered(false); setUnlockFocused(false);
      }}>×</button>
    </aside>}
    {unlockPainting && <AlbumPreview painting={unlockPainting} onClose={() => setUnlockPainting(null)} />}

      <main className={atHome ? 'main--home' : 'main--collection'}>
        {saveFailed && <p role="alert" className="save-warning">O navegador bloqueou o salvamento. O progresso desta sessão pode se perder ao fechar a aba.</p>}
        {atHome ? <>
          <div className="home-layout">
            {exploring && <aside className="home-left-rail" aria-label="Menu da casa">
              <nav className="home-nav" aria-label="Navegação da casa">
                <button type="button" aria-current="page" onClick={() => navigateMap('all')}><Icon name="home" />Casa</button>
                <button type="button" onClick={() => setFriendsOpen(true)}><Icon name="paw" />Visitas</button>
                {event ? <button type="button" aria-label={`Visitar o quintal d${event.article} ${event.name}`} onClick={() => navigateMap('garden')}><Icon name="map" /> {event.short}</button>
                  : <button type="button" aria-label="Mapas e propriedades" onClick={() => changeTab('properties')}><Icon name="map" />Mapas</button>}
                <button type="button" onClick={() => changeTab('album')}><Icon name="album" />Álbum</button>
                <button type="button" onClick={() => changeTab('litter')}><Icon name="heart" />Ninhada</button>
                <button type="button" className="nav-games" onClick={() => changeTab('minigames')}><Icon name="game" />Jogos</button>
              </nav>
              {waiting && <button className="door-prompt" onClick={() => inspect({ kind: 'cat', id: waiting })}>
                <span className="door-portrait"><Sprite id={waiting} /></span>
                <span>{catName(game, waiting)} está à porta.</span><strong>Atender →</strong>
              </button>}
            </aside>}
            <section className="world-panel" id="room" aria-label={event?.name ?? 'Mapa da casa'}>
              <HouseMap festive={festive} key={kind ?? mapProperty} game={village} view={recap || welcome ? 'all' : view} zoom={recap || welcome ? 1 : zoom} cameraReset={cameraReset}
                editing={decorating} selected={decorating ? selected : null} request={furnitureRequest}
                now={showClockInHeader ? undefined : now}
                assistant={exploring && !wakeLockEnabled ? <MeiAssistant /> : undefined}
                onView={navigateMap} onZoom={setZoom} onPick={pick} onRoom={updateRoom} onFeatureVisit={recordFeatureVisit} onObjectVisit={onObjectVisit}
                onDecorate={toggleEditing} />
            </section>
            {!inScene && !decorating && <div className="home-summary">
              {event ? <section className="exploration-wish" aria-label={event.name}>
                <div className="exploration-wish-mark" aria-hidden="true"><Sprite id="canela" /></div>
                <div className="exploration-wish-copy">
                  <strong>{event.name}</strong>
                  <span>Festa até {deadline}</span>
                </div>
                {fountain && !!game.residents.length && !season?.earned?.fountain &&
                  <button type="button" onClick={() => pick({ kind: 'feature', id: 'pond' })}>{kind === 'newYear' ? 'Fazer pedido' : 'Visitar fonte'}</button>}
              </section> : explorationWish(game) && (() => {
                const wish = explorationWish(game)!;
                return <section className="exploration-wish" aria-label="Pedido de exploração">
                  <div className="exploration-wish-mark" aria-hidden="true"><Sprite id={catAppearance(game, wish.cat)} /></div>
                  <div className="exploration-wish-copy">
                    <strong>Um pedido de {catName(game, wish.cat)}</strong>
                    <span>Quer conhecer {properties[wish.property][wish.feature].toLowerCase()}.</span>
                  </div>
                  <button type="button" onClick={() => setFurnitureRequest({ feature: wish.feature, cat: wish.cat, nonce: Date.now() })}>
                    Ajudar <span aria-hidden="true">→</span>
                  </button>
                </section>;
              })()}
              <details className="home-notebook" open={notebookExpanded} onToggle={event => setNotebookExpanded(event.currentTarget.open)}>
                <summary className="home-notebook-toggle"><span>✦ Caderno de conquistas</span>
                  <small>{gameAchievements(game).filter(item => item.complete).length} de {gameAchievements(game).length}</small>
                  <span className="home-notebook-chevron" aria-hidden="true">⌄</span></summary>
                <div className="home-notebook-content">
                  <HomeAchievementCarousel game={game} onOpen={() => changeTab('album')}
                    spotlightId={achievementSpotlight?.id} spotlightToken={achievementSpotlight?.token} />
                </div>
              </details>
              <button type="button" className="home-residents-link" onClick={() => changeTab('cats')}>
                <Icon name="paw" /><span>Quem mora aqui</span><small>{game.residents.length} gatos</small>
              </button>
            </div>}
            {panel && <HomeContextPanel inspection={panel} game={village} now={now} feedback={playId ? '' : feedback?.text ?? ''}
              skillGain={skillGain} onClose={() => { setInspection(null); window.scrollTo(0, 0); }} onSelect={select} onInteract={openPlay}
              onAlbum={() => changeTab('album')} onCare={action => void care(action, true)} onAdopt={adopt} />}
          </div>

          {decorating ? <section className="edit-dock" aria-label="Objetos do lar">
            <header className="edit-dock-heading">
              <div><h2>{event ? `Decorar ${event.article} ${event.name}` : 'Decorar a casa'}</h2><p>{event ? 'Coleção gratuita até ' + deadline + '. A decoração fica neste dispositivo.' : 'Escolha um objeto e toque no lugar onde quer colocá-lo.'}</p></div>
              <button type="button" className="button button--quiet edit-catalog-button" onClick={() => changeTab('catalog')}>
                <Icon name="box" /><span><span className="edit-catalog-verb">Explorar </span>catálogo</span>
              </button>
            </header>
            <DecorationInventory items={dockItems} game={village} selected={selected} showUnlocks={nextCatalogUnlocks.length > 0}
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
              {selected && selectedSlot && <button className="text-button" onClick={() => void rotateFurniture(selected)}>Girar 90°</button>}
              {selectedSlot && <button className="text-button" onClick={storeSelected}>Guardar objeto</button>}
              {selected && <button className="text-button" onClick={() => { setSelected(null); setStatus(''); }}>Cancelar seleção</button>}
            </div>}
          </section> : panel?.kind === 'cat' && !visitorOpen && skillGain === undefined && <nav className="cat-switcher" aria-label="Escolher morador">
            {residents.map(id => <button key={id} aria-pressed={panel.id === id} onClick={() => inspect({ kind: 'cat', id })}>{catName(game, id)}</button>)}
          </nav>}
        </> : screen === 'litter' ? <LitterPage game={game} onAction={dispatch} /> : screen === 'properties' ? <PropertyShop game={game} onMove={async (id, buying) => {
          const result = await dispatch({ type: buying ? 'buy-property' : 'move-home', id });
          if (!result) return false;
          setRooms({});
          setFeedback(null);
          navigateMap('all');
          changeTab('house');
          audio.play('adopt');
          return true;
        }} /> : screen === 'catalog' ? <>
          <header className="catalog-heading">
            <h1>{event ? 'Coleção ' + event.collection : 'Um cantinho a mais'}</h1>
            {event ? <p>Oito objetos gratuitos até {deadline}.</p> : <details className="catalog-filters">
              <summary>Filtrar objetos{filter === 'all' ? '' : filter === 'owned' ? ' · Meus objetos' : ' · Loja'}</summary>
              <div className="filters" aria-label="Filtrar objetos">
                <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Todos</button>
                <button aria-pressed={filter === 'owned'} onClick={() => setFilter('owned')}>Meus objetos</button>
                <button aria-pressed={filter === 'shop'} onClick={() => setFilter('shop')}>Loja</button>
              </div>
            </details>}
          </header>
          {primaryCatalog.length > 0 && <div className="catalog-grid">{primaryCatalog.map((id, index) => <FurnitureCard
            key={id} id={id} featured={index === 0} game={village} onClick={() => inspect({ kind: 'item', id })} />)}</div>}
          {nextCatalogUnlocks.length > 0 && <section className="catalog-unlocks">
            <h2>Chegam no nível {progress.level + 1}</h2>
            <div>{nextCatalogUnlocks.map(id => <button key={id} onClick={() => inspect({ kind: 'item', id })}>{furnitureInfo(id).name}</button>)}</div>
          </section>}
          {catalogItems.length === 0 && <p>{filter === 'owned' ? 'Você ainda não tem objetos.' : 'Você já tem todos os objetos do catálogo.'}</p>}
          {moreItems.length > 0 && <details className="more-content" open={primaryCatalog.length === 0 || undefined}>
            <summary>Mais objetos do catálogo</summary>
            <div className="catalog-grid">{moreItems.map(id => <FurnitureCard key={id} id={id} game={village} onClick={() => inspect({ kind: 'item', id })} />)}</div>
          </details>}
        </> : screen === 'cats' ? <>
          <div className="collection-heading"><h1>Quem mora aqui</h1></div>
          <div className="cat-collection">{[...residents, ...game.visitors].map(id => {
            const resident = game.residents.includes(id);
            return <article className={`collection-card arch${resident ? '' : ' collection-card--visitor'}`} key={id}>
              <div className="collection-art" data-tone={cats[catAppearance(game, id)].color}><Sprite id={catAppearance(game, id)} /></div>
              <h2>{catName(game, id)}</h2><span className="rarity-pill" data-rarity={cats[id].rarity.toLowerCase()}>{cats[id].rarity}</span>
              <p>{resident ? catRoom(game, id, rooms[id]) : 'Esperando à porta'}</p>
              {resident && <CatWellbeingStatus game={game} cat={id} compact />}
              <button className={`button ${resident ? 'button--primary' : 'button--outline'}`} onClick={() => openResident(id)}
                aria-label={`${resident ? 'Visitar' : 'Atender'} ${catName(game, id)}`}>{resident ? 'Visitar' : 'Atender'}</button>
            </article>;
          })}</div>
          {otherCats.length > 0 && <details className="more-content cat-notes"><summary>Bilhetes dos visitantes</summary>
            <div className="visitor-card-grid">{otherCats.map(id => {
              const steps = visitorUnlockSteps(game, id);
              const done = steps.filter(step => step.done).length;
              const next = steps.find(step => !step.done);
              return <button key={id} className="visitor-card" onClick={() => inspect({ kind: 'cat', id })}>
                <span className="portrait" data-tone={cats[id].color}><Sprite id={id} /></span>
                <span className="visitor-card-copy"><strong>{catName(game, id)}</strong><span className="visitor-rarity">{cats[id].rarity} · {done}/{steps.length} pistas cumpridas</span>
                  <span className="visitor-next-step">{next ? `Próxima pista: ${next.label}` : `Pegadas: ${game.lureProgress[id] ?? 0}/3 voltas`}</span>
                  <span className="visitor-verse">“{visitors[id].verse[0]}”</span></span><Icon name="arrow" />
              </button>;
            })}</div>
          </details>}
        </> : screen === 'minigames' ? <>
          <MiniGamesPage playSound={audio.playArcade} user={auth.user} />
        </> : <>
          <div className="collection-heading album-heading"><h1>Conquistas e lembranças</h1>
            <p>{progress.next ? `${progress.points - progress.start} de ${progress.next - progress.start} cenas guardadas neste nível`
              : `${countAlbumScenes(game)} de ${sceneIds.length} cenas de convivência guardadas`}</p>
          </div>
          <Album game={game} />
        </>}
      </main>
    </div>
    {playId && !recap && <CatPlayDialog key={playId} id={playId} area={playArea} game={village} now={now} feedback={feedback?.text ?? ''}
      reactionKey={feedback?.at} onCare={care} onClose={() => interacting ? setInteracting(null) : setInspection(null)}
      onHome={() => { changeTab('house'); navigateMap('all'); }} />}
    {!playId && dialogInspection && <Inspector key={`${dialogInspection.kind}-${dialogInspection.id}`} inspection={dialogInspection} game={village} now={now}
      feedback={feedback?.text ?? ''} reactionKey={feedback?.at}
      onClose={() => setInspection(null)} onSelect={select} onCare={action => void care(action, true)} onAdopt={adopt} />}
    {recap && <RecapDialog recap={recap} game={game} onClose={() => { changeTab('house'); setEditing(false); navigateMap('all'); void dispatch({ type: 'dismiss-recap' }); }}
      onCat={(id, gain) => { openResident(id, gain); void dispatch({ type: 'dismiss-recap' }); }} />}
    {gift && auth.user && !welcome && !recap && levelUp === null && !accountOpen && !dialogInspection &&
      <GiftDialog amount={gift.amount} onClose={dismissGift} />}
    {levelUp !== null && !recap && !welcome && <LevelUpDialog level={levelUp} onClose={() => setLevelUp(null)}
      onCatalog={() => { setLevelUp(null); setFilter('shop'); changeTab('catalog'); }} />}
    {welcome && <WelcomeDialog onEnter={(cat, appearance, name) => void startHome(cat, appearance, name)} onLogin={() => setAccountOpen(true)} />}
    <AuthDialog open={accountOpen} required={false} auth={auth} cloudError={cloudError} onClose={() => setAccountOpen(false)} />
    <FriendVisitsDialog open={friendsOpen} user={auth.user} onLogin={() => setAccountOpen(true)} onClose={() => setFriendsOpen(false)} />
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
