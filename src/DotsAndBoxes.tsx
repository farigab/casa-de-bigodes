import { useEffect, useState } from 'react';
import { api, type DotsRoom } from './api.ts';
import type { Account } from './api.ts';
import './dotsAndBoxes.css';
import dotsArt from './assets/dots-and-boxes-watercolor.jpg';

export function DotsAndBoxes({ user }: { user: Account | null }) {
  const [room, setRoom] = useState<DotsRoom | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Crie uma sala e compartilhe o código com outra pessoa.');
  const [scores, setScores] = useState([0, 0]);

  useEffect(() => {
    if (!room || room.status === 'finished') return;
    const timer = window.setInterval(() => void api.getDotsRoom(room.code).then(next => {
      setRoom(next); setScores([next.boxes.filter(owner => owner === 0).length, next.boxes.filter(owner => owner === 1).length]);
      if (next.status === 'playing') setMessage('Partida em andamento.');
    }).catch(() => setMessage('Reconectando à sala…')), 1200);
    return () => window.clearInterval(timer);
  }, [room?.code, room?.status]);

  async function action(run: () => Promise<DotsRoom>) {
    setBusy(true);
    try { const next = await run(); setRoom(next); setScores([next.boxes.filter(owner => owner === 0).length, next.boxes.filter(owner => owner === 1).length]);
      setMessage(next.status === 'waiting' ? 'Sala criada. Envie o código para seu oponente.' : 'Partida em andamento.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Não foi possível conectar à sala.'); }
    finally { setBusy(false); }
  }

  async function play(orientation: 'horizontal' | 'vertical', index: number) {
    if (!room || busy || room.status !== 'playing' || room.turn !== room.player) return;
    setBusy(true);
    try { const next = await api.moveDots(room.code, orientation, index); setRoom(next); setScores([next.boxes.filter(owner => owner === 0).length, next.boxes.filter(owner => owner === 1).length]); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Jogada não registrada.'); }
    finally { setBusy(false); }
  }

  const board = room ? <div className="dots-board" role="group" aria-label="Tabuleiro de Dots and Boxes">
    {Array.from({ length: 49 }, (_, cell) => {
      const row = Math.floor(cell / 7), col = cell % 7;
      if (row % 2 === 0 && col % 2 === 0) return <span className="dots-dot" key={cell} style={{ gridRow: row + 1, gridColumn: col + 1 }} />;
      if (row % 2 === 1 && col % 2 === 1) {
        const owner = room.boxes[(Math.floor(row / 2) * 3) + Math.floor(col / 2)];
        return <span className={`dots-box${owner >= 0 ? ` dots-box--${owner}` : ''}`} key={cell} style={{ gridRow: row + 1, gridColumn: col + 1 }} aria-hidden="true">{owner >= 0 ? (owner === room.player ? '♥' : '✦') : ''}</span>;
      }
      const horizontal = row % 2 === 0;
      const index = horizontal ? (row / 2) * 3 + Math.floor(col / 2) : Math.floor(row / 2) * 4 + Math.floor(col / 2);
      const filled = horizontal ? room.horizontal[index] : room.vertical[index];
      const owner = horizontal ? room.horizontalOwner?.[index] : room.verticalOwner?.[index];
      const ownerClass = owner === 0 || owner === 1 ? ` dots-edge--player-${owner}` : '';
      return <button key={cell} type="button" className={`dots-edge dots-edge--${horizontal ? 'h' : 'v'}${filled ? ` is-filled${ownerClass}` : ''}`}
        style={{ gridRow: row + 1, gridColumn: col + 1 }} disabled={filled || busy || room.status !== 'playing' || room.turn !== room.player}
        aria-label={`${horizontal ? 'Linha horizontal' : 'Linha vertical'} ${index + 1}${filled ? ', marcada' : ''}`}
        onClick={() => void play(horizontal ? 'horizontal' : 'vertical', index)} />;
    })}
  </div> : null;

  return <section className="dots-game" aria-labelledby="dots-title">
    <header className="dots-heading"><div><p className="dots-eyebrow">✦ Jogo online · 2 jogadores</p><h2 id="dots-title">Dots and Boxes</h2><p>Trace linhas, feche quadrados e marque pontos. Um jogo tranquilo para desafiar alguém de quem você gosta.</p></div>
      {room && <button className="dots-secondary" onClick={() => { setRoom(null); setMessage('Crie uma sala e compartilhe o código com outra pessoa.'); }}>Sair da sala</button>}</header>
    {!room ? <div className="dots-lobby-layout">
      <img className="dots-art" src={dotsArt} alt="Dois gatos jogam pontos e quadrados à mesa, em uma casa iluminada." />
      <div className="dots-lobby-column">
        {!user ? <div className="dots-panel dots-account-note"><p>Entre na sua conta para criar uma sala ou aceitar um convite.</p></div> : <div className="dots-panel dots-lobby">
          <button type="button" className="dots-primary" disabled={busy} onClick={() => void action(() => api.createDotsRoom())}>Criar sala</button>
          <span className="dots-or">ou entre com um código</span>
          <form onSubmit={event => { event.preventDefault(); if (code.trim()) void action(() => api.joinDotsRoom(code.trim())); }}>
            <label htmlFor="dots-code">Código da sala</label><div><input id="dots-code" maxLength={6} value={code} onChange={event => setCode(event.target.value.toUpperCase().replace(/[^A-Z2-9]/g, ''))} placeholder="ABCDEF" />
              <button className="dots-primary" disabled={busy || code.trim().length !== 6}>Entrar</button></div>
          </form>
        </div>}
        <p className="dots-status" role="status">{message}</p>
      </div>
    </div> : <div className="dots-match"><div className="dots-match-head"><div><span>Código da sala</span><strong>{room.code}</strong></div><p role="status">{room.status === 'waiting' ? 'Aguardando oponente…' : room.status === 'finished' ? scores[room.player] === scores[1-room.player] ? 'Empate!' : scores[room.player] > scores[1-room.player] ? 'Você venceu!' : 'Seu oponente venceu!' : room.turn === room.player ? 'Sua vez' : 'Vez do oponente'}</p></div>
      {board}<div className="dots-score"><span className={room.status === 'playing' && room.turn === room.player ? 'is-turn' : ''}>Você <b>{scores[room.player]}</b></span><span className={room.status === 'playing' && room.turn !== room.player ? 'is-turn dots-score--terracotta' : ''}>Oponente <b>{scores[1-room.player]}</b></span></div>
      <p className="dots-status" role="status">{message}</p>
    </div>}
  </section>;
}
