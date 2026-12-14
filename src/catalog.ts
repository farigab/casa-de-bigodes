export const furniture = {
  scratcher: { name: 'Arranhador', detail: 'Uma plataforma alta para praticar saltos.', cost: 0, level: 1, color: 'sage' },
  pillow: { name: 'Almofada', detail: 'Um lugar macio para cochilar.', cost: 0, level: 1, color: 'sage' },
  bed: { name: 'Toca de vime', detail: 'Um esconderijo trançado com espaço para se enroscar.', cost: 55, level: 1, color: 'sand' },
  toy: { name: 'Brinquedo de penas', detail: 'Canela e Nina podem brincar juntas.', cost: 38, level: 1, color: 'rose' },
  bowl: { name: 'Tigela de petiscos', detail: 'Um lanche crocante numa tigela de barro.', cost: 48, level: 1, color: 'rose' },
  steps: { name: 'Escadinha', detail: 'Três degraus para subir e descer.', cost: 80, level: 2, color: 'sand' },
  tunnel: { name: 'Túnel de tecido', detail: 'Uma passagem de pano com duas saídas.', cost: 90, level: 2, color: 'blue' },
  rug: { name: 'Tapete trançado', detail: 'Uma trama macia para esticar as patas.', cost: 108, level: 3, color: 'sage' },
  puzzle: { name: 'Quebra-cabeça de petiscos', detail: 'O cheiro dá pistas de onde o lanche está escondido.', cost: 128, level: 3, color: 'sand' },
  grass: { name: 'Vaso de graminha', detail: 'Um pedacinho de jardim dentro de casa.', cost: 165, level: 4, color: 'sage' },
  bench: { name: 'Banco de jardim', detail: 'Um banco de madeira para decorar a casa ou o quintal.', cost: 48, level: 1, color: 'sage' },
  water: { name: 'Fonte de água', detail: 'Uma fonte baixa com uma pequena cascata.', cost: 44, level: 1, color: 'blue' },
  crate: { name: 'Caixote de madeira', detail: 'Um caixote baixo para montar um cantinho.', cost: 36, level: 1, color: 'sand' },
  lantern: { name: 'Lanterna de piso', detail: 'Um ponto de luz suave para o seu refúgio.', cost: 68, level: 2, color: 'sand' },
  planter: { name: 'Floreira', detail: 'Flores rosadas num vaso de terracota.', cost: 82, level: 2, color: 'rose' },
  stool: { name: 'Banquinho estofado', detail: 'Uma peça pequena com assento redondo.', cost: 76, level: 2, color: 'blue' },
  cardboard: { name: 'Caixa de papelão', detail: 'As abas abertas deixam espaço para entrar e tirar uma soneca.', cost: 24, level: 1, color: 'sand' },
  yarn: { name: 'Novelo de lã', detail: 'Rola um pouquinho a cada patada.', cost: 30, level: 1, color: 'rose' },
  hammock: { name: 'Rede de descanso', detail: 'O tecido balança quando o gato sobe para descansar.', cost: 74, level: 2, color: 'blue' },
  mat: { name: 'Tapete de farejar', detail: 'Tiras de feltro escondem petiscos para quem usa o focinho.', cost: 96, level: 2, color: 'sage' },
  track: { name: 'Circuito de bolinha', detail: 'Uma patada põe a bolinha para correr pela pista.', cost: 115, level: 3, color: 'rose' },
  feeder: { name: 'Comedouro elevado', detail: 'Duas tigelas de cerâmica sobre uma base de madeira.', cost: 130, level: 3, color: 'blue' },
  tower: { name: 'Torre com mirante', detail: 'Plataformas macias para saltar e observar a casa.', cost: 175, level: 4, color: 'sage' },
  bell: { name: 'Sininho de jardim', detail: 'O pingente balança quando recebe um toque de pata.', cost: 190, level: 5, color: 'sand' },
} as const;

export type FurnitureId = keyof typeof furniture;
export const furnitureIds = Object.keys(furniture) as FurnitureId[];

type CatProfile = {
  name: string;
  breed: string;
  trait: string;
  attribute: string;
  advice: string;
  favorites: readonly FurnitureId[];
  color: string;
  rarity: 'Comum' | 'Incomum' | 'Raro' | 'Épico';
};

export const cats = {
  canela: { name: 'Canela', breed: 'Europeu de pelo curto', trait: 'Escaladora', attribute: 'Agilidade', color: 'sand', rarity: 'Comum',
    advice: 'Deixe o arranhador ou a escadinha na sala. A Canela usa os dois para treinar saltos.',
    favorites: ['scratcher', 'steps'] },
  nina: { name: 'Nina', breed: 'Siamês', trait: 'Observadora', attribute: 'Curiosidade', color: 'sage', rarity: 'Comum',
    advice: 'Leve a almofada para a janela ou a toca para o canto tranquilo. A Nina explora quando se sente à vontade.',
    favorites: ['pillow', 'bed'] },
  bento: { name: 'Bento', breed: 'Maine Coon', trait: 'Aventureiro', attribute: 'Agilidade', color: 'blue', rarity: 'Incomum',
    advice: 'Monte um circuito com escadinha e tigela. O Bento alterna entre explorar os degraus e procurar petiscos.',
    favorites: ['steps', 'bowl'] },
  eclipse: { name: 'Eclipse', breed: 'Bombay', trait: 'Investigador', attribute: 'Curiosidade', color: 'blue', rarity: 'Raro',
    advice: 'Coloque o túnel e o quebra-cabeça na sala. Eclipse adora procurar saídas e farejar petiscos escondidos.',
    favorites: ['tunnel', 'puzzle'] },
  nuvem: { name: 'Nuvem', breed: 'Ragdoll', trait: 'Sossegada', attribute: 'Calma', color: 'sand', rarity: 'Raro',
    advice: 'Use um tapete trançado ou uma toca para montar um refúgio onde a Nuvem possa descansar.',
    favorites: ['rug', 'bed'] },
  pingo: { name: 'Pingo', breed: 'Bobtail japonês', trait: 'Brincalhona', attribute: 'Sociabilidade', color: 'rose', rarity: 'Épico',
    advice: 'Use as penas para juntar a Pingo com os outros gatos e deixe a graminha por perto para ela explorar.',
    favorites: ['toy', 'grass'] },
} as const satisfies Record<string, CatProfile>;

export type CatId = keyof typeof cats;
export const catIds = Object.keys(cats) as CatId[];
export const starterCats: CatId[] = ['canela', 'nina'];

// Baseline heritable values. Future offspring can store an interpolated genome
// while using the same actor, behavior and locomotion systems as every cat.
export type CatGenes = { agility: number; curiosity: number; playfulness: number; sociability: number; energy: number };
export const catGenes = {
  canela: { agility: .92, curiosity: .55, playfulness: .68, sociability: .54, energy: .78 },
  nina: { agility: .46, curiosity: .88, playfulness: .36, sociability: .48, energy: .40 },
  bento: { agility: .80, curiosity: .72, playfulness: .55, sociability: .67, energy: .73 },
  eclipse: { agility: .66, curiosity: .96, playfulness: .64, sociability: .38, energy: .62 },
  nuvem: { agility: .34, curiosity: .43, playfulness: .31, sociability: .62, energy: .27 },
  pingo: { agility: .74, curiosity: .70, playfulness: .94, sociability: .91, energy: .86 },
} as const satisfies Record<CatId, CatGenes>;

export const bondHints = {
  canela: ['Ela passa mais tempo olhando para cima do que para baixo.', 'Também gosta de subir com calma, um degrau por vez.'],
  nina: ['Ela costuma procurar um lugar macio por onde passe um raio de sol.', 'Quando quer ficar quieta, procura um teto baixinho e paredes de vime.'],
  bento: ['As patas dele sempre encontram um jeito de ir um pouco mais alto.', 'Ele para assim que ouve algo crocante batendo no barro.'],
  eclipse: ['Se uma passagem esconde o outro lado, ele precisa saber o que tem lá.', 'Sentir o cheiro de um petisco escondido já vira uma investigação.'],
  nuvem: ['Ela testa com a pata se o chão é macio antes de se deitar.', 'Às vezes prefere um cantinho trançado em que cabe inteira.'],
  pingo: ['Ela fica de olho em tudo que balança no ar.', 'Quando sossega, gosta de investigar folhas bem de perto.'],
} as const satisfies Record<CatId, readonly [string, string]>;

import type { SlotId } from './house.ts';
export { slots, type SlotId } from './house.ts';

export const visitors = {
  bento: { verse: [
    'Subo aos poucos, sem ter pressa.',
    'Do alto, farejo o jantar.',
    'Se alguma coisa estala no barro,',
    'por que haveria de voltar?',
  ], items: ['steps', 'bowl'] },
  eclipse: { verse: [
    'No canto onde a sala se cala,',
    'uma noite de pano se estende.',
    'Entro por um lado sem fazer barulho.',
    'Do outro, meu olho acende.',
  ], items: ['tunnel'], slot: 'quiet' },
  nuvem: { verse: [
    'Quando o chão vestir uma trama',
    'e o vime me der um abrigo,',
    'desço do céu bem de mansinho',
    'e venho cochilar contigo.',
  ], items: ['rug', 'bed'] },
  pingo: { verse: [
    'Na luz que entra pelo vidro,',
    'um verde aprende a dançar.',
    'Se uma pena dançar também,',
    'venho ver onde vai pousar.',
  ], items: ['grass', 'toy'], slot: 'window' },
} as const satisfies Partial<Record<CatId, { verse: readonly [string, ...string[]]; items: readonly FurnitureId[]; slot?: SlotId }>>;

export type VisitorId = keyof typeof visitors;
export const visitorIds = Object.keys(visitors) as VisitorId[];

export const scenes = {
  home: { title: 'Primeiro dia em casa', text: 'Canela e Nina chegaram à sala.', hint: 'Comece a decorar sua sala.', art: 'nina', reward: 0 },
  high: { title: 'A melhor vista', text: 'Canela conquistou o topo do arranhador.', hint: 'Deixe o arranhador disponível para Canela.', art: 'scratcher', reward: 6 },
  sun: { title: 'Cochilo ao sol', text: 'Nina encontrou um raio de sol na almofada perto da janela.', hint: 'Mova a almofada para junto da janela.', art: 'pillow', reward: 10 },
  hide: { title: 'O melhor esconderijo', text: 'Nina espiou a sala de dentro da toca de vime.', hint: 'Monte um refúgio no canto tranquilo com a toca.', art: 'bed', reward: 10 },
  play: { title: 'Brincadeira a dois', text: 'Canela e Nina perseguiram a mesma pena.', hint: 'Deixe um brinquedo de penas na sala.', art: 'toy', reward: 12 },
  bond: { title: 'Primeiro carinho', text: 'Uma pequena pausa para um cafuné.', hint: 'Abra a ficha de um gato e faça carinho.', art: 'canela', reward: 6 },
  climb: { title: 'Degrau por degrau', text: 'Canela praticou um salto pela escadinha.', hint: 'Dê à Canela uma escadinha para praticar.', art: 'steps', reward: 14 },
  snack: { title: 'Hora do lanche', text: 'Bento fez uma pausa para um petisco.', hint: 'Ofereça a tigela de petiscos ao Bento.', resident: 'bento', art: 'bowl', reward: 12 },
  tunnel: { title: 'Do outro lado', text: 'Eclipse achou a saída do túnel.', hint: 'Deixe o túnel na sala para Eclipse.', resident: 'eclipse', art: 'tunnel', reward: 14 },
  puzzle: { title: 'Mistério resolvido', text: 'Eclipse achou os petiscos escondidos.', hint: 'Deixe um quebra-cabeça de petiscos para Eclipse.', resident: 'eclipse', art: 'puzzle', reward: 18 },
  rug: { title: 'O tapete mais macio', text: 'Nuvem escolheu seu novo lugar para cochilar.', hint: 'Deixe o tapete na sala para Nuvem.', resident: 'nuvem', art: 'rug', reward: 15 },
  grass: { title: 'Uma selva particular', text: 'Pingo investigou cada folha do vaso.', hint: 'Deixe a graminha na sala para Pingo.', resident: 'pingo', art: 'grass', reward: 20 },
  chase: { title: 'Quem pegou a pena?', text: 'Pingo saltou antes que a pena tocasse o chão.', hint: 'Deixe um brinquedo de penas para Pingo.', resident: 'pingo', art: 'pingo', reward: 20 },
  'memory-canela': { title: 'Um salto de confiança', text: 'Canela pulou do alto e veio direto para o seu colo.', hint: 'Chegue ao nível 4 de afeto com Canela.', art: 'canela', reward: 12 },
  'memory-nina': { title: 'Ronrom na janela', text: 'Nina encostou a testa na sua mão e voltou a dormir ao sol.', hint: 'Chegue ao nível 4 de afeto com Nina.', art: 'nina', reward: 12 },
  'memory-bento': { title: 'O último petisco', text: 'Depois de guardar o último petisco, Bento escolheu ficar ao seu lado.', hint: 'Chegue ao nível 4 de afeto com Bento.', resident: 'bento', art: 'bento', reward: 12 },
  'memory-eclipse': { title: 'A saída secreta', text: 'Eclipse saiu de fininho e cutucou sua mão com o nariz.', hint: 'Chegue ao nível 4 de afeto com Eclipse.', resident: 'eclipse', art: 'eclipse', reward: 12 },
  'memory-nuvem': { title: 'Uma soneca em dupla', text: 'Nuvem abriu espaço no tapete e encostou em você para dormir.', hint: 'Chegue ao nível 4 de afeto com Nuvem.', resident: 'nuvem', art: 'nuvem', reward: 12 },
  'memory-pingo': { title: 'É a sua vez', text: 'Pingo deixou a pena aos seus pés e esperou você entrar na brincadeira.', hint: 'Chegue ao nível 4 de afeto com Pingo.', resident: 'pingo', art: 'pingo', reward: 12 },
} as const satisfies Record<string, { title: string; text: string; hint: string; art: CatId | FurnitureId; reward: number; resident?: VisitorId }>;

export type SceneId = keyof typeof scenes;
export const sceneIds = Object.keys(scenes) as SceneId[];
