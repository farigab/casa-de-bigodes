import type { CatId, FurnitureId } from './catalog.ts';
import type { GameState } from './game.ts';
import { festival, festivalKinds, festivals, festivalYear, type Festival } from './christmasCats.ts';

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
export type ChristmasAction = ChristmasEvent & { type: Festival; year: number; utcOffset: number };

export function christmasAchievements(game: GameState, now = Date.now()) {
  return festivalAchievements(game, now, ['christmas']);
}

export type FountainGoal = Exclude<ChristmasGoal, 'music'> | 'fountain';
type FountainStories = Record<FountainGoal, [string, string, string]>;
const bayStories: FountainStories = {
  arrival: ['Luz do cais', 'Entre na Baía da Virada.', 'O farol iluminou as primeiras pegadas no cais.'],
  bell: ['Peguei uma estrela', 'Brinque com a Estrela cadente.', 'A estrela ficou presa na pontinha da unha.'],
  cookies: ['Ceia no cais', 'Sirva Estrelinhas crocantes.', 'Uma chuva de migalhas douradas!'],
  gift: ['Sonho estrelado', 'Veja um gato dormir na Caixa das constelações.', 'A noite coube inteirinha numa caixa.'],
  sleigh: ['Maré mansa', 'Deixe um gato descansar no Barquinho de festa.', 'O balanço das ondas trouxe um bocejo.'],
  fountain: ['Pedido na fonte', 'Toque na fonte da baía e espere um gato chegar para fazer um pedido.', 'Pingo tocou o reflexo de uma estrela e guardou o pedido em segredo.'],
  family: ['Primeiro abraço', 'Faça carinho em todos os moradores.', 'Um carinho e um desejo para cada gato.'],
  star: ['Oito desejos', 'Complete as outras sete lembranças da Virada.', 'Os oito amigos viram o céu se encher de ouro.'],
};

const juninaStories: FountainStories = {
  arrival: ['Acendeu o arraiá', 'Entre no Arraiá dos Bigodes.', 'Canela seguiu as fitas do balão até a praça.'],
  bell: ['Pescaria de patinha', 'Deixe um gato brincar com o Peixe de pano.', 'Nina pescou o primeiro peixe da noite sem molhar a pata.'],
  cookies: ['Quitutes da roça', 'Sirva os Crocantes da roça a um gato.', 'Bento ouviu o barulho da tigela lá do outro lado da ponte.'],
  gift: ['Caixote de sonhos', 'Veja um gato dormir no Caixote de retalhos.', 'Eclipse puxou a colcha até o focinho e dormiu no meio do baile.'],
  sleigh: ['Pausa na quadrilha', 'Deixe um gato descansar no Banco de feno.', 'Nuvem se espreguiçou ao som da sanfona.'],
  fountain: ['Regata de papel', 'Toque na Fonte dos barquinhos e espere um gato chegar.', 'Um toque de Pingo deu a largada aos barquinhos.'],
  family: ['Todo mundo na roda', 'Faça carinho em todos os moradores.', 'Um cafuné para cada par da quadrilha.'],
  star: ['Oito no arraiá', 'Conquiste as outras sete lembranças do Arraiá.', 'Sob as bandeirinhas, os oito se juntaram para a foto.'],
};

const halloweenStories: FountainStories = {
  arrival: ['Sorriso na porta', 'Entre na Vila das Abóboras.', 'Uma abóbora acesa sorriu para Canela.'],
  bell: ['Asas de feltro', 'Deixe um gato brincar com o Morcego de feltro.', 'Nina descobriu quem fazia aquela sombra na parede.'],
  cookies: ['Travessuras crocantes', 'Sirva os Petiscos da meia-noite a um gato.', 'Bento farejou a tigela antes mesmo de a lua nascer.'],
  gift: ['Feitiço de sono', 'Veja um gato dormir na Caixa de luar.', 'Só as pontinhas das orelhas de Eclipse escaparam do feitiço.'],
  sleigh: ['Vigília ao luar', 'Deixe um gato descansar no Banco da lua.', 'Nuvem ficou de guarda até o primeiro bocejo.'],
  fountain: ['Água de encanto', 'Toque na Fonte encantada e espere um gato chegar.', 'A cada toque de Pingo, a água brilhava outra vez.'],
  family: ['Magia de um cafuné', 'Faça carinho em todos os moradores.', 'O feitiço deu certo. A vila inteira começou a ronronar.'],
  star: ['Oito à meia-noite', 'Conquiste as outras sete lembranças de Halloween.', 'Os oito amigos guardaram um pedacinho daquela noite na medalha.'],
};

const carnavalStories: FountainStories = {
  arrival: ['Abre alas', 'Entre no Bloco dos Bigodes.', 'Canela encontrou uma sombrinha aberta à espera do primeiro folião.'],
  bell: ['Passinho de frevo', 'Deixe um gato brincar com o Pompom de plumas.', 'Nina deu dois pulinhos e pegou as plumas no ar.'],
  cookies: ['Intervalo do bloco', 'Sirva os Crocantes do bloco a um gato.', 'Bento fez a segunda voz da marchinha com um croc-croc.'],
  gift: ['Esconderijo de confetes', 'Veja um gato dormir na Caixa de confetes.', 'O bloco passou duas vezes pela janela sem acordar Eclipse.'],
  sleigh: ['Pausa na bateria', 'Deixe um gato descansar no Banco de tambor.', 'O tambor ficou em silêncio assim que Nuvem se deitou.'],
  fountain: ['Serpentina no espelho', 'Toque na Fonte das serpentinas e espere um gato chegar.', 'Pingo tentou pescar o reflexo de uma fita.'],
  family: ['Cafuné de folião', 'Faça carinho em todos os moradores.', 'Até Moka parou de dançar para ganhar carinho.'],
  star: ['Oito no bloco', 'Conquiste as outras sete lembranças de Carnaval.', 'Os oito se reuniram para a última marchinha.'],
};

const pascoaStories: FountainStories = {
  arrival: ['A primeira pista', 'Entre no Jardim de Páscoa.', 'Canela achou um ovinho pintado entre as margaridas do portão.'],
  bell: ['Salto de coelho', 'Deixe um gato brincar com a Cenoura de feltro.', 'Nina esticou a patinha até alcançar a cenoura.'],
  cookies: ['Piquenique no jardim', 'Sirva os Peixinhos do jardim a um gato.', 'Bento escolheu o maior peixinho da tigela.'],
  gift: ['Um ninho na cesta', 'Veja um gato dormir na Cesta de piquenique.', 'Eclipse ajeitou a manta xadrez com as patas e dormiu.'],
  sleigh: ['Sombra de lavanda', 'Deixe um gato descansar no Banco de lavanda.', 'Nuvem se espreguiçou entre as flores do banco.'],
  fountain: ['Bem-me-quer', 'Toque na Fonte das margaridas e espere um gato chegar.', 'Pingo fez uma margarida girar com um toque na água.'],
  family: ['Entre as orelhinhas', 'Faça carinho em todos os moradores.', 'Moka fechou os olhos ao sentir um cafuné entre as orelhinhas.'],
  star: ['Retrato de Páscoa', 'Conquiste as outras sete lembranças de Páscoa.', 'Por um instante, os oito ficaram quietinhos para o retrato.'],
};

const fountainStories = {
  newYear: bayStories, carnaval: carnavalStories, pascoa: pascoaStories,
  junina: juninaStories, halloween: halloweenStories,
};
const fountainGoals = Object.keys(bayStories) as FountainGoal[];

export function newYearAchievements(game: GameState, now = Date.now()) {
  return festivalAchievements(game, now, ['newYear']);
}

export function festivalAchievements(game: GameState, now = Date.now(), kinds = festivalKinds) {
  const active = festival(now);
  const editions = kinds.flatMap(kind => {
    const current = kind === 'newYear' ? festivalYear(now) : new Date(now).getFullYear();
    const years = new Set(Object.keys(game).filter(key => key.startsWith(kind) && /^\d{4}$/.test(key.slice(kind.length)))
      .map(key => Number(key.slice(kind.length))).filter(year => year >= festivals[kind].firstYear && year <= current));
    if (kind === active) years.add(current);
    return [...years].map(year => ({ kind, year, active: kind === active && year === current }));
  });
  return editions.sort((a, b) => b.year - a.year || festivalKinds.indexOf(a.kind) - festivalKinds.indexOf(b.kind))
    .flatMap(edition => editionAchievements(game, edition));
}

function editionAchievements(game: GameState, { year, active, kind }: { year: number; active: boolean; kind: Festival }) {
  const goals = kind === 'christmas'
    ? goalIds.map(id => ({ id, story: stories[id] }))
    : fountainGoals.map(id => ({ id, story: fountainStories[kind][id] }));
  const { earned, songs, pets } = game[`${kind}${year}`] ?? {};
  return goals.filter(({ id }) => active || earned?.[id]).map(({ id, story: [title, hint, memory] }) => {
    const complete = !!earned?.[id];
    let goal = 1, progress = 0;
    if (id === 'family') {
      goal = Math.max(1, game.residents.length);
      progress = game.residents.filter(cat => pets?.[cat]).length;
    } else if (id === 'music') {
      goal = songIds.length;
      progress = songIds.filter(song => songs?.[song]).length;
    } else if (id === 'star') {
      goal = goals.length - 1;
      progress = goals.filter(item => item.id !== 'star' && earned?.[item.id]).length;
    }
    const name = kind === 'christmas' && year === 2027 && id !== 'fountain' ? moonlightTitles[id] : title;
    return { id, kind, year, title: year === 2026 ? name : name + ' · ' + year, story: complete ? memory : hint,
      goal, progress: complete ? goal : progress, complete, christmas: true };
  });
}
