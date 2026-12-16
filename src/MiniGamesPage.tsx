import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { TankMiniGame, TankPreview } from './TankMiniGame.tsx';
import type { ArcadeEffect } from './useAudio.ts';
import type { Account } from './api.ts';
import { DotsAndBoxes } from './DotsAndBoxes.tsx';
import './arcadeLibrary.css';

const games = [
  { id: 'meow-city', title: 'Meow City', genre: 'Ação', art: 'Um gato de lenço vermelho conduz um carrinho de latão pelo pátio da águia.', description: 'Defenda a águia, atravesse as linhas de ratos e conclua as duas fases.' },
  { id: 'dots', title: 'Dots and Boxes', genre: 'Online · estratégia', art: 'Duas patas emolduram uma partida de pontos e quadrados a lápis.', description: 'Desafie alguém online: desenhe as linhas, feche quadrados e marque pontos.' },
  { id: 'garden', title: 'Horta Secreta', genre: 'Quebra-cabeça', art: 'Um gato de pelo claro segue uma borboleta entre os canteiros da horta.', description: 'Organize os canteiros e abra caminho para a colheita.' },
  { id: 'rooftops', title: 'Salto no Telhado', genre: 'Plataforma', art: 'Um gato de pelo escuro salta entre telhados ao entardecer.', description: 'Pule de telhado em telhado enquanto a cidade dorme.' },
  { id: 'fishing', title: 'Pescaria Lunar', genre: 'Precisão', art: 'Um gato pesca em um lago iluminado pela lua e por vaga-lumes.', description: 'Acerte o momento da fisgada sob a luz da lua.' },
] as const;

export function MiniGamesPage({ playSound, user }: { playSound: (effect: ArcadeEffect) => void; user: Account | null }) {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const entries = useRef<(HTMLButtonElement | null)[]>([]);
  const returning = useRef(false);
  const game = games[selected];
  const available = game.id === 'meow-city' || game.id === 'dots';

  useEffect(() => {
    if (!playing && returning.current) {
      entries.current[selected]?.focus();
      returning.current = false;
    }
  }, [playing, selected]);

  function launch(index = selected) {
    if (games[index].id !== 'meow-city' && games[index].id !== 'dots') return;
    setSelected(index);
    playSound('stage');
    setPlaying(true);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight': next = (index + 1) % games.length; break;
      case 'ArrowUp':
      case 'ArrowLeft': next = (index + games.length - 1) % games.length; break;
      case 'Home': next = 0; break;
      case 'End': next = games.length - 1; break;
      case 'Enter':
        event.preventDefault();
        if (!event.repeat) launch(index);
        return;
      default: return;
    }
    event.preventDefault();
    entries.current[next]?.focus();
  }

  if (playing && game.id === 'meow-city') return <TankMiniGame playSound={playSound} onExit={() => {
    returning.current = true;
    setPlaying(false);
  }} />;

  if (playing && game.id === 'dots') return <><button type="button" className="text-button" onClick={() => { returning.current = true; setPlaying(false); }}>← Biblioteca de jogos</button><DotsAndBoxes user={user} /></>;

  return <section className="arcade-library" aria-labelledby="arcade-title">
    <h1 id="arcade-title">Jogos</h1>
    <div className="arcade-console">
      <ul className="arcade-games" aria-label="Biblioteca de jogos">
        {games.map((entry, index) => <li key={entry.id}>
          <button type="button" ref={element => { entries.current[index] = element; }}
            tabIndex={index === selected ? 0 : -1} aria-current={index === selected ? 'true' : undefined}
            onFocus={() => setSelected(index)} onClick={() => setSelected(index)}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(index); }}
            onKeyDown={event => navigate(event, index)}>
            <span className="arcade-thumbnail" data-art={entry.id} aria-hidden="true" />
            <span><strong>{entry.title}</strong><small>{entry.genre}</small></span>
            <span className="arcade-cursor" aria-hidden="true">▶</span>
          </button>
        </li>)}
      </ul>
      <div className="arcade-detail">
        <div className="arcade-screen">
          <div className="arcade-cover" data-art={game.id} role="img" aria-label={game.art} />
          {game.id === 'meow-city' && <div className="arcade-gameplay-preview"><TankPreview /></div>}
        </div>
        <div className="arcade-info">
          <div aria-live="polite"><h2>{game.title}</h2><p>{game.description}</p></div>
          {available ? <button type="button" className="arcade-launch" onClick={() => launch()}>Jogar <span aria-hidden="true">▶</span></button>
            : <span className="arcade-upcoming">Em breve</span>}
        </div>
      </div>
    </div>
  </section>;
}
