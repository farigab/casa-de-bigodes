import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Sprite } from './Art.tsx';
import { bondHints, cats, furniture, furnitureIds, scenes, type CatId } from './catalog.ts';
import { affectionProgress, careWait, catProgress, findItem, knownFavorites, memoryFor, type CareAction, type GameState } from './game.ts';
import type { AreaId } from './house.ts';
import './catPlay.css';

const CatPlayScene = lazy(() => import('./CatPlayScene.tsx').then(module => ({ default: module.CatPlayScene })));

function Meter({ progress, label }: { progress: ReturnType<typeof catProgress>; label: string }) {
  const { next, start, points } = progress;
  return <progress className="progress-bar" aria-label={label} value={next ? points - start : 1} max={next ? next - start : 1} />;
}

type Props = {
  id: CatId;
  area: AreaId;
  game: GameState;
  now: number;
  feedback: string;
  reactionKey?: number;
  onCare: (action: CareAction) => void;
  onClose: () => void;
  onHome: () => void;
};

export function CatPlayDialog({ id, area, game, now, feedback, reactionKey, onCare, onClose, onHome }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const objectsRef = useRef<HTMLElement>(null);
  const [immersive, setImmersive] = useState(false);
  const [objectsOpen, setObjectsOpen] = useState(false);
  const [sceneArea] = useState(area);
  const cat = cats[id];
  const bond = affectionProgress(game, id);
  const xp = catProgress(game.attributes[id] ?? 1);
  const favorites = knownFavorites(game, id);
  const available = furnitureIds.filter(item => findItem(game.layout, item));
  const wait = Math.ceil(careWait(game, id, now) / 1000);
  const remaining = bond.next ? bond.next - bond.points : 0;
  const bonus = Math.floor((xp.level - 1) / 2);
  const memoryId = memoryFor(id);
  const memoryRecorded = game.album[memoryId] !== undefined;
  const bondReward = bond.level === 3 ? 'registrar uma cena especial' : 'revelar um favorito';

  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => {
    if (objectsOpen) objectsRef.current?.scrollIntoView({ block: 'nearest' });
  }, [objectsOpen]);

  function changeMode() {
    setObjectsOpen(false);
    setImmersive(value => !value);
    if (ref.current) ref.current.scrollTop = 0;
  }

  return <dialog ref={ref} className={`play-dialog${immersive ? ' play-dialog--immersive' : ''}`} aria-labelledby="play-title"
    onCancel={event => { event.preventDefault(); if (immersive) changeMode(); else onClose(); }}>
    <div className="play-layout">
      <header className="play-heading">
        <h2 id="play-title">Hora da brincadeira</h2>
        {immersive && <button type="button" className="play-home" onClick={onHome}>← <span>Voltar para casa</span></button>}
        <button type="button" className="play-mode" aria-label={immersive ? 'Voltar ao painel' : 'Modo imersivo'} onClick={changeMode}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {immersive ? <path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4" /> : <path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5" />}
          </svg>
          <span>{immersive ? 'Voltar ao painel' : 'Modo imersivo'}</span>
        </button>
      </header>
      {!immersive && <button type="button" className="play-close" aria-label="Fechar brincadeira" onClick={onClose} autoFocus>×</button>}
      <div className="play-scene">
        <Suspense fallback={<p className="cat-play-loading" role="status">Montando o cantinho da brincadeira…</p>}>
          <CatPlayScene id={id} area={sceneArea} canPlay={wait === 0} onCatch={() => onCare({ type: 'care', cat: id, activity: 'play' })} />
        </Suspense>
        {feedback && <span className="profile-reaction" aria-hidden="true" key={reactionKey}>{feedback.startsWith('♥') ? '♥' : '✦'}</span>}
      </div>
      <div className="play-cat">
        <h3>{cat.name}</h3><p>{cat.breed} · {cat.trait}</p>
      </div>
      <div className="play-progress">
        <blockquote className="play-advice">“{bond.level < 3 ? bondHints[id][bond.level - 1] : cat.advice}”</blockquote>
        <section className="play-meter play-meter--bond" aria-label={`Afeto de ${cat.name}`}>
          <div><strong>Afeto · nível {bond.level}</strong><span>{bond.next ? `${bond.points} de ${bond.next}` : 'Nível máximo'}</span></div>
          <Meter progress={bond} label={`Progresso do afeto de ${cat.name}`} />
          <p>{remaining ? `${remaining === 1 ? 'Falta 1 ponto' : `Faltam ${remaining} pontos`} para ${bondReward}.` : 'Vínculo no nível máximo.'}</p>
        </section>
        <section className="play-meter" aria-label={cat.attribute}>
          <div><strong>{cat.attribute} · nível {xp.level}</strong><span>{xp.next ? `${xp.points} / ${xp.next} XP` : 'Nível máximo'}</span></div>
          <Meter progress={xp} label={`Progresso em ${cat.attribute}`} />
          <p>{bonus ? `+${bonus} ${bonus === 1 ? 'moeda' : 'moedas'} por atividade com um objeto favorito.`
            : 'Objetos favoritos rendem moedas extras a partir do nível 3.'}</p>
        </section>
        {favorites.length > 0 && <div className="favorite-list" aria-label="Favoritos revelados">
          {favorites.map(item => <span key={item}><Sprite id={item} />{furniture[item].name}</span>)}
        </div>}
        {!bond.next && <button className="button button--quiet memory-button" disabled={memoryRecorded}
          onClick={() => onCare({ type: 'care', cat: id, activity: 'memory' })}>
          {memoryRecorded ? 'Cena no álbum' : `Registrar ${scenes[memoryId].title.toLowerCase()}`}
        </button>}
        {feedback && <p role="status" className="play-feedback">{feedback}</p>}
      </div>
      <div className="play-actions">
        {wait > 0 && <p className="play-wait">Disponível novamente em {wait} s.</p>}
        <button type="button" className="button button--primary" disabled={wait > 0}
          onClick={() => onCare({ type: 'care', cat: id, activity: 'pet' })}>
          Fazer carinho · {bond.next ? '+3 afeto' : '+1 XP'}
        </button>
        {available.length > 0 && <button type="button" className="button button--outline play-object-toggle" aria-expanded={objectsOpen}
          aria-controls="play-objects" onClick={() => setObjectsOpen(value => !value)}>
          {objectsOpen ? 'Ocultar objetos' : 'Apresentar um objeto'}
        </button>}
      </div>
      {available.length > 0 && <section ref={objectsRef} id="play-objects" className="play-objects" data-open={objectsOpen} aria-labelledby="play-objects-title">
        <h3 id="play-objects-title">Apresentar um objeto da casa</h3>
        <div className="play-object-list">
          {available.map(item => {
            const favorite = favorites.includes(item);
            return <button key={item} type="button" disabled={wait > 0}
              onClick={() => onCare(favorite ? { type: 'care', cat: id, item, activity: 'practice' }
                : { type: 'care', cat: id, item, activity: 'explore' })}>
              <span className="play-object-art" data-tone={furniture[item].color}><Sprite id={item} /></span>
              <span>{furniture[item].name}{favorite && <small>Favorito</small>}</span>
            </button>;
          })}
        </div>
      </section>}
    </div>
  </dialog>;
}
