import { useState, type FormEvent } from 'react';
import { catName, litterReadyForHome, litterUnlockRequirements, type GameAction, type GameState, type KittenCare, type LitterKitten } from './game.ts';
import type { CatId } from './catalog.ts';
import { KittenPortrait, type KittenStage } from './KittenPortrait.tsx';
import { litterPortraits, type KittenArt } from './kittenArt.ts';

const careOptions: Array<{ id: KittenCare; label: string; description: string }> = [
  { id: 'warm', label: 'Aconchegar', description: 'Um ninho quentinho' },
  { id: 'feed', label: 'Alimentar', description: 'Uma refeição pequena' },
  { id: 'play', label: 'Brincar', description: 'Uma descoberta no tapete' },
];

function KittenCard({ kitten, art, onAction, litterId }: {
  kitten: LitterKitten; art: KittenArt; litterId: string; onAction: (action: GameAction) => Promise<unknown>;
}) {
  const [draft, setDraft] = useState(kitten.name);
  function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.trim() && draft.trim() !== kitten.name) void onAction({ type: 'litter-name', litter: litterId, kitten: kitten.id, name: draft.trim() });
  }
  const ready = litterReadyForHome(kitten);
  const stage: KittenStage = (['newborn', 'kitten', 'juvenile', 'adult'] as const)[Math.min(kitten.care.length, 3)];
  const growthName: Record<KittenStage, string> = { newborn: 'Recém-nascido', kitten: 'Filhote', juvenile: 'Jovem', adult: 'Adulto' };
  return <article className={`kitten-card${kitten.adoptedAt ? ' kitten-card--adopted' : ''}`}>
    <div className="kitten-art"><KittenPortrait art={art} name={kitten.name} stage={stage} /></div>
    <div className="kitten-card-copy">
      {kitten.adoptedAt ? <>
        <p className="kitten-eyebrow">Já encontrou uma família</p><h3>{kitten.name}</h3>
        <p>As patinhas seguiram para um novo lar. Você recebeu 8 moedas pelo cuidado.</p>
      </> : <>
        <p className="kitten-eyebrow">Um pequeno morador temporário</p>
        <form className="kitten-name-form" onSubmit={saveName}>
          <label className="sr-only" htmlFor={`name-${kitten.id}`}>Nome do filhote</label>
          <input id={`name-${kitten.id}`} value={draft} maxLength={20} onChange={event => setDraft(event.currentTarget.value)} />
          <button className="button button--quiet" type="submit" disabled={!draft.trim() || draft.trim() === kitten.name}>Salvar nome</button>
        </form>
        <p>{ready ? 'Cresceu e está pronto para conhecer sua família.' : `${growthName[stage]} · Cuidados: ${kitten.care.length} de 3`}</p>
        <div className="kitten-care-list" aria-label={`Cuidados de ${kitten.name}`}>
          {careOptions.map(option => {
            const done = kitten.care.includes(option.id);
            return <button key={option.id} type="button" className="kitten-care" data-done={done}
              aria-pressed={done} disabled={done}
              onClick={() => void onAction({ type: 'litter-care', litter: litterId, kitten: kitten.id, care: option.id })}>
              <span aria-hidden="true">{done ? '✓' : '·'}</span><span><strong>{option.label}</strong><small>{option.description}</small></span>
            </button>;
          })}
        </div>
        {ready && <button className="button button--primary kitten-home-button" type="button"
          onClick={() => void onAction({ type: 'litter-adopt', litter: litterId, kitten: kitten.id })}>Encontrar uma família</button>}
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
  const [first, setFirst] = useState<CatId>(parents[0] ?? game.residents[0] ?? 'canela');
  const [second, setSecond] = useState<CatId>(parents.find(id => id !== first) ?? game.residents.find(id => id !== first) ?? 'nina');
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
    </section> : !active ? <section className="litter-start paper-panel">
      <h2>Quem vai receber os pequenos?</h2>
      <p>Escolha dois moradores com laços de confiança. A aparência de cada filhote combina características dos dois.</p>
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
      <div className="kitten-grid">{completed.flatMap(litterPortraits).map(({ kitten, art }) =>
        <article key={kitten.id} className="kitten-memory"><KittenPortrait art={art} name={kitten.name} stage="adult" />
          <div><strong>{kitten.name}</strong><span>Encontrou uma família</span></div></article>)}</div>
    </details>}
  </div>;
}
