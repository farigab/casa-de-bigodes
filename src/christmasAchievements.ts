import type { CatId, FurnitureId } from './catalog.ts';
import type { GameState } from './game.ts';
import { christmasActive, newYearActive, festivalYear } from './christmasCats.ts';

export const songIds = ['carol', 'deck', 'jingle', 'silent', 'wish'] as const;
export type SongId = typeof songIds[number];
const stories = {
  arrival: ['A primeira noite de Natal', 'Entre na Vila de Natal.', 'À luz da estrela, a primeira pegada apareceu na neve.'],
  bell: ['Sinos de felicidade', 'Deixe um gato brincar com o Guizo de Natal.', 'Uma patinha curiosa fez o sino tocar.'],
  cookies: ['Biscoitos da vovó', 'Sirva os Biscoitos de Natal a um gato.', 'Da tigela vermelha, só sobraram as migalhas.'],
  gift: ['O melhor presente', 'Veja um gato dormir na Caixa de presente.', 'O presente mais bonito da vila ronronava.'],
  sleigh: ['Ajudante do Papai Noel', 'Deixe um gato descansar no Trenó do Papai Noel.', 'Antes da viagem, uma pausa para ver a neve cair.'],
  music: ['Melodias de Natal', 'Ouça pelo menos 5 segundos de cada uma das cinco músicas de Natal.', 'Cinco melodias embalaram a noite na vila.'],
  family: ['Natal em família', 'Faça carinho em cada gato que mora com você.', 'Cada bigodinho ganhou um carinho só seu.'],
  star: ['Um Natal inesquecível', 'Conquiste as outras sete lembranças de Natal.', 'Uma patinha de ouro para lembrar o Natal que passamos juntos.'],
} as const;
export type ChristmasGoal = keyof typeof stories;
const moonlightTitles: Record<ChristmasGoal, string> = {
  arrival: 'Ponte de luar', bell: 'Sino no ar', cookies: 'Só migalhas', gift: 'Sonho de veludo',
  sleigh: 'Trenó nas alturas', music: 'Serenata na vila', family: 'Carinho na neve', star: 'Oito sob a lua',
};
export const goalIds = Object.keys(stories) as ChristmasGoal[];
export const objectGoals: Partial<Record<FurnitureId, 'bell' | 'cookies' | 'gift' | 'sleigh'>> = {
  toy: 'bell', bowl: 'cookies', cardboard: 'gift', bench: 'sleigh',
};
export type ChristmasProgress = {
  earned?: Partial<Record<ChristmasGoal | 'fountain', number>>;
  songs?: Partial<Record<SongId, boolean>>;
  pets?: Partial<Record<CatId, boolean>>;
};
export type ChristmasEvent = { event: 'fountain'; cat: CatId } | { event: 'arrival' } | { event: 'music'; song: SongId }
  | { event: NonNullable<typeof objectGoals[FurnitureId]>; cat: CatId };
export type ChristmasAction = ChristmasEvent & { type: 'christmas' | 'newYear'; year: number; utcOffset: number };

export function christmasAchievements(game: GameState, now = Date.now()) {
  const current = new Date(now).getFullYear();
  const years = new Set(Object.keys(game).filter(key => /^christmas[0-9]{4}$/.test(key))
    .map(key => Number(key.slice(9))).filter(year => year >= 2026 && year <= current));
  if (christmasActive(now)) years.add(current);
  return [...years].sort((a, b) => b - a).flatMap(year =>
    editionAchievements(game, year, year === current && christmasActive(now)));
}

const bayStories: Record<Exclude<ChristmasGoal, 'music'> | 'fountain', [string, string, string]> = {
  arrival: ['Luz do cais', 'Entre na Baía da Virada.', 'O farol iluminou as primeiras pegadas no cais.'],
  bell: ['Peguei uma estrela', 'Brinque com a Estrela cadente.', 'A estrela ficou presa na pontinha da unha.'],
  cookies: ['Ceia no cais', 'Sirva Estrelinhas crocantes.', 'Uma chuva de migalhas douradas!'],
  gift: ['Sonho estrelado', 'Veja um gato dormir na Caixa das constelações.', 'A noite coube inteirinha numa caixa.'],
  sleigh: ['Maré mansa', 'Deixe um gato descansar no Barquinho de festa.', 'O balanço das ondas trouxe um bocejo.'],
  fountain: ['Pedido na fonte', 'Toque na fonte da baía e espere um gato chegar para fazer um pedido.', 'Pingo tocou o reflexo de uma estrela e guardou o pedido em segredo.'],
  family: ['Primeiro abraço', 'Faça carinho em todos os moradores.', 'Um carinho e um desejo para cada gato.'],
  star: ['Oito desejos', 'Complete as outras sete lembranças da Virada.', 'Os oito amigos viram o céu se encher de ouro.'],
};

export function newYearAchievements(game: GameState, now = Date.now()) {
  const current = festivalYear(now);
  const years = new Set(Object.keys(game).filter(key => /^newYear[0-9]{4}$/.test(key))
    .map(key => Number(key.slice(7))).filter(year => year >= 2027 && year <= current));
  if (newYearActive(now)) years.add(current);
  return [...years].sort((a, b) => b - a).flatMap(year =>
    editionAchievements(game, year, year === current && newYearActive(now), 'newYear'));
}

function editionAchievements(game: GameState, year: number, active: boolean, kind: 'christmas' | 'newYear' = 'christmas') {
  const bay = kind === 'newYear';
  const goals = bay ? Object.keys(bayStories) as (keyof typeof bayStories)[] : goalIds;
  const { earned, songs, pets } = game[`${kind}${year}`] ?? {};
  return goals.filter(id => active || earned?.[id]).map(id => {
    const [title, hint, memory] = id === 'fountain' ? bayStories.fountain : bay && id !== 'music' ? bayStories[id] : stories[id];
    const complete = !!earned?.[id];
    let goal = 1, progress = 0;
    if (id === 'family') {
      goal = Math.max(1, game.residents.length);
      progress = game.residents.filter(cat => pets?.[cat]).length;
    } else if (id === 'music') {
      goal = songIds.length;
      progress = songIds.filter(song => songs?.[song]).length;
    } else if (id === 'star') {
      goal = 7;
      progress = goals.filter(key => key !== 'star' && earned?.[key]).length;
    }
    const name = !bay && year === 2027 && id !== 'fountain' ? moonlightTitles[id] : title;
    return { id, kind, year, title: year === 2026 ? name : name + ' · ' + year, story: complete ? memory : hint,
      goal, progress: complete ? goal : progress, complete, christmas: true };
  });
}
