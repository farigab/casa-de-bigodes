import { christmasAchievements, newYearAchievements, type ChristmasProgress } from './christmasAchievements.ts';
import {
  cats, catGenes, catIds, furniture, sceneIds, scenes, slots, starterCats, visitorIds, visitors,
  type CatId, type FurnitureId, type SceneId, type SlotId, type VisitorId,
  type CatGenes,
} from './catalog.ts';
import { slotById, type HouseFeatureId } from './house.ts';
import { currentProperty, ownsProperty, properties, propertyIds, propertyLayout, propertyMemoryFeatures, type PropertyId } from './properties.ts';

export const CYCLE_MS = 60_000;
export const MAX_AWAY_MS = 8 * 60 * 60 * 1000;
export const CARE_MS = 60_000;
export const CARE_REWARD = { pet: 2, play: 3, practice: 3, explore: 1 } as const;
export const SAVE_KEY = 'casa-de-bigodes:v11';
export const LEGACY_SAVE_KEYS = ['casa-de-bigodes:v10', 'casa-de-bigodes:v9', 'casa-de-bigodes:v8', 'casa-de-bigodes:v7', 'casa-de-bigodes:v6', 'casa-de-bigodes:v5', 'casa-de-bigodes:v4', 'casa-de-bigodes:v3', 'casa-de-bigodes:v2', 'casa-de-bigodes:v1'] as const;
export const CAFE_ORDER_PATIENCE_MS = 90_000;
export const CAFE_GUEST_INTERVAL_MS = 30_000;
export const CAFE_ORDER_LIMIT = 3;
export const CAFE_SUPPLY_COST = { latte: 7, tea: 4, cake: 8, 'fish-cookie': 6 } as const;
export type CafeRole = 'service' | 'discovery' | 'play' | 'calm';
export type CafeWorkerId = CatId;
export type CafeMenuId = 'latte' | 'tea' | 'cake' | 'fish-cookie';
export type CafeMenuEntry = { id: CafeMenuId; enabled: boolean; price: number };
export type CafeOrder = { id: string; customer: string; item: CafeMenuId; createdAt: number; expiresAt: number; step: number; lastActionAt: number };
export type CafeState = { level: number; open: boolean; crew: Partial<Record<CafeRole, CafeWorkerId>>; menu: CafeMenuEntry[]; orders: CafeOrder[]; orderSerial: number; lastGuestAt: number };
export type KittenCare = 'warm' | 'feed' | 'play';
export type KittenPattern = 'tabby' | 'points' | 'solid' | 'patches' | 'rosettes' | 'tuxedo';
export type KittenAppearance = { coat: string; accent: string; pattern: KittenPattern; eyes: string; seed: number };
export type LitterKitten = { id: string; name: string; appearance: KittenAppearance; care: KittenCare[]; adoptedAt?: number; poem?: string };
export type Litter = { id: string; parents: [CatId, CatId]; createdAt: number; readyAt?: number; kittens: LitterKitten[]; completedAt?: number };
export const LITTER_GESTATION_MS = 60 * CYCLE_MS;
export const cafeMenu: Record<CafeMenuId, { name: string; steps: readonly string[]; basePrice: number; icon: string }> = {
  latte: { name: 'Latte de mel', steps: ['Moer os grãos', 'Preparar espresso', 'Espumar o leite'], basePrice: 14, icon: '☕' },
  tea: { name: 'Chá de ervas', steps: ['Aquecer a água', 'Infundir as ervas', 'Servir na xícara'], basePrice: 10, icon: '🍵' },
  cake: { name: 'Bolo de baunilha', steps: ['Separar uma fatia', 'Aquecer o bolo', 'Finalizar com creme'], basePrice: 16, icon: '🍰' },
  'fish-cookie': { name: 'Biscoitos de peixe', steps: ['Preparar a fornada', 'Assar os biscoitos', 'Montar a bandeja'], basePrice: 12, icon: '🐟' },
};
export const cafeCustomers = ['Lia', 'Ravi', 'Maya', 'Theo', 'Bia', 'Noah'];
export function defaultCafeMenu(): CafeMenuEntry[] {
  return (Object.keys(cafeMenu) as CafeMenuId[]).map(id => ({ id, enabled: true, price: cafeMenu[id].basePrice }));
}
function upgradeCafe(cafe: Partial<CafeState> | undefined, now: number): CafeState {
  const crew = Object.fromEntries(Object.entries(cafe?.crew ?? {}).filter(([, cat]) => catIds.includes(cat as CatId))) as CafeState['crew'];
  return { level: cafe?.level ?? 0, open: cafe?.open ?? false, crew,
    menu: cafe?.menu ?? defaultCafeMenu(), orders: cafe?.orders ?? [], orderSerial: cafe?.orderSerial ?? 0, lastGuestAt: cafe?.lastGuestAt ?? now };
}
export const cafeRoles: CafeRole[] = ['service', 'discovery', 'play', 'calm'];

export type Layout = Partial<Record<SlotId, FurnitureId>>;
type CatPoints = Partial<Record<string, number>>;
export type CatWellbeing = { mood: number; energy: number };
type CatWellbeingMap = Partial<Record<CatId, CatWellbeing>>;
export type Recap = { elapsedMs: number; coins: number; scenes: SceneId[]; gains: CatPoints; visitors?: VisitorId[] };
export type GameState = {
  version: 11;
  coins: number;
  processedAt: number;
  cycle: number;
  owned: FurnitureId[];
  layout: Layout;
  rotations?: Partial<Record<FurnitureId, number>>;
  property?: PropertyId;
  otherHomes?: Partial<Record<PropertyId, Layout>>;
  bonusRemainder?: number;
  attributes: CatPoints;
  affection: CatPoints;
  wellbeing: CatWellbeingMap;
  album: Partial<Record<SceneId, number>>;
  [edition: `newYear${number}`]: ChristmasProgress | undefined;
  [edition: `christmas${number}`]: ChristmasProgress | undefined;
  propertyMemories?: Partial<Record<PropertyId, Partial<Record<HouseFeatureId, number>>>>;
  recap: Recap | null;
  residents: CatId[];
  visitors: VisitorId[];
  lureProgress: Partial<Record<VisitorId, number>>;
  lastCare: CatPoints;
  cafe: CafeState;
  litters: Litter[];
  customNames: Partial<Record<CatId, string>>;
  customLooks: Partial<Record<CatId, CatId>>;
};

export type ActivityKind = 'idle' | 'rest' | 'climb' | 'play';
export type Activity = { slot?: SlotId; label: string; scene?: SceneId; kind: ActivityKind };
export type CareAction = { type: 'care'; cat: CatId } & (
  { activity: 'pet' | 'memory' | 'play' }
  | { activity: 'practice'; item?: FurnitureId }
  | { activity: 'explore'; item: FurnitureId }
);
export type GameAction =
  | { type: 'visit-feature'; property: PropertyId; feature: HouseFeatureId; cat?: CatId }
  | { type: 'buy-property'; id: PropertyId }
  | { type: 'move-home'; id: PropertyId }
  | { type: 'buy'; item: FurnitureId }
  | { type: 'place'; item: FurnitureId; slot: SlotId }
  | { type: 'rotate'; item: FurnitureId }
  | { type: 'store'; item: FurnitureId }
  | CareAction
  | { type: 'adopt'; cat: VisitorId }
  | { type: 'adopt-first-cat'; cat: CatId; appearance: CatId; name: string }
  | { type: 'cafe-unlock' }
  | { type: 'cafe-toggle' }
  | { type: 'cafe-assign'; role: CafeRole; cat: CafeWorkerId | null }
  | { type: 'cafe-menu'; item: CafeMenuId; enabled: boolean; price: number }
  | { type: 'cafe-prep'; order: string }
  | { type: 'cafe-serve'; order: string }
  | { type: 'cafe-upgrade' }
  | { type: 'litter-start'; parents: [CatId, CatId] }
  | { type: 'litter-care'; litter: string; kitten: string; care: KittenCare }
  | { type: 'litter-name'; litter: string; kitten: string; name: string }
  | { type: 'litter-adopt'; litter: string; kitten: string; poem: string }
  | { type: 'dismiss-recap' };

export function newGame(now: number): GameState {
  return {
    version: 11,
    coins: 30,
    processedAt: now,
    cycle: 0,
    owned: ['scratcher', 'pillow'],
    layout: { back: 'scratcher', left: 'pillow' },
    rotations: {},
    attributes: {},
    affection: {},
    wellbeing: {},
    album: { home: now },
    recap: null,
    residents: [],
    visitors: [],
    lureProgress: {},
    lastCare: {},
    cafe: { level: 0, open: false, crew: {}, menu: defaultCafeMenu(), orders: [], orderSerial: 0, lastGuestAt: now },
    litters: [],
    customNames: {},
    customLooks: {},
  };
}

function stripRemovedFeatures<T extends object>(value: T) {
  const clean = { ...value } as T & { tasks?: unknown; litter?: unknown; kittens?: unknown };
  delete clean.tasks;
  delete clean.litter;
  delete clean.kittens;
  return clean;
}

const startingWellbeing: CatWellbeing = { mood: 72, energy: 84 };
function clampStatus(value: number) { return Math.max(0, Math.min(100, Math.round(value))); }

function restoreWellbeing(values: CatWellbeingMap | undefined, residents: CatId[]): CatWellbeingMap {
  return Object.fromEntries(residents.map(id => {
    const saved = values?.[id];
    return [id, {
      mood: Number.isFinite(saved?.mood) ? clampStatus(saved!.mood) : startingWellbeing.mood,
      energy: Number.isFinite(saved?.energy) ? clampStatus(saved!.energy) : startingWellbeing.energy,
    }];
  })) as CatWellbeingMap;
}

export function restoreGame(value: unknown): GameState | null {
  const save = value as (Partial<Omit<GameState, 'version'>> & { version?: number; tasks?: unknown; litter?: unknown; kittens?: unknown }) | null;
  if (!save || (save.version !== 1 && save.version !== 2 && save.version !== 3 && save.version !== 4 && save.version !== 5 && save.version !== 6 && save.version !== 7 && save.version !== 8 && save.version !== 9 && save.version !== 10 && save.version !== 11) || !Number.isFinite(save.processedAt)
    || !Number.isFinite(save.coins) || !Number.isSafeInteger(save.cycle)
    || !Array.isArray(save.owned) || !save.layout || !save.attributes || !save.album) return null;

  if (save.version === 1) {
    // Version 1 had two fixed residents and did not store a residents list.
    const residents: CatId[] = ['canela', 'nina'];
    return stripRemovedFeatures<GameState>({ ...newGame(save.processedAt!), ...save, version: 11,
      residents, affection: {}, wellbeing: restoreWellbeing(undefined, residents), customLooks: {}, litters: [] });
  }

  if (!Array.isArray(save.residents) || !Array.isArray(save.visitors) || !save.lureProgress || !save.lastCare) return null;
  const residents = save.residents.filter(id => catIds.includes(id));
  if (save.version === 2) return stripRemovedFeatures({ ...save, residents, affection: {}, wellbeing: restoreWellbeing(undefined, residents), version: 11, cafe: upgradeCafe(undefined, save.processedAt!), customNames: {}, customLooks: {}, litters: [] }) as GameState;
  if (save.version === 3) return stripRemovedFeatures({ ...save, residents, wellbeing: restoreWellbeing(undefined, residents), version: 11, cafe: upgradeCafe(undefined, save.processedAt!), customNames: {}, customLooks: {}, litters: [] }) as GameState;
  if (save.version === 4) return stripRemovedFeatures({ ...save, residents, wellbeing: restoreWellbeing(undefined, residents), version: 11, cafe: upgradeCafe(undefined, save.processedAt!), customNames: {}, customLooks: {}, litters: [] }) as GameState;
  if (save.version === 5) return stripRemovedFeatures({ ...save, residents, wellbeing: restoreWellbeing(undefined, residents), version: 11, cafe: upgradeCafe(save.cafe, save.processedAt!), customNames: {}, customLooks: {}, litters: [] }) as GameState;
  if (save.version === 6) return stripRemovedFeatures({ ...save, residents, wellbeing: restoreWellbeing(undefined, residents), version: 11, cafe: upgradeCafe(save.cafe, save.processedAt!), customLooks: {}, litters: [] }) as GameState;
  if (save.version === 7) return stripRemovedFeatures({ ...save, residents, wellbeing: restoreWellbeing(undefined, residents), version: 11, cafe: upgradeCafe(save.cafe, save.processedAt!), customLooks: {}, litters: [] }) as GameState;
  if (!save.affection || !save.cafe || !save.customNames || !save.customLooks) return null;
  const cafe = upgradeCafe(save.cafe, save.processedAt!);
  if (save.property !== undefined && !propertyIds.includes(save.property)) return null;
  return stripRemovedFeatures({ ...save, residents, version: 11, wellbeing: restoreWellbeing(save.wellbeing, residents), cafe,
    litters: restoreLitters(save.litters) }) as GameState;
}

function restoreLitters(value: unknown): Litter[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is Litter => {
    if (!entry || typeof entry !== 'object') return false;
    const litter = entry as Partial<Litter>;
    return typeof litter.id === 'string' && Array.isArray(litter.parents) && litter.parents.length === 2
      && litter.parents.every(parent => catIds.includes(parent)) && Array.isArray(litter.kittens)
      && Number.isFinite(litter.createdAt);
  }).map(litter => ({ ...litter, kittens: litter.kittens.filter(kitten => !!kitten && typeof kitten.id === 'string'
    && typeof kitten.name === 'string' && !!kitten.appearance && Array.isArray(kitten.care)) }));
}

const visualGenes: Record<CatId, Omit<KittenAppearance, 'seed'>> = {
  canela: { coat: '#d98a4e', accent: '#f5dfbd', pattern: 'tabby', eyes: '#829445' },
  nina: { coat: '#ead8b8', accent: '#786052', pattern: 'points', eyes: '#7196bd' },
  bento: { coat: '#8e8a84', accent: '#ddd4c4', pattern: 'tabby', eyes: '#b48a45' },
  eclipse: { coat: '#393735', accent: '#5b5752', pattern: 'solid', eyes: '#d2ad50' },
  nuvem: { coat: '#e4ded2', accent: '#85868c', pattern: 'points', eyes: '#83a5c3' },
  pingo: { coat: '#f0e2c9', accent: '#c7754b', pattern: 'patches', eyes: '#8a9b54' },
  moka: { coat: '#ca9556', accent: '#704b35', pattern: 'rosettes', eyes: '#c8943e' },
  salem: { coat: '#55514e', accent: '#eee8d9', pattern: 'tuxedo', eyes: '#c59b46' },
};

function litterSeed(parentA: CatId, parentB: CatId, serial: number, kitten: number) {
  const pair = [parentA, parentB].sort().join(':');
  const source = `${pair}:${serial}:${kitten}`;
  let hash = 2166136261;
  for (let i = 0; i < source.length; i++) hash = Math.imul(hash ^ source.charCodeAt(i), 16777619);
  return hash >>> 0;
}

function generatedAppearance(parentA: CatId, parentB: CatId, serial: number, kitten: number): KittenAppearance {
  const a = visualGenes[parentA], b = visualGenes[parentB];
  const seed = litterSeed(parentA, parentB, serial, kitten);
  const choose = <T,>(values: readonly T[], shift: number) => values[((seed >>> shift) % values.length)];
  const patterns: KittenPattern[] = a.pattern === b.pattern ? [a.pattern] : [a.pattern, b.pattern, 'patches'];
  return { seed, coat: choose([a.coat, b.coat], 0), accent: choose([a.accent, b.accent], 5),
    pattern: choose(patterns, 10), eyes: choose([a.eyes, b.eyes], 15) };
}

export function litterUnlockRequirements(state: GameState) {
  return { house: houseProgress(state).level >= 2, residents: state.residents.length >= 2,
    bonds: state.residents.filter(id => affectionProgress(state, id).level >= 2).length >= 2 };
}

export function litterReadyForHome(kitten: LitterKitten) {
  return (['warm', 'feed', 'play'] as KittenCare[]).every(care => kitten.care.includes(care)) && !kitten.adoptedAt;
}

export function litterGestating(litter: Litter, now: number) {
  return !litter.completedAt && Number.isFinite(litter.readyAt) && (litter.readyAt ?? 0) > now;
}

export function litterTemperament(kitten: LitterKitten) {
  switch (kitten.care[0]) {
    case 'warm': return { name: 'Acolhedor', story: 'O primeiro aconchego ensinou a confiar e a procurar colo.' };
    case 'feed': return { name: 'Curioso', story: 'A primeira refeição despertou vontade de farejar cada cantinho.' };
    case 'play': return { name: 'Aventureiro', story: 'A primeira brincadeira transformou cada novidade em descoberta.' };
    default: return undefined;
  }
}

export function kittenAdoptionPoem(kitten: LitterKitten) {
  const openings = [
    `${kitten.name}, teu passo borda a manhã`,
    `${kitten.name}, pequena faísca do dia`,
    `${kitten.name}, a casa aprende teu ritmo`,
    `${kitten.name}, teu nome floresce baixinho`,
    `${kitten.name}, no mapa cabe um caminho`,
    `${kitten.name}, teu miado acorda as janelas`,
    `${kitten.name}, o sol te guarda um lugar`,
    `${kitten.name}, levas ternura nas patas`,
  ];
  const patterns: Record<KittenPattern, string[]> = {
    tabby: ['listras desenham rios no pelo', 'teus riscos carregam mapas secretos', 'cada listra passeia sem pressa'],
    points: ['pontos de luz te acompanham', 'teu pelo guarda pequenas estrelas', 'manchinhas acendem o caminho'],
    solid: ['uma cor inteira abraça teu corpo', 'teu manto reúne a calma da tarde', 'uma só cor, mil jeitos de brilhar'],
    patches: ['retalhos de cor contam histórias', 'cada mancha guarda um pedacinho de céu', 'tuas cores se encontram como amigos'],
    rosettes: ['rosas miúdas florescem no pelo', 'teus círculos lembram jardins secretos', 'rosetas passeiam como luas'],
    tuxedo: ['vestes a noite com peito de lua', 'teu traje elegante guarda um segredo', 'preto e branco dançam no teu pelo'],
  };
  const careLines: Record<KittenCare, string[]> = {
    warm: ['o colo te ensinou que há portos tranquilos', 'um carinho virou abrigo no peito', 'mãos gentis te deram coragem de ir'],
    feed: ['o primeiro sabor abriu novas trilhas', 'cada cheiro anuncia uma descoberta', 'curioso, farejas promessas no ar'],
    play: ['uma brincadeira te emprestou asas', 'teu salto transforma o chão em aventura', 'a alegria corre ligeira contigo'],
  };
  const endings = [
    'e um novo lar te chama pelo nome.',
    'que a vida te encontre sempre em flor.',
    'vai, que há carinho te esperando além.',
    'teu próximo capítulo começa em paz.',
    'e a saudade aprende a ser gratidão.',
    'que nunca te falte janela e calor.',
    'há braços e histórias no teu amanhã.',
    'teu ronrom seguirá aceso por lá.',
  ];
  const seed = kitten.appearance.seed >>> 0;
  const nameSeed = [...`${kitten.id}:${kitten.name}`].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const pick = (length: number, shift: number) => (((seed >>> shift) ^ (nameSeed >>> shift)) >>> 0) % length;
  const care = kitten.care[0] ?? 'warm';
  return [openings[pick(openings.length, 0)], patterns[kitten.appearance.pattern][pick(3, 5)],
    careLines[care][pick(3, 11)], endings[pick(endings.length, 17)]].join('\n');
}

export function catAppearance(state: GameState, cat: CatId): CatId {
  return state.customLooks[cat] ?? cat;
}

export function catName(state: GameState | undefined, cat: CatId) {
  return state?.customNames[cat] ?? cats[cat].name;
}

const catIdsByName = new Map(catIds.map(id => [cats[id].name as string, id]));

export function personalizeCatNames(state: GameState, text: string) {
  return text.replace(/\p{L}+/gu, word => {
    const id = catIdsByName.get(word);
    return id ? catName(state, id) : word;
  });
}

export function catWellbeing(state: GameState, cat: CatId) {
  return state.wellbeing[cat] ?? startingWellbeing;
}

function changeWellbeing(status: CatWellbeing, mood: number, energy: number): CatWellbeing {
  return { mood: clampStatus(status.mood + mood), energy: clampStatus(status.energy + energy) };
}

function wellbeingAfterRoutine(status: CatWellbeing, activity: ActivityKind): CatWellbeing {
  const mood = activity === 'rest' ? 5 : activity === 'play' ? 2 : -1;
  switch (activity) {
    case 'play': return changeWellbeing(status, mood, -5);
    case 'climb': return changeWellbeing(status, mood, -4);
    case 'rest': return changeWellbeing(status, mood, 6);
    case 'idle': return changeWellbeing(status, mood, 2);
  }
}

const houseThresholds = [0, 3, 8, 14, 18];
const catThresholds = [1, 15, 45, 95, 165];
const affectionThresholds = [0, 6, 18, 36] as const;
const affectionLabels = ['Primeiro contato', 'À vontade', 'Confiança', 'Laço forte'];

function levelFor(points: number, thresholds: readonly number[]) {
  const upper = thresholds.findIndex(threshold => points < threshold);
  const at = upper === -1 ? thresholds.length - 1 : Math.max(0, upper - 1);
  return { level: at + 1, points, start: thresholds[at], next: thresholds[at + 1] };
}

export function houseProgress(game: GameState) {
  const discoveries = Math.max(0, Object.keys(game.album).length - 1);
  return levelFor(discoveries, houseThresholds);
}

export function residentLimit(game: GameState) {
  const extra = propertyIds.filter(id => id !== 'home' && ownsProperty(game, id)).length;
  return Math.min(catIds.length, Math.min(6, houseProgress(game).level + 2) + extra);
}

export function catProgress(points: number) {
  return levelFor(points, catThresholds);
}

export function affectionProgress(state: GameState, cat: CatId) {
  const progress = levelFor(state.affection[cat] ?? 0, affectionThresholds);
  return { ...progress, label: affectionLabels[progress.level - 1] };
}

const roleGene: Record<CafeRole, keyof CatGenes> = { service: 'sociability', discovery: 'curiosity', play: 'playfulness', calm: 'energy' };
export function cafeSkill(state: GameState, role: CafeRole, cat: CafeWorkerId) {
  const gene = catGenes[cat][roleGene[role]];
  const traitFit = role === 'calm' ? 1 - gene : gene;
  return Math.round(traitFit * 100) + catProgress(state.attributes[cat] ?? 1).level * 10;
}

export function cafeOrderStep(order: CafeOrder) { return cafeMenu[order.item].steps[order.step]; }
export function cafeOrderTip(state: GameState) {
  const discovery = state.cafe.crew.discovery;
  const service = state.cafe.crew.service;
  return Math.floor(((discovery ? cafeSkill(state, 'discovery', discovery) : 0)
    + (service ? cafeSkill(state, 'service', service) : 0)) / 100);
}

export function rareVisitorReady(state: GameState, cat: VisitorId) {
  if (cats[cat].rarity === 'Raro') return houseProgress(state).level >= 2
    && state.residents.some(id => affectionProgress(state, id).level >= 2);
  if (cats[cat].rarity === 'Épico') return houseProgress(state).level >= 3
    && state.residents.filter(id => affectionProgress(state, id).level >= 3).length >= 2
    && state.residents.some(id => catProgress(state.attributes[id] ?? 1).level >= 2);
  return true;
}

export type VisitorUnlockStep = { label: string; done: boolean };
const visitorItemClues: Record<VisitorId, readonly string[]> = {
  canela: ['Um lugar para as patas alcançarem o alto', 'Algo que desperte a caça'],
  nina: ['Um repouso macio junto à luz'],
  bento: ['Um caminho para ganhar altura', 'O jantar que chama pelo cheiro'],
  eclipse: ['Uma passagem para desaparecer no canto tranquilo'],
  nuvem: ['Uma trama para amassar', 'Um abrigo macio para descansar'],
  pingo: ['Um verde à espera do sol', 'Algo leve que dança no ar'],
  moka: ['Um caminho para a bolinha correr', 'Uma caça de penas'],
  salem: ['Um ninho macio', 'Um fio que se move ao toque'],
};

export function visitorUnlockSteps(state: GameState, cat: VisitorId): VisitorUnlockStep[] {
  const rule = visitors[cat];
  const steps: VisitorUnlockStep[] = rule.items.map((item, index) => {
    const requiredSlot = index === 0 && 'slot' in rule ? rule.slot : undefined;
    const placedSlot = requiredSlot
      ? slots.find(slot => slot.feature === slotById.get(requiredSlot)?.feature && state.layout[slot.id] === item)
      : slots.find(slot => state.layout[slot.id] === item);
    const place = requiredSlot ? ` no ${slotById.get(requiredSlot)?.name ?? 'lugar indicado'}` : '';
    return { label: visitorItemClues[cat]?.[index] ?? `${furniture[item].name}${place}`, done: !!placedSlot };
  });
  if (cats[cat].rarity === 'Raro') {
    steps.push({ label: 'Casa no nível 2', done: houseProgress(state).level >= 2 });
    steps.push({ label: 'Um vínculo à vontade', done: state.residents.some(id => affectionProgress(state, id).level >= 2) });
  } else if (cats[cat].rarity === 'Épico') {
    steps.push({ label: 'Casa no nível 3', done: houseProgress(state).level >= 3 });
    steps.push({ label: 'Dois laços de confiança', done: state.residents.filter(id => affectionProgress(state, id).level >= 3).length >= 2 });
    steps.push({ label: 'Um talento de gato no nível 2', done: state.residents.some(id => catProgress(state.attributes[id] ?? 1).level >= 2) });
  }
  return steps;
}

export function gameAchievements(state: GameState) {
  const bonded = state.residents.filter(id => affectionProgress(state, id).level >= 2).length;
  const masteredTraits = ['Agilidade', 'Curiosidade', 'Calma', 'Sociabilidade']
    .filter(attribute => state.residents.some(id => cats[id].attribute === attribute && catProgress(state.attributes[id] ?? 1).level >= 2)).length;
  const make = <Id extends string>(id: Id, title: string, story: string, progress: number, goal: number) => ({ id, title, story, progress: Math.min(progress, goal), goal, complete: progress >= goal });
  return [
    ...[...christmasAchievements(state), ...newYearAchievements(state)]
      .sort((a, b) => b.year - a.year || Number(a.kind === 'newYear') - Number(b.kind === 'newYear')),
    make('first-purr', 'O primeiro ronrom', 'Um cafuné e uma confiança que começa a nascer.', Number(state.album.bond !== undefined), 1),
    make('album', 'Pequenas histórias, casa inteira', 'Guarde todas as cenas do álbum de convivência.', countAlbumScenes(state), sceneIds.length),
    make('bonds', 'Laços que florescem', 'A confiança cresce no tempo partilhado.', bonded, Math.min(4, catIds.length)),
    make('visitors', 'Porta sempre aberta', 'Cada bilhete pode virar um novo lugar à mesa.', state.residents.length, catIds.length),
    make('talents', 'Talentos em harmonia', 'Quatro jeitos de cuidar fazem a casa cantar.', masteredTraits, 4),
    make('home-explorer', 'Primeiros passeios', 'Explore o canteiro e o lago da Casa de Bigodes.', countPropertyMemories(state, 'home'), propertyMemoryFeatures.length),
    make('map-explorer', 'Patinhas pelo mapa', 'Registre as duas atrações de cada propriedade.', propertyIds.filter(id => countPropertyMemories(state, id) === propertyMemoryFeatures.length).length, propertyIds.length),
  ];
}

export type AchievementId = ReturnType<typeof gameAchievements>[number]['id'];

export function countAlbumScenes(state: GameState) {
  return sceneIds.filter(id => state.album[id] !== undefined).length;
}

export function countPropertyMemories(state: GameState, property: PropertyId) {
  return propertyMemoryFeatures.filter(feature => state.propertyMemories?.[property]?.[feature] !== undefined).length;
}

export function cafeUnlockRequirements(state: GameState) {
  const traits: Array<{ name: string; attribute: string }> = [
    { name: 'Agilidade', attribute: 'Agilidade' }, { name: 'Curiosidade', attribute: 'Curiosidade' },
    { name: 'Calma', attribute: 'Calma' }, { name: 'Sociabilidade', attribute: 'Sociabilidade' },
  ];
  return {
    album: countAlbumScenes(state) === sceneIds.length,
    residents: state.residents.length === catIds.length,
    bonds: state.residents.filter(id => affectionProgress(state, id).level >= 3).length >= 4,
    skills: traits.every(({ attribute }) => state.residents.some(id => cats[id].attribute === attribute && catProgress(state.attributes[id] ?? 1).level >= 2)),
    coins: state.coins >= 500,
  };
}

export function cafeUpgradeReady(state: GameState) {
  const nextLevel = state.cafe.level + 1;
  if (nextLevel === 2) return state.coins >= 900 && (['service', 'discovery'] as CafeRole[]).every(role => {
    const cat = state.cafe.crew[role];
    return !!cat && catProgress(state.attributes[cat] ?? 1).level >= 2 && cafeSkill(state, role, cat) >= 65;
  });
  if (nextLevel === 3) return state.coins >= 1800 && (['play', 'calm'] as CafeRole[]).every(role => {
    const cat = state.cafe.crew[role];
    return !!cat && catProgress(state.attributes[cat] ?? 1).level >= 3 && cafeSkill(state, role, cat) >= 70;
  });
  return false;
}

export function knownFavorites(state: GameState, cat: CatId): readonly FurnitureId[] {
  return cats[cat].favorites.slice(0, affectionProgress(state, cat).level - 1);
}

export function memoryFor(cat: CatId) {
  return `memory-${cat}` as const;
}

export function findItem(layout: Layout, item: FurnitureId): SlotId | undefined {
  return slots.find(({ id }) => layout[id] === item)?.id;
}

function findFeature(layout: Layout, item: FurnitureId, feature: 'sun' | 'quiet') {
  return slots.find(slot => slot.feature === feature && layout[slot.id] === item)?.id;
}

export function practiceItem(cat: CatId, layout: Layout): FurnitureId | undefined {
  return (cats[cat].favorites as readonly FurnitureId[]).find(item => findItem(layout, item));
}

export function visitorReady(cat: VisitorId, layout: Layout): boolean {
  const rule = visitors[cat];
  return rule.items.every((item, index) => {
    if (index === 0 && 'slot' in rule) {
      const feature = slotById.get(rule.slot)?.feature;
      return feature ? !!findFeature(layout, item, feature) : layout[rule.slot] === item;
    }
    return findItem(layout, item) !== undefined;
  });
}

export function careWait(state: GameState, cat: CatId, now: number) {
  const last = state.lastCare[cat];
  return last === undefined ? 0 : Math.max(0, last + CARE_MS - now);
}

export function activityFor(cat: CatId, layout: Layout, cycle: number, energy = 100, mood = 72): Activity {
  const place = (item: FurnitureId, label: string, kind: ActivityKind, scene?: SceneId): Activity | undefined => {
    const slot = findItem(layout, item);
    return slot ? { slot, label, kind, scene } : undefined;
  };
  const idle: Activity = { label: 'Passeando pela sala', kind: 'idle' };

  if (mood <= 30 && energy > 50) {
    return place('bed', 'Procurando um canto tranquilo', 'rest')
      ?? place('pillow', 'Descansando em silêncio', 'rest')
      ?? place('rug', 'Ficando um pouco no tapete', 'rest')
      ?? { label: 'Tirando um tempo em um canto tranquilo', kind: 'rest' };
  }

  if (energy <= 50) {
    return place('bed', 'Recuperando as energias na toca', 'rest')
      ?? place('pillow', 'Descansando na almofada', 'rest')
      ?? place('rug', 'Tirando um cochilo no tapete', 'rest')
      ?? { label: 'Cochilando para recuperar as energias', kind: 'rest' };
  }

  const toy = findItem(layout, 'toy');
  if (toy && cycle % (mood >= 90 ? 2 : 3) === 0) {
    if (cat === 'canela' || cat === 'nina' || cat === 'moka' || cat === 'salem') return { slot: toy, label: 'Brincando com penas', scene: 'play', kind: 'play' };
    if (cat === 'pingo') return { slot: toy, label: 'Perseguindo as penas', scene: 'chase', kind: 'play' };
  }

  switch (cat) {
    case 'canela': {
      const tree = place('scratcher', 'Explorando o arranhador', 'climb', 'high');
      const stairs = place('steps', 'Praticando na escadinha', 'climb', 'climb');
      return (cycle % 2 === 0 ? stairs ?? tree : tree ?? stairs) ?? idle;
    }
    case 'nina': {
      const bed = place('bed', 'Descansando na toca', 'rest', 'hide');
      const quiet = findFeature(layout, 'bed', 'quiet');
      if (quiet && cycle % 2 === 0) return bed!;
      const sun = findFeature(layout, 'pillow', 'sun');
      if (sun) return { slot: sun, label: 'Cochilando ao sol', scene: 'sun', kind: 'rest' };
      if (bed && (quiet || !findItem(layout, 'pillow'))) return bed;
      return place('pillow', 'Cochilando na almofada', 'rest') ?? idle;
    }
    case 'bento': {
      const snack = place('bowl', 'Procurando petiscos', 'idle', 'snack');
      const stairs = place('steps', 'Exercitando as patas', 'climb');
      return (cycle % 2 === 0 ? snack ?? stairs : stairs ?? snack) ?? idle;
    }
    case 'eclipse': {
      const puzzle = place('puzzle', 'Farejando os petiscos escondidos', 'play', 'puzzle');
      const tunnel = place('tunnel', 'Investigando o túnel', 'play', 'tunnel');
      return (cycle % 2 === 0 ? puzzle ?? tunnel : tunnel ?? puzzle) ?? idle;
    }
    case 'nuvem':
      return place('rug', 'Cochilando no tapete', 'rest', 'rug') ?? place('bed', 'Descansando na toca', 'rest') ?? idle;
    case 'pingo':
      return place('grass', 'Explorando a graminha', 'idle', 'grass')
        ?? place('toy', 'Perseguindo as penas', 'play', 'chase') ?? idle;
    case 'moka':
      return place('track', 'Caçando a bolinha', 'play') ?? place('toy', 'Perseguindo as penas', 'play', 'chase') ?? idle;
    case 'salem':
      return place('pillow', 'Descansando na almofada', 'rest') ?? place('yarn', 'Investigando o novelo', 'play') ?? idle;
  }
}

function visitorRoll(seed: number, cycle: number, visitorIndex: number) {
  const value = Math.imul((seed >>> 0) ^ Math.imul(cycle + visitorIndex * 149, 7328747), 12582917);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

export function advanceGame(state: GameState, now: number, returning = false): GameState {
  const elapsedMs = now - state.processedAt;
  const cycles = Math.floor(Math.min(elapsedMs, MAX_AWAY_MS) / CYCLE_MS);
  const orders = state.cafe.orders.filter(order => order.expiresAt > now);
  if (cycles < 1) return orders.length === state.cafe.orders.length ? state : { ...state, cafe: { ...state.cafe, orders } };

  const album = { ...state.album };
  const attributes = { ...state.attributes };
  const gains: CatPoints = {};
  const discovered: SceneId[] = [];
  const arrived: VisitorId[] = [];
  const lureProgress = { ...state.lureProgress };
  const pending = [...state.visitors];
  const processedAt = elapsedMs > MAX_AWAY_MS
    ? now - (elapsedMs % CYCLE_MS)
    : state.processedAt + cycles * CYCLE_MS;
  const residents = state.residents;
  const wellbeing = restoreWellbeing(state.wellbeing, residents);
  const eligible = visitorIds.filter(id => !residents.includes(id) && !pending.includes(id)
    && visitorReady(id, state.layout) && rareVisitorReady(state, id));
  let coins = 0;
  let remainder = state.bonusRemainder ?? 0;
  const bonus = properties[currentProperty(state)].bonus;
  let cafeOrders = orders;
  let orderSerial = state.cafe.orderSerial;
  let lastGuestAt = state.cafe.lastGuestAt;

  for (const id of visitorIds) {
    if (!eligible.includes(id)) delete lureProgress[id];
  }

  for (let step = 1; step <= cycles; step++) {
    const cycle = state.cycle + step;
    for (const id of residents) {
      const activity = activityFor(id, state.layout, cycle % 6, wellbeing[id]?.energy ?? startingWellbeing.energy,
        wellbeing[id]?.mood ?? startingWellbeing.mood);
      wellbeing[id] = wellbeingAfterRoutine(wellbeing[id] ?? startingWellbeing, activity.kind);
      const { slot, scene } = activity;
      if (!slot) continue;

      const current = attributes[id] ?? 1;
      // Active play and climbing earn a coin more than resting or exploring.
      if (cycle % 2 === 0) {
        remainder += bonus;
        const activityCoins = activity.kind === 'play' || activity.kind === 'climb' ? 2 : 1;
        coins += activityCoins + Math.floor(remainder / 100);
        remainder %= 100;
      }
      gains[id] = (gains[id] ?? 0) + 1;
      attributes[id] = current + 1;
      if (scene && album[scene] === undefined) {
        album[scene] = processedAt - (cycles - step) * CYCLE_MS;
        discovered.push(scene);
        coins += scenes[scene].reward;
      }
    }

    const eventAt = processedAt - (cycles - step) * CYCLE_MS;
    if (state.cafe.level > 0 && state.cafe.open && cafeOrders.length < CAFE_ORDER_LIMIT
      && eventAt - lastGuestAt >= CAFE_GUEST_INTERVAL_MS) {
      const menu = state.cafe.menu.filter(entry => entry.enabled);
      if (menu.length) {
        const seed = Math.imul(eventAt ^ (orderSerial + 17), 2654435761) >>> 0;
        const item = menu[seed % menu.length];
        const service = state.cafe.crew.service;
        const calm = state.cafe.crew.calm;
        const patienceSkill = (service ? cafeSkill(state, 'service', service) : 0) + (calm ? cafeSkill(state, 'calm', calm) : 0);
        const patienceBonus = Math.min(30_000, patienceSkill * 100);
        orderSerial++;
        cafeOrders = [...cafeOrders, { id: `order-${orderSerial}`, customer: cafeCustomers[seed % cafeCustomers.length], item: item.id,
          createdAt: eventAt, expiresAt: eventAt + CAFE_ORDER_PATIENCE_MS + patienceBonus, step: 0, lastActionAt: 0 }];
        lastGuestAt = eventAt;
      }
    }

    for (const id of eligible) {
      if (pending.includes(id)) continue;
      const attempts = (lureProgress[id] ?? 0) + 1;
      if (attempts >= 3 || visitorRoll(state.album.home ?? 0, cycle, visitorIds.indexOf(id)) < .34) {
        pending.push(id);
        arrived.push(id);
        delete lureProgress[id];
      } else {
        lureProgress[id] = attempts;
      }
    }
  }

  const previous = state.recap;
  const recap = returning && (coins > 0 || arrived.length > 0 || previous)
    ? {
        elapsedMs: (previous?.elapsedMs ?? 0) + cycles * CYCLE_MS,
        coins: (previous?.coins ?? 0) + coins,
        scenes: [...(previous?.scenes ?? []), ...discovered],
        gains: Object.fromEntries(residents.map(id => [id, (previous?.gains[id] ?? 0) + (gains[id] ?? 0)])),
        ...(arrived.length || previous?.visitors?.length ? { visitors: [...(previous?.visitors ?? []), ...arrived] } : {}),
      }
    : previous;

  return { ...state, album, recap, processedAt, cycle: state.cycle + cycles, coins: state.coins + coins, bonusRemainder: remainder,
    attributes, wellbeing, visitors: pending, lureProgress, cafe: { ...state.cafe, orders: cafeOrders, orderSerial, lastGuestAt } };
}

export function applyAction(state: GameState, action: GameAction, now = state.processedAt): GameState {
  if (action.type === 'visit-feature') {
    const { property, feature } = action;
    const memories = state.propertyMemories?.[property];
    if (property !== currentProperty(state) || !state.residents.length
      || !propertyMemoryFeatures.includes(feature) || memories?.[feature] !== undefined
      || (action.cat !== undefined && !state.residents.includes(action.cat))) return state;
    return { ...state, coins: state.coins + 12,
      propertyMemories: { ...state.propertyMemories, [property]: { ...memories, [feature]: now } } };
  }
  if (action.type === 'buy-property' || action.type === 'move-home') {
    const { id } = action;
    const current = currentProperty(state);
    if (!propertyIds.includes(id) || id === current) return state;
    const buying = action.type === 'buy-property';
    const { price, level } = properties[id];
    if (buying === ownsProperty(state, id) || (buying && (state.coins < price || houseProgress(state).level < level))) return state;
    const otherHomes = { ...state.otherHomes, [current]: state.layout };
    delete otherHomes[id];
    return { ...state, property: id, otherHomes, layout: propertyLayout(state, id), coins: state.coins - (buying ? price : 0) };
  }
  if (action.type === 'dismiss-recap') return state.recap ? { ...state, recap: null } : state;
  if (action.type === 'adopt-first-cat') {
    const name = action.name.trim().slice(0, 20);
    if (state.residents.length || !starterCats.includes(action.cat) || !catIds.includes(action.appearance) || !name) return state;
    return { ...state, residents: [action.cat], attributes: { ...state.attributes, [action.cat]: 1 },
      wellbeing: { ...state.wellbeing, [action.cat]: { ...startingWellbeing } },
      customNames: { ...state.customNames, [action.cat]: name }, customLooks: { ...state.customLooks, [action.cat]: action.appearance } };
  }
  if (action.type === 'adopt') {
    const { cat } = action;
    if (!state.visitors.includes(cat) || state.residents.includes(cat) || state.residents.length >= residentLimit(state)) return state;
    return { ...state, visitors: state.visitors.filter(id => id !== cat), residents: [...state.residents, cat],
      attributes: { ...state.attributes, [cat]: 1 }, wellbeing: { ...state.wellbeing, [cat]: { ...startingWellbeing } } };
  }
  if (action.type === 'litter-start') {
    const [first, second] = action.parents;
    const requirements = litterUnlockRequirements(state);
    if (!requirements.house || !requirements.residents || !requirements.bonds || first === second
      || !state.residents.includes(first) || !state.residents.includes(second)
      || affectionProgress(state, first).level < 2 || affectionProgress(state, second).level < 2
      || state.litters.some(litter => !litter.completedAt)) return state;
    const serial = state.litters.length + 1;
    const parents: [CatId, CatId] = [first, second].sort() as [CatId, CatId];
    const kittens: LitterKitten[] = Array.from({ length: 3 }, (_, index) => ({
      id: `litter-${serial}-kitten-${index + 1}`, name: `Filhote ${index + 1}`,
      appearance: generatedAppearance(state.customLooks[parents[0]] ?? parents[0], state.customLooks[parents[1]] ?? parents[1], serial, index), care: [],
    }));
    return { ...state, litters: [...state.litters, { id: `litter-${serial}`, parents, createdAt: now, readyAt: now + LITTER_GESTATION_MS, kittens }] };
  }
  if (action.type === 'litter-care' || action.type === 'litter-name' || action.type === 'litter-adopt') {
    const litterIndex = state.litters.findIndex(litter => litter.id === action.litter && !litter.completedAt);
    if (litterIndex < 0) return state;
    const litter = state.litters[litterIndex];
    if (litterGestating(litter, now)) return state;
    const kittenIndex = litter.kittens.findIndex(kitten => kitten.id === action.kitten && !kitten.adoptedAt);
    if (kittenIndex < 0) return state;
    const kitten = litter.kittens[kittenIndex];
    let nextKitten = kitten;
    let coins = state.coins;
    if (action.type === 'litter-care') {
      if (!(['warm', 'feed', 'play'] as KittenCare[]).includes(action.care) || kitten.care.includes(action.care)) return state;
      nextKitten = { ...kitten, care: [...kitten.care, action.care] };
    } else if (action.type === 'litter-name') {
      const name = action.name.trim().slice(0, 20);
      if (!name) return state;
      nextKitten = { ...kitten, name };
    } else {
      if (!litterReadyForHome(kitten)) return state;
      nextKitten = { ...kitten, adoptedAt: now, poem: action.poem || kittenAdoptionPoem(kitten) };
      coins += 8;
    }
    const kittens = litter.kittens.map((candidate, index) => index === kittenIndex ? nextKitten : candidate);
    const complete = kittens.every(candidate => candidate.adoptedAt !== undefined);
    const litters = state.litters.map((candidate, index) => index === litterIndex
      ? { ...candidate, kittens, ...(complete ? { completedAt: now } : {}) } : candidate);
    return { ...state, litters, coins };
  }
  if (action.type === 'cafe-unlock') {
    const requirements = cafeUnlockRequirements(state);
    if (state.cafe.level > 0 || !Object.values(requirements).every(Boolean)) return state;
    return { ...state, coins: state.coins - 500, cafe: { ...upgradeCafe(undefined, now), level: 1, open: true } };
  }
  if (action.type === 'cafe-toggle') {
    if (state.cafe.level < 1) return state;
    return { ...state, cafe: { ...state.cafe, open: !state.cafe.open, lastGuestAt: !state.cafe.open ? now : state.cafe.lastGuestAt } };
  }
  if (action.type === 'cafe-assign') {
    if (state.cafe.level < 1 || (action.cat && !state.residents.includes(action.cat))) return state;
    if (action.cat && Object.entries(state.cafe.crew).some(([role, cat]) => role !== action.role && cat === action.cat)) return state;
    return { ...state, cafe: { ...state.cafe, crew: { ...state.cafe.crew, [action.role]: action.cat ?? undefined } } };
  }
  if (action.type === 'cafe-menu') {
    if (state.cafe.level < 1 || !cafeMenu[action.item] || !Number.isInteger(action.price) || action.price < 5 || action.price > 40) return state;
    const menu = state.cafe.menu.map(entry => entry.id === action.item ? { ...entry, enabled: action.enabled, price: action.price } : entry);
    if (!menu.some(entry => entry.enabled)) return state;
    return { ...state, cafe: { ...state.cafe, menu } };
  }
  if (action.type === 'cafe-prep') {
    const order = state.cafe.orders.find(candidate => candidate.id === action.order);
    if (!state.cafe.open || !order || order.expiresAt <= now || order.step >= cafeMenu[order.item].steps.length) return state;
    const worker = state.cafe.crew.play;
    const cooldown = Math.max(450, 1_200 - (worker ? Math.floor(cafeSkill(state, 'play', worker) / 100) * 200 : 0));
    if (order.lastActionAt && now - order.lastActionAt < cooldown) return state;
    return { ...state, cafe: { ...state.cafe, orders: state.cafe.orders.map(candidate => candidate.id === order.id
      ? { ...candidate, step: candidate.step + 1, lastActionAt: now } : candidate) } };
  }
  if (action.type === 'cafe-serve') {
    const order = state.cafe.orders.find(candidate => candidate.id === action.order);
    if (!state.cafe.open || !order || order.expiresAt <= now || order.step < cafeMenu[order.item].steps.length) return state;
    const entry = state.cafe.menu.find(candidate => candidate.id === order.item);
    if (!entry) return state;
    const supplyCost = CAFE_SUPPLY_COST[order.item];
    return { ...state, coins: state.coins + Math.max(0, entry.price + cafeOrderTip(state) - supplyCost),
      cafe: { ...state.cafe, orders: state.cafe.orders.filter(candidate => candidate.id !== order.id) } };
  }
  if (action.type === 'cafe-upgrade') {
    if (state.cafe.level >= 3 || !cafeUpgradeReady(state)) return state;
    const cost = state.cafe.level === 1 ? 900 : 1800;
    return { ...state, coins: state.coins - cost, cafe: { ...state.cafe, level: state.cafe.level + 1 } };
  }
  if (action.type === 'care') return applyCare(state, action, now);

  if (action.type === 'rotate') {
    if (!state.owned.includes(action.item) || !findItem(state.layout, action.item)) return state;
    const current = state.rotations?.[action.item] ?? 0;
    return { ...state, rotations: { ...state.rotations, [action.item]: (current + 1) % 4 } };
  }

  const { item } = action;
  if (action.type === 'buy') {
    const { cost, level } = furniture[item];
    if (state.owned.includes(item) || state.coins < cost || houseProgress(state).level < level) return state;
    return { ...state, coins: state.coins - cost, owned: [...state.owned, item] };
  }

  if (!state.owned.includes(item)) return state;
  const source = findItem(state.layout, item);
  const layout = { ...state.layout };

  if (action.type === 'store') {
    if (!source) return state;
    delete layout[source];
  } else {
    if (!slotById.has(action.slot)) return state;
    const target = layout[action.slot];
    if (source === action.slot || (target && !source)) return state;
    if (source) {
      if (target) layout[source] = target;
      else delete layout[source];
    }
    layout[action.slot] = item;
  }

  return { ...state, layout };
}

function applyCare(state: GameState, action: CareAction, now: number): GameState {
  const { cat, activity } = action;
  if (!state.residents.includes(cat)) return state;

  if (activity === 'memory') {
    const scene = memoryFor(cat);
    if (affectionProgress(state, cat).next || state.album[scene] !== undefined) return state;
    return { ...state, album: { ...state.album, [scene]: now }, coins: state.coins + scenes[scene].reward,
      wellbeing: { ...state.wellbeing, [cat]: changeWellbeing(catWellbeing(state, cat), 18, 5) } };
  }

  if (careWait(state, cat, now)) return state;
  const item = 'item' in action ? action.item : undefined;
  if (item && !findItem(state.layout, item)) return state;
  const favorite = item
    ? (cats[cat].favorites as readonly FurnitureId[]).includes(item)
    : !!practiceItem(cat, state.layout);
  if (activity === 'practice' && !favorite) return state;

  const practice = activity === 'practice' || (activity === 'explore' && favorite);
  const tired = activity === 'play' && catWellbeing(state, cat).energy < 30;
  const xp = activity === 'pet' ? 1 : activity === 'play' ? (tired ? 1 : 2) : practice ? 3 : 0;
  const points = activity === 'pet' ? 3 : activity === 'play' || practice ? 2 : 1;
  const careCoins = CARE_REWARD[activity];
  const affection = Math.min(affectionThresholds[affectionThresholds.length - 1], (state.affection[cat] ?? 0) + points);
  const firstPet = activity === 'pet' && state.album.bond === undefined;
  const moodGain = activity === 'pet' ? 16 : activity === 'play' ? (tired ? 8 : 18) : activity === 'practice' ? 8 : 7;
  const energyChange = activity === 'pet' ? 4 : activity === 'play' ? -14 : activity === 'practice' ? -10 : -6;
  return { ...state, lastCare: { ...state.lastCare, [cat]: now },
    attributes: { ...state.attributes, [cat]: (state.attributes[cat] ?? 1) + xp },
    affection: { ...state.affection, [cat]: affection },
    wellbeing: { ...state.wellbeing, [cat]: changeWellbeing(catWellbeing(state, cat), moodGain + (firstPet ? 8 : 0), energyChange) },
    coins: state.coins + careCoins + (firstPet ? scenes.bond.reward : 0),
    album: firstPet ? { ...state.album, bond: now } : state.album };
}
