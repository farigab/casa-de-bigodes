import { useState } from 'react';
import { HouseMap } from './HouseMap.tsx';
import { houseProgress, residentLimit, type GameState } from './game.ts';
import type { HouseView } from './house.ts';
import { currentProperty, ownsProperty, properties, propertyIds, propertyLayout, type PropertyId } from './properties.ts';
import { exclusiveTracksForProperty } from './music.ts';
import { landscapeStyle } from './landscapes.ts';
import './properties.css';

const noop = () => {};
const format = (coins: number) => coins.toLocaleString('pt-BR');

export function PropertyShop({ game, onMove }: {
  game: GameState; onMove: (id: PropertyId, buying: boolean) => Promise<boolean>;
}) {
  const current = currentProperty(game);
  const [id, select] = useState<PropertyId>(() => propertyIds.find(key => !ownsProperty(game, key)) ?? current);
  const [view, setView] = useState<HouseView>('all');
  const [zoom, setZoom] = useState(1);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const owned = ownsProperty(game, id);
  const place = properties[id];
  const exclusiveTracks = exclusiveTracksForProperty(id);
  const missing = place.price - game.coins;
  const locked = houseProgress(game).level < place.level;
  const preview = { ...game, property: id, layout: propertyLayout(game, id), residents: [] };
  const capacity = residentLimit(game);
  function focus(area: HouseView) {
    setView(area);
    setZoom(area === 'all' ? 1 : 1.85);
  }
  async function enter() {
    if (!owned && !confirm) { setConfirm(true); return; }
    setPending(true);
    try {
      if (!await onMove(id, !owned)) setError(true);
    } catch { setError(true); }
    finally { setPending(false); setConfirm(false); }
  }
  return <section className="estates" aria-labelledby="estate-title">
    <header className="collection-heading">
      <h1 id="estate-title">Propriedades</h1>
      <p>Seus gatos e móveis vão com você. Cada mapa guarda a própria decoração.</p>
    </header>
    <div className="estate-grid">
      <div className="estate-list" role="group" aria-label="Escolher mapa">
        {propertyIds.map(key => {
          const property = properties[key];
          return <button type="button" key={key} disabled={pending} aria-pressed={key === id}
            onClick={() => { select(key); setConfirm(false); setError(false); focus('all'); }}>
            <i style={{ background: property.color }} />
            <span>{property.name}<small>{key === current ? 'Moradia atual' : ownsProperty(game, key) ? 'Adquirida' :
              `Nível ${property.level} · ${format(property.price)} moedas`}</small></span>
          </button>;
        })}
      </div>
      <div className="estate-view" data-property={id} style={landscapeStyle(id)}>
        <div className="estate-map" aria-label={`Prévia de ${place.name}`}>
          <HouseMap key={id} game={preview} view={view} zoom={zoom} preview editing={false}
            selected={null} request={null} now={game.processedAt}
            onZoom={setZoom} onPick={noop} onView={focus} onRoom={noop} />
        </div>
        <div className="estate-info" aria-live="polite">
          <h2>{place.name}</h2>
          {exclusiveTracks.length > 0 && <div className="estate-music" aria-label={`${exclusiveTracks.length} ${exclusiveTracks.length === 1 ? 'faixa exclusiva' : 'faixas exclusivas'} do mapa ${place.name}`}>
            <span className="estate-music-art-stack" aria-hidden="true">
              {exclusiveTracks.slice(0, 3).map(track => <img key={track.src} className="estate-music-cover" src={track.cover} alt="" />)}
              <span className="estate-music-count">{exclusiveTracks.length}</span>
            </span>
            <span className="estate-music-copy">
              <small>Trilha exclusiva</small>
              <strong>{exclusiveTracks.length} {exclusiveTracks.length === 1 ? 'faixa' : 'faixas'} do mapa</strong>
              <span className="estate-music-titles">
                {exclusiveTracks.map(track => <span key={track.src}><i aria-hidden="true">♫</i>{track.title}</span>)}
              </span>
              <span className={owned ? 'estate-music-status is-unlocked' : 'estate-music-status'}>
                <i aria-hidden="true">{owned ? '✓' : '＋'}</i>{owned
                  ? exclusiveTracks.length === 1 ? 'Desbloqueada' : 'Desbloqueadas'
                  : exclusiveTracks.length === 1 ? 'Liberada na compra' : 'Liberadas na compra'}
              </span>
            </span>
          </div>}
          {place.bonus > 0 && <p>+{place.bonus}% nas moedas das atividades automáticas enquanto morar aqui.
            {!owned && capacity < 8 && ' A compra libera mais uma vaga permanente.'}</p>}
          <p>{place.flowerbed} e {place.pond.toLowerCase()} · {game.residents.length} de {capacity} vagas ocupadas</p>
          {!owned && <progress aria-label="Moedas para a compra" value={Math.min(game.coins, place.price)} max={place.price} />}
          {confirm && <p>Comprar por {format(place.price)} moedas e mudar agora? Seu saldo ficará em {format(game.coins - place.price)} moedas.</p>}
          {error && <p role="alert">Não foi possível mudar. Confira o saldo e a sincronização.</p>}
          <div className="estate-actions">
            {confirm && <button type="button" className="button" disabled={pending} onClick={() => setConfirm(false)}>Cancelar</button>}
            <button type="button" className="button button--primary" onClick={enter}
              disabled={pending || id === current || (!owned && (locked || missing > 0))}>
              {pending ? 'Mudando…' : id === current ? 'Moradia atual' : owned ? 'Mudar para cá' :
                locked ? `Disponível no nível ${place.level}` : missing > 0 ? `Faltam ${format(missing)} moedas` :
                confirm ? 'Confirmar compra' : `Comprar por ${format(place.price)} moedas`}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
