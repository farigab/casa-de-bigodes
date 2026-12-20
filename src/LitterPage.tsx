import { useEffect, useState, type FormEvent } from 'react';
import { catAppearance, catName, kittenAdoptionPoem, litterGestating, LITTER_GESTATION_MS, litterReadyForHome, litterTemperament, litterUnlockRequirements, type GameAction, type GameState, type KittenCare, type LitterKitten } from './game.ts';
import type { CatId } from './catalog.ts';
import { KittenPortrait, type KittenStage } from './KittenPortrait.tsx';
import { litterPortraits, type KittenArt } from './kittenArt.ts';
import { Sprite } from './Art.tsx';

const careOptions: Array<{ id: KittenCare; label: string; description: string }> = [
  { id: 'warm', label: 'Aconchegar', description: 'O primeiro cuidado revela um jeitinho acolhedor' },
  { id: 'feed', label: 'Alimentar', description: 'O primeiro cuidado desperta curiosidade' },
  { id: 'play', label: 'Brincar', description: 'O primeiro cuidado revela um aventureiro' },
];
const growthStages: Array<{ id: KittenStage; label: string }> = [
  { id: 'newborn', label: 'Nasceu' }, { id: 'kitten', label: 'Filhote' },
  { id: 'juvenile', label: 'Jovem' }, { id: 'adult', label: 'Pronto' },
];
const litterDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' });

function KittenCard({ kitten, art, onAction, litterId }: {
  kitten: LitterKitten; art: KittenArt; litterId: string; onAction: (action: GameAction) => Promise<unknown>;
}) {
  const [draft, setDraft] = useState(kitten.name);
  function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.trim() && draft.trim() !== kitten.name) void onAction({ type: 'litter-name', litter: litterId, kitten: kitten.id, name: draft.trim() });
  }
  const ready = litterReadyForHome(kitten);
  const stage = growthStages[Math.min(kitten.care.length, growthStages.length - 1)];
  const temperament = litterTemperament(kitten);
  return <article className={`kitten-card${kitten.adoptedAt ? ' kitten-card--adopted' : ''}`}>
    <div className="kitten-art"><KittenPortrait art={art} name={kitten.name} stage={stage.id} /></div>
    <div className="kitten-card-copy">
      {kitten.adoptedAt ? <>
        <p className="kitten-eyebrow">Foi para uma família · {litterDate.format(kitten.adoptedAt)}</p><h3>{kitten.name}</h3>
        <p>{temperament?.story ?? 'As patinhas seguiram para um novo lar.'} Você recebeu 8 moedas pelo cuidado.</p>
        {kitten.poem && <blockquote className="kitten-poem">{kitten.poem}</blockquote>}
      </> : <>
        <p className="kitten-eyebrow">Um pequeno morador temporário</p>
        <form className="kitten-name-form" onSubmit={saveName}>
          <label className="sr-only" htmlFor={`name-${kitten.id}`}>Nome do filhote</label>
          <input id={`name-${kitten.id}`} value={draft} maxLength={20} onChange={event => setDraft(event.currentTarget.value)} />
          <button className="button button--quiet" type="submit" disabled={!draft.trim() || draft.trim() === kitten.name}>Salvar nome</button>
        </form>
        <p className="kitten-stage-copy">{ready ? 'Cresceu e está pronto para conhecer sua família.' : `${stage.label} · ${kitten.care.length} de 3 cuidados`}</p>
        <ol className="kitten-growth" aria-label={`Crescimento de ${kitten.name}`} role="progressbar"
          aria-valuemin={0} aria-valuemax={3} aria-valuenow={kitten.care.length}
          aria-valuetext={`${stage.label}, ${kitten.care.length} de 3 cuidados`}>
          {growthStages.map((milestone, index) => <li key={milestone.id} data-done={index <= kitten.care.length} data-current={index === kitten.care.length}>
            <i aria-hidden="true" /><span>{milestone.label}</span>
          </li>)}
        </ol>
        <p className="kitten-temperament" role="status">{temperament
          ? <>Jeito de ser: <strong>{temperament.name}</strong> · {temperament.story}</>
          : 'O primeiro cuidado vai revelar o jeitinho deste filhote.'}</p>
        <div className="kitten-care-list" aria-label={`Cuidados de ${kitten.name}`}>
          {careOptions.map(option => {
            const done = kitten.care.includes(option.id);
            const description = done ? 'Cuidado concluído' : temperament ? 'Ajuda no crescimento' : option.description;
            return <button key={option.id} type="button" className="kitten-care" data-done={done}
              aria-pressed={done} disabled={done}
              onClick={() => void onAction({ type: 'litter-care', litter: litterId, kitten: kitten.id, care: option.id })}>
              <span aria-hidden="true">{done ? '✓' : '·'}</span><span><strong>{option.label}</strong><small>{description}</small></span>
            </button>;
          })}
        </div>
        {ready && <button className="button button--primary kitten-home-button" type="button"
          onClick={() => void onAction({ type: 'litter-adopt', litter: litterId, kitten: kitten.id, poem: kittenAdoptionPoem(kitten) })}>Encontrar uma família</button>}
      </>}
    </div>
  </article>;
}

export function LitterPage({ game, onAction }: {
  game: GameState; onAction: (action: GameAction) => Promise<unknown>;
}) {
  const requirements = litterUnlockRequirements(game);
  const parents = game.residents.filter(id => requirements.bonds && (game.affection[id] ?? 0) >= 6);
  const active = game.litters.find(litter => !litter.completedAt);
  const completed = game.litters.filter(litter => litter.completedAt);
  const readyCount = active?.kittens.filter(litterReadyForHome).length ?? 0;
  const [now, setNow] = useState(Date.now);
  const [first, setFirst] = useState<CatId>(parents[0] ?? game.residents[0] ?? 'canela');
  const [second, setSecond] = useState<CatId>(parents.find(id => id !== first) ?? game.residents.find(id => id !== first) ?? 'nina');
  const gestating = !!active && litterGestating(active, now);
  const remaining = active?.readyAt ? Math.max(0, active.readyAt - now) : 0;
  useEffect(() => {
    if (!active?.readyAt || active.completedAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, [active?.readyAt, active?.completedAt]);
  const canStart = requirements.house && requirements.residents && requirements.bonds && !active && first !== second
    && parents.includes(first) && parents.includes(second);
  return <div className="litter-page">
    <header className="collection-heading litter-heading">
      <p className="litter-eyebrow">Acolhimento da casa</p><h1>Um ninho cheio de histórias</h1>
      <p>Cuide de três filhotes, descubra pelagens que misturam as dos pais e ajude cada um a encontrar uma família.</p>
    </header>

    {!requirements.house || !requirements.residents || !requirements.bonds ? <section className="litter-unlock paper-panel">
      <h2>Prepare a casa para receber uma ninhada</h2>
      <p>Quando a casa chegar ao nível 2 e dois moradores tiverem criado laços, o ninho estará pronto.</p>
      <ul>
        <li data-done={requirements.house}>Casa no nível 2</li>
        <li data-done={requirements.residents}>Dois gatos moradores</li>
        <li data-done={requirements.bonds}>Dois laços de confiança</li>
      </ul>
    </section> : active && gestating ? <section className="litter-incubation paper-panel" aria-labelledby="nest-title">
      <div><p className="litter-eyebrow">O ninho está pronto</p><h2 id="nest-title">Um tempo juntinhos</h2>
        <p>{catName(game, active.parents[0])} e {catName(game, active.parents[1])} estão descansando no ninho. Os dois voltam para a casa quando os filhotes chegarem.</p></div>
      <div className="litter-nest-map" role="img" aria-label={`No ninho, ${catName(game, active.parents[0])} e ${catName(game, active.parents[1])} descansam juntinhos`}>
        <span className="litter-nest-map-label">Ninho · quarto</span>
        <div className="litter-nest-rug"><span aria-hidden="true">♡</span></div>
        <span className="litter-nest-parent litter-nest-parent--first"><Sprite id={catAppearance(game, active.parents[0])} /><small>{catName(game, active.parents[0])}</small></span>
        <span className="litter-nest-parent litter-nest-parent--second"><Sprite id={catAppearance(game, active.parents[1])} /><small>{catName(game, active.parents[1])}</small></span>
      </div>
      <div className="litter-countdown">
        <span>Chegada da ninhada</span>
        <strong>{`${String(Math.floor(remaining / 3_600_000)).padStart(2, '0')}:${String(Math.floor((remaining % 3_600_000) / 60_000)).padStart(2, '0')}:${String(Math.floor((remaining % 60_000) / 1_000)).padStart(2, '0')}`}</strong>
        <progress max={LITTER_GESTATION_MS} value={Math.max(0, Math.min(LITTER_GESTATION_MS, LITTER_GESTATION_MS - remaining))}
          aria-label="Tempo de gestação" />
      </div>
    </section> : !active ? <section className="litter-start paper-panel">
      <h2>Quem vai receber os pequenos?</h2>
      <p>Escolha dois moradores com laços de confiança. A aparência de cada filhote combina características dos dois. A gestação leva uma hora; durante esse tempo, os pais descansam no ninho.</p>
      <div className="litter-parents">
        <label>Primeiro gato<select value={first} onChange={event => setFirst(event.currentTarget.value as CatId)}>
          {parents.map(id => <option key={id} value={id}>{catName(game, id)}</option>)}
        </select></label>
        <span aria-hidden="true">♡</span>
        <label>Segundo gato<select value={second} onChange={event => setSecond(event.currentTarget.value as CatId)}>
          {parents.map(id => <option key={id} value={id}>{catName(game, id)}</option>)}
        </select></label>
      </div>
      <button className="button button--primary" disabled={!canStart} type="button"
        onClick={() => void onAction({ type: 'litter-start', parents: [first, second] })}>Preparar o ninho</button>
    </section> : <section className="litter-current">
      <header className="litter-current-heading">
        <div><p className="litter-eyebrow">Ninhada acolhida</p><h2>Três novos focinhos</h2></div>
        <span>{readyCount} {readyCount === 1 ? 'pronto' : 'prontos'} para adoção</span>
      </header>
      <p className="litter-story">{catName(game, active.parents[0])} e {catName(game, active.parents[1])} estão por perto enquanto os pequenos crescem.</p>
      <div className="kitten-grid">{litterPortraits(active).map(({ kitten, art }) =>
        <KittenCard key={kitten.id} kitten={kitten} art={art} litterId={active.id} onAction={onAction} />)}</div>
    </section>}

    {completed.length > 0 && <details className="litter-history">
      <summary>Ninhadas que passaram por aqui · {completed.length}</summary>
      <div className="litter-history-groups">{completed.map(litter => {
        const portraits = litterPortraits(litter);
        const number = game.litters.findIndex(candidate => candidate.id === litter.id) + 1;
        return <section className="litter-history-group" key={litter.id}>
          <header><div><p>Ninhada {number}</p><h3>{catName(game, litter.parents[0])} e {catName(game, litter.parents[1])}</h3></div>
            <time dateTime={new Date(litter.completedAt ?? litter.createdAt).toISOString()}>{litterDate.format(litter.completedAt ?? litter.createdAt)}</time></header>
          <div className="kitten-grid">{portraits.map(({ kitten, art }) => {
            const temperament = litterTemperament(kitten);
            return <article key={kitten.id} className="kitten-memory">
              <KittenPortrait art={art} name={kitten.name} stage="adult" />
              <div><strong>{kitten.name}</strong><span>{temperament?.name ?? 'Encontrou uma família'} · adotado em {litterDate.format(kitten.adoptedAt ?? litter.completedAt ?? litter.createdAt)}</span></div>
            </article>;
          })}</div>
        </section>;
      })}</div>
    </details>}
  </div>;
}
