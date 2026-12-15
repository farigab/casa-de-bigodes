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
  coat: string;
  advice: string;
  favorites: readonly FurnitureId[];
  color: string;
  rarity: 'Comum' | 'Incomum' | 'Raro' | 'Épico';
};

export const cats = {
  canela: { name: 'Canela', breed: 'Europeu de pelo curto', trait: 'Escaladora', attribute: 'Agilidade', coat: 'Ruiva rajada', color: 'sand', rarity: 'Comum',
    advice: 'Deixe o arranhador ou a escadinha na sala. A Canela usa os dois para treinar saltos.',
    favorites: ['scratcher', 'steps'] },
  nina: { name: 'Nina', breed: 'Siamês', trait: 'Observadora', attribute: 'Curiosidade', coat: 'Colorpoint creme', color: 'sage', rarity: 'Comum',
    advice: 'Leve a almofada para a janela ou a toca para o canto tranquilo. A Nina explora quando se sente à vontade.',
    favorites: ['pillow', 'bed'] },
  bento: { name: 'Bento', breed: 'Maine Coon', trait: 'Aventureiro', attribute: 'Agilidade', coat: 'Cinza de pelo longo', color: 'blue', rarity: 'Incomum',
    advice: 'Monte um circuito com escadinha e tigela. O Bento alterna entre explorar os degraus e procurar petiscos.',
    favorites: ['steps', 'bowl'] },
  eclipse: { name: 'Eclipse', breed: 'Bombay', trait: 'Investigador', attribute: 'Curiosidade', coat: 'Preta sólida', color: 'blue', rarity: 'Raro',
    advice: 'Coloque o túnel e o quebra-cabeça na sala. Eclipse adora procurar saídas e farejar petiscos escondidos.',
    favorites: ['tunnel', 'puzzle'] },
  nuvem: { name: 'Nuvem', breed: 'Ragdoll', trait: 'Sossegada', attribute: 'Calma', coat: 'Branca com pontos cinza', color: 'sand', rarity: 'Raro',
    advice: 'Use um tapete trançado ou uma toca para montar um refúgio onde a Nuvem possa descansar.',
    favorites: ['rug', 'bed'] },
  pingo: { name: 'Pingo', breed: 'Bobtail japonês', trait: 'Brincalhona', attribute: 'Sociabilidade', coat: 'Tricolor de cauda curta', color: 'rose', rarity: 'Épico',
    advice: 'Use as penas para juntar a Pingo com os outros gatos e deixe a graminha por perto para ela explorar.',
    favorites: ['toy', 'grass'] },
  moka: { name: 'Moka', breed: 'Bengal', trait: 'Caçadora', attribute: 'Agilidade', coat: 'Dourada com rosetas', color: 'sand', rarity: 'Raro',
    advice: 'O circuito de bolinha e as penas mantêm Moka curiosa e em movimento.', favorites: ['track', 'toy'] },
  salem: { name: 'Salem', breed: 'Pelo curto tuxedo', trait: 'Companheiro', attribute: 'Sociabilidade', coat: 'Preta e branca', color: 'blue', rarity: 'Incomum',
    advice: 'Salem gosta de uma pausa na almofada e de investigar o novelo quando está acordado.', favorites: ['pillow', 'yarn'] },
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
  moka: { agility: .94, curiosity: .82, playfulness: .90, sociability: .57, energy: .92 },
  salem: { agility: .55, curiosity: .72, playfulness: .61, sociability: .88, energy: .52 },
} as const satisfies Record<CatId, CatGenes>;

export const bondHints = {
  canela: ['Ela passa mais tempo olhando para cima do que para baixo.', 'Também gosta de subir com calma, um degrau por vez.'],
  nina: ['Ela costuma procurar um lugar macio por onde passe um raio de sol.', 'Quando quer ficar quieta, procura um teto baixinho e paredes de vime.'],
  bento: ['As patas dele sempre encontram um jeito de ir um pouco mais alto.', 'Ele para assim que ouve algo crocante batendo no barro.'],
  eclipse: ['Se uma passagem esconde o outro lado, ele precisa saber o que tem lá.', 'Sentir o cheiro de um petisco escondido já vira uma investigação.'],
  nuvem: ['Ela testa com a pata se o chão é macio antes de se deitar.', 'Às vezes prefere um cantinho trançado em que cabe inteira.'],
  pingo: ['Ela fica de olho em tudo que balança no ar.', 'Quando sossega, gosta de investigar folhas bem de perto.'],
  moka: ['Ela segue qualquer coisa que role pelo chão.', 'Uma pena no alto vira um salto antes mesmo de tocar o chão.'],
  salem: ['Ele prefere chegar devagar e cheirar antes de brincar.', 'Depois da exploração, procura um lugar macio para descansar.'],
} as const satisfies Record<CatId, readonly [string, string]>;

import type { SlotId } from './house.ts';
export { slots, type SlotId } from './house.ts';

export const visitors = {
  canela: { verse: [
    'Ouvi penas riscando o chão,',
    'e vi um lugar para saltar.',
    'Se a sala guardar uma surpresa,',
    'talvez eu resolva ficar.',
  ], arrivalVerse: [
    'A pena pousou no arranhador,',
    'e o salto encontrou seu lugar.',
    'A porta ficou para trás;',
    'agora posso descansar.',
  ], items: ['scratcher', 'toy'] },
  nina: { verse: [
    'Um raio de sol atravessa a janela,',
    'e há um lugar macio por ali.',
    'Se a casa tiver um canto tranquilo,',
    'posso cochilar perto de ti.',
  ], arrivalVerse: [
    'O sol encontrou a almofada,',
    'e eu encontrei meu lugar.',
    'Fecho os olhos bem tranquila;',
    'já posso ficar.',
  ], items: ['pillow'], slot: 'window' },
  bento: { verse: [
    'Subo aos poucos, sem ter pressa.',
    'Do alto, farejo o jantar.',
    'Se alguma coisa estala no barro,',
    'por que haveria de voltar?',
  ], arrivalVerse: [
    'Subi cada degrau sem pressa,',
    'e o jantar já tem seu lugar.',
    'Lá do alto, vejo a casa;',
    'não preciso mais voltar.',
  ], items: ['steps', 'bowl'] },
  eclipse: { verse: [
    'No canto onde a sala se cala,',
    'uma noite de pano se estende.',
    'Entro por um lado sem fazer barulho.',
    'Do outro, meu olho acende.',
  ], arrivalVerse: [
    'No canto onde a sala se cala,',
    'a toca já sabe meu nome.',
    'Entrei sem fazer barulho;',
    'aqui, a noite me acolhe.',
  ], items: ['tunnel'], slot: 'quiet' },
  nuvem: { verse: [
    'Quando o chão vestir uma trama',
    'e o vime me der um abrigo,',
    'desço do céu bem de mansinho',
    'e venho cochilar contigo.',
  ], arrivalVerse: [
    'O chão ganhou sua trama,',
    'o vime virou abrigo.',
    'Desci do céu de mansinho;',
    'agora cochilo contigo.',
  ], items: ['rug', 'bed'] },
  pingo: { verse: [
    'Na luz que entra pelo vidro,',
    'um verde aprende a dançar.',
    'Se uma pena dançar também,',
    'venho ver onde vai pousar.',
  ], arrivalVerse: [
    'A pena pousou na grama,',
    'e o verde parou de dançar.',
    'A luz me trouxe até aqui;',
    'achei meu lugar para ficar.',
  ], items: ['grass', 'toy'], slot: 'window' },
  moka: { verse: [
    'Uma bolinha correu pela pista,',
    'e eu já comecei a caçar.',
    'Se houver penas pelo caminho,',
    'vai ser difícil não ficar.',
  ], arrivalVerse: [
    'A bolinha parou na pista,',
    'as penas vieram pousar.',
    'Minha caça virou brincadeira;',
    'resolvi ficar.',
  ], items: ['track', 'toy'] },
  salem: { verse: [
    'Uma almofada macia,',
    'um canto para investigar.',
    'Se a casa tiver um novelo,',
    'posso brincar antes de deitar.',
  ], arrivalVerse: [
    'Investiguei cada canto,',
    'e o novelo veio brincar.',
    'A almofada me espera;',
    'já posso me deitar.',
  ], items: ['pillow', 'yarn'] },
} as const satisfies Partial<Record<CatId, { verse: readonly [string, ...string[]]; arrivalVerse: readonly [string, ...string[]]; items: readonly FurnitureId[]; slot?: SlotId }>>;

export type VisitorId = keyof typeof visitors;
export const visitorIds = Object.keys(visitors) as VisitorId[];

export const scenes = {
  home: { title: 'Uma casa, um começo', text: 'Seu primeiro gato escolheu um cantinho para chamar de seu.', hint: 'Dê as boas-vindas ao primeiro morador.', art: 'nina', reward: 0 },
  high: { title: 'Sentinela do alto', text: 'Lá do topo, Canela observou a casa inteira em silêncio.', hint: 'Deixe o arranhador acessível para Canela.', art: 'scratcher', reward: 6 },
  sun: { title: 'Um raio só dela', text: 'Nina seguiu a faixa de sol até a almofada.', hint: 'Coloque a almofada em um ponto ensolarado para Nina.', art: 'pillow', reward: 10 },
  hide: { title: 'Segredo de vime', text: 'A toca virou esconderijo: dois olhos curiosos espiavam lá de dentro.', hint: 'Coloque a toca em um ponto tranquilo para Nina descansar.', art: 'bed', reward: 10 },
  play: { title: 'A pena fugitiva', text: 'Uma pena escapou por um instante e logo ganhou companhia.', hint: 'Deixe o brinquedo de penas ao alcance de Canela, Nina, Moka ou Salem.', art: 'toy', reward: 12 },
  bond: { title: 'O primeiro ronrom', text: 'Um cafuné cuidadoso foi respondido com um ronrom baixinho.', hint: 'Faça carinho em um dos moradores.', art: 'canela', reward: 6 },
  climb: { title: 'Escalada cuidadosa', text: 'Canela testou cada degrau antes de alcançar o ponto mais alto.', hint: 'Posicione uma escadinha para Canela praticar.', art: 'steps', reward: 14 },
  snack: { title: 'Farejo premiado', text: 'Bento reconheceu o cheiro dos petiscos antes mesmo de chegar à tigela.', hint: 'Deixe a tigela de petiscos ao alcance de Bento.', resident: 'bento', art: 'bowl', reward: 12 },
  tunnel: { title: 'A passagem escondida', text: 'Eclipse entrou na penumbra e reapareceu do outro lado do túnel.', hint: 'Posicione o túnel para Eclipse explorar.', resident: 'eclipse', art: 'tunnel', reward: 14 },
  puzzle: { title: 'Nariz de detetive', text: 'Depois de investigar cada abertura, Eclipse encontrou o petisco secreto.', hint: 'Deixe um quebra-cabeça de petiscos para Eclipse.', resident: 'eclipse', art: 'puzzle', reward: 18 },
  rug: { title: 'Lugar reservado', text: 'Nuvem amassou o tapete com as patas e decidiu que aquele era seu lugar.', hint: 'Estenda o tapete para Nuvem descansar.', resident: 'nuvem', art: 'rug', reward: 15 },
  grass: { title: 'Exploradora do jardim', text: 'Pingo examinou cada folha do vaso de graminha.', hint: 'Deixe um vaso de graminha para Pingo.', resident: 'pingo', art: 'grass', reward: 20 },
  chase: { title: 'Salto no instante certo', text: 'Pingo pegou a pena no ar antes que ela tocasse o chão.', hint: 'Convide Pingo para brincar com as penas.', resident: 'pingo', art: 'pingo', reward: 20 },
  'memory-canela': { title: 'Salto de confiança', text: 'Canela saltou do alto e pousou no seu colo sem hesitar.', hint: 'Fortaleça o vínculo com Canela até o nível 4.', art: 'canela', reward: 12 },
  'memory-nina': { title: 'Ronrom compartilhado', text: 'Nina encostou a testa na sua mão e adormeceu ao seu lado.', hint: 'Fortaleça o vínculo com Nina até o nível 4.', art: 'nina', reward: 12 },
  'memory-bento': { title: 'Companhia escolhida', text: 'Bento terminou o lanche e preferiu ficar ali, pertinho de você.', hint: 'Fortaleça o vínculo com Bento até o nível 4.', resident: 'bento', art: 'bento', reward: 12 },
  'memory-eclipse': { title: 'Um toque discreto', text: 'Eclipse saiu do esconderijo só para encostar o focinho na sua mão.', hint: 'Fortaleça o vínculo com Eclipse até o nível 4.', resident: 'eclipse', art: 'eclipse', reward: 12 },
  'memory-nuvem': { title: 'Espaço para dois', text: 'Nuvem abriu lugar no tapete e se aconchegou junto de você.', hint: 'Fortaleça o vínculo com Nuvem até o nível 4.', resident: 'nuvem', art: 'nuvem', reward: 12 },
  'memory-pingo': { title: 'A brincadeira continua', text: 'Pingo largou a pena aos seus pés e esperou sua vez de brincar.', hint: 'Fortaleça o vínculo com Pingo até o nível 4.', resident: 'pingo', art: 'pingo', reward: 12 },
  'memory-moka': { title: 'Perseguição certeira', text: 'Moka acompanhou a bolinha até o fim e voltou para brincar com você.', hint: 'Fortaleça o vínculo com Moka até o nível 4.', resident: 'moka', art: 'moka', reward: 12 },
  'memory-salem': { title: 'Um cantinho compartilhado', text: 'Salem se aninhou na almofada ao seu lado e começou a ronronar.', hint: 'Fortaleça o vínculo com Salem até o nível 4.', resident: 'salem', art: 'salem', reward: 12 },
} as const satisfies Record<string, { title: string; text: string; hint: string; art: CatId | FurnitureId; reward: number; resident?: VisitorId }>;

export type SceneId = keyof typeof scenes;
export const sceneIds = Object.keys(scenes) as SceneId[];
