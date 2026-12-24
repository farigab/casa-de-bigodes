import type { CatId, FurnitureId } from './catalog.ts';
import type { GameState } from './game.ts';
import { christmasActive } from './christmasCats.ts';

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
  earned?: Partial<Record<ChristmasGoal, number>>;
  songs?: Partial<Record<SongId, boolean>>;
  pets?: Partial<Record<CatId, boolean>>;
};
export type ChristmasEvent = { event: 'arrival' } | { event: 'music'; song: SongId }
  | { event: NonNullable<typeof objectGoals[FurnitureId]>; cat: CatId };
export type ChristmasAction = ChristmasEvent & { type: 'christmas'; year: number; utcOffset: number };

export function christmasAchievements(game: GameState, now = Date.now()) {
  const current = new Date(now).getFullYear();
  const years = new Set(Object.keys(game).filter(key => /^christmas[0-9]{4}$/.test(key))
    .map(key => Number(key.slice(9))).filter(year => year >= 2026 && year <= current));
  if (christmasActive(now)) years.add(current);
  return [...years].sort((a, b) => b - a).flatMap(year =>
    editionAchievements(game, year, year === current && christmasActive(now)));
}

function editionAchievements(game: GameState, year: number, active: boolean) {
  const { earned, songs, pets } = game[`christmas${year}`] ?? {};
  return goalIds.filter(id => active || earned?.[id]).map(id => {
    const [title, hint, memory] = stories[id];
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
      progress = goalIds.filter(key => key !== 'star' && earned?.[key]).length;
    }
    const name = year === 2027 ? moonlightTitles[id] : title;
    return { id, year, title: year === 2026 ? name : name + ' · ' + year, story: complete ? memory : hint,
      goal, progress: complete ? goal : progress, complete, christmas: true };
  });
}
