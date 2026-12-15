import {
  cats, catGenes, catIds, furniture, sceneIds, scenes, slots, starterCats, visitorIds, visitors,
  type CatId, type FurnitureId, type SceneId, type SlotId, type VisitorId,
  type CatGenes,
} from './catalog.ts';
import { slotById } from './house.ts';
import { currentProperty, ownsProperty, properties, propertyIds, propertyLayout, type PropertyId } from './properties.ts';

export const CYCLE_MS = 60_000;
export const MAX_AWAY_MS = 8 * 60 * 60 * 1000;
export const CARE_MS = 60_000;
export const CARE_REWARD = { pet: 2, play: 3, practice: 3, explore: 1 } as const;
export const SAVE_KEY = 'casa-de-bigodes:v10';
export const LEGACY_SAVE_KEYS = ['casa-de-bigodes:v9', 'casa-de-bigodes:v8', 'casa-de-bigodes:v7', 'casa-de-bigodes:v6', 'casa-de-bigodes:v5', 'casa-de-bigodes:v4', 'casa-de-bigodes:v3', 'casa-de-bigodes:v2', 'casa-de-bigodes:v1'] as const;
export const BREED_COST = 120;
export const GESTATION_MS = 5 * 60_000;
export const KITTEN_GROWTH_MS = 30 * 60_000;
export const CAFE_ORDER_PATIENCE_MS = 90_000;
export const CAFE_GUEST_INTERVAL_MS = 30_000;
export const CAFE_ORDER_LIMIT = 3;
export const CAFE_SUPPLY_COST = { latte: 7, tea: 4, cake: 8, 'fish-cookie': 6 } as const;
export type Kitten = { id: string; name: string; parents: [CatId, CatId]; genes: CatGenes; bornAt: number; adultAt: number; portrait: CatId };
export type Litter = { parents: [CatId, CatId]; dueAt: number };
export type CafeRole = 'service' | 'discovery' | 'play' | 'calm';
export type CafeWorkerId = CatId | string;
export type CafeMenuId = 'latte' | 'tea' | 'cake' | 'fish-cookie';
export type CafeMenuEntry = { id: CafeMenuId; enabled: boolean; price: number };
export type CafeOrder = { id: string; customer: string; item: CafeMenuId; createdAt: number; expiresAt: number; step: number; lastActionAt: number };
export type CafeState = { level: number; open: boolean; crew: Partial<Record<CafeRole, CafeWorkerId>>; menu: CafeMenuEntry[]; orders: CafeOrder[]; orderSerial: number; lastGuestAt: number };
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
  return { level: cafe?.level ?? 0, open: cafe?.open ?? false, crew: cafe?.crew ?? {},
    menu: cafe?.menu ?? defaultCafeMenu(), orders: cafe?.orders ?? [], orderSerial: cafe?.orderSerial ?? 0, lastGuestAt: cafe?.lastGuestAt ?? now };
}
export const cafeRoles: CafeRole[] = ['service', 'discovery', 'play', 'calm'];
export type OfflineTaskKind = 'garden' | 'search' | 'welcome';
export type OfflineTask = { kind: OfflineTaskKind; startedAt: number; collectedAt: number; bankedCoins?: number };
export const offlineTaskKinds: OfflineTaskKind[] = ['garden', 'search', 'welcome'];
export const TASK_COLLECT_INTERVAL_MS = 10 * 60_000;

export type Layout = Partial<Record<SlotId, FurnitureId>>;
type CatPoints = Partial<Record<string, number>>;
export type Recap = { elapsedMs: number; coins: number; scenes: SceneId[]; gains: CatPoints; visitors?: VisitorId[] };
export type GameState = {
  version: 10;
  coins: number;
  processedAt: number;
  cycle: number;
  owned: FurnitureId[];
  layout: Layout;
  property?: PropertyId;
  otherHomes?: Partial<Record<PropertyId, Layout>>;
  bonusRemainder?: number;
  attributes: CatPoints;
  affection: CatPoints;
  album: Partial<Record<SceneId, number>>;
  recap: Recap | null;
  residents: CatId[];
  visitors: VisitorId[];
  lureProgress: Partial<Record<VisitorId, number>>;
  lastCare: CatPoints;
  litter: Litter | null;
  kittens: Kitten[];
  cafe: CafeState;
  customNames: Partial<Record<CatId, string>>;
  customLooks: Partial<Record<CatId, CatId>>;
  tasks: Partial<Record<CatId, OfflineTask>>;
};

export type ActivityKind = 'idle' | 'rest' | 'climb' | 'play';
export type Activity = { slot?: SlotId; label: string; scene?: SceneId; kind: ActivityKind };
export type CareAction = { type: 'care'; cat: CatId } & (
  { activity: 'pet' | 'memory' | 'play' }
  | { activity: 'practice'; item?: FurnitureId }
  | { activity: 'explore'; item: FurnitureId }
);
export type GameAction =
  | { type: 'buy-property'; id: PropertyId }
  | { type: 'move-home'; id: PropertyId }
  | { type: 'buy'; item: FurnitureId }
  | { type: 'place'; item: FurnitureId; slot: SlotId }
  | { type: 'store'; item: FurnitureId }
  | CareAction
  | { type: 'adopt'; cat: VisitorId }
  | { type: 'adopt-first-cat'; cat: CatId; appearance: CatId; name: string }
  | { type: 'breed'; parents: [CatId, CatId] }
  | { type: 'cafe-unlock' }
  | { type: 'cafe-toggle' }
  | { type: 'cafe-assign'; role: CafeRole; cat: CafeWorkerId | null }
  | { type: 'cafe-menu'; item: CafeMenuId; enabled: boolean; price: number }
  | { type: 'cafe-prep'; order: string }
  | { type: 'cafe-serve'; order: string }
  | { type: 'cafe-upgrade' }
  | { type: 'task-assign'; cat: CatId; kind: OfflineTaskKind | null }
  | { type: 'task-collect'; cat: CatId }
  | { type: 'dismiss-recap' };

export function newGame(now: number): GameState {
  return {
    version: 10,
    coins: 30,
    processedAt: now,
    cycle: 0,
    owned: ['scratcher', 'pillow'],
    layout: { back: 'scratcher', left: 'pillow' },
    attributes: {},
    affection: {},
    album: { home: now },
    recap: null,
    residents: [],
    visitors: [],
    lureProgress: {},
    lastCare: {},
    litter: null,
    kittens: [],
    cafe: { level: 0, open: false, crew: {}, menu: defaultCafeMenu(), orders: [], orderSerial: 0, lastGuestAt: now },
    customNames: {},
    customLooks: {},
    tasks: {},
  };
}

export function restoreGame(value: unknown): GameState | null {
  const save = value as (Partial<Omit<GameState, 'version'>> & { version?: number }) | null;
  if (!save || (save.version !== 1 && save.version !== 2 && save.version !== 3 && save.version !== 4 && save.version !== 5 && save.version !== 6 && save.version !== 7 && save.version !== 8 && save.version !== 9 && save.version !== 10) || !Number.isFinite(save.processedAt)
    || !Number.isFinite(save.coins) || !Number.isSafeInteger(save.cycle)
    || !Array.isArray(save.owned) || !save.layout || !save.attributes || !save.album) return null;

  if (save.version === 1) {
    return { ...newGame(save.processedAt!), ...save, affection: {}, tasks: {}, customLooks: {}, version: 10 };
  }

  if (!Array.isArray(save.residents) || !Array.isArray(save.visitors) || !save.lureProgress || !save.lastCare) return null;
  if (save.version === 2) return { ...save, affection: {}, version: 10, litter: null, kittens: [], cafe: upgradeCafe(undefined, save.processedAt!), customNames: {}, tasks: {}, customLooks: {} } as GameState;
  if (save.version === 3) return { ...save, version: 10, litter: null, kittens: [], cafe: upgradeCafe(undefined, save.processedAt!), customNames: {}, tasks: {}, customLooks: {} } as GameState;
  if (save.version === 4) return { ...save, version: 10, cafe: upgradeCafe(undefined, save.processedAt!), customNames: {}, tasks: {}, customLooks: {} } as GameState;
  if (save.version === 5) return { ...save, version: 10, cafe: upgradeCafe(save.cafe, save.processedAt!), customNames: {}, tasks: {}, customLooks: {} } as GameState;
  if (save.version === 6) return { ...save, version: 10, cafe: upgradeCafe(save.cafe, save.processedAt!), tasks: {}, customLooks: {} } as GameState;
  if (save.version === 7) return { ...save, version: 10, cafe: upgradeCafe(save.cafe, save.processedAt!), customLooks: {} } as GameState;
  if (!save.affection || !Array.isArray(save.kittens) || !('litter' in save) || !save.cafe || !save.customNames || !save.tasks || !save.customLooks) return null;
  const cafe = upgradeCafe(save.cafe, save.processedAt!);
  if (save.property !== undefined && !propertyIds.includes(save.property)) return null;
  return { ...save, version: 10, cafe, kittens: save.kittens.map(kitten => ({ ...kitten, adultAt: kitten.adultAt ?? kitten.bornAt + KITTEN_GROWTH_MS })) } as GameState;
}

export function kittenIsAdult(kitten: Kitten, now: number) { return now >= kitten.adultAt; }
export function cafeWorkerName(state: GameState, id: CafeWorkerId) {
  return state.kittens.find(kitten => kitten.id === id)?.name ?? catName(state, id as CatId);
}
function workerGenes(state: GameState, id: CafeWorkerId): CatGenes | undefined {
  return state.kittens.find(kitten => kitten.id === id)?.genes ?? catGenes[id as CatId];
}

export function catAppearance(state: GameState, cat: CatId): CatId {
  return state.customLooks[cat] ?? cat;
}

const taskGene: Record<OfflineTaskKind, keyof CatGenes> = { garden: 'agility', search: 'curiosity', welcome: 'sociability' };
export const offlineTaskInfo: Record<OfflineTaskKind, { title: string; verb: string; trait: string; description: string }> = {
  garden: { title: 'Cuidar do jardim', verb: 'Jardinagem', trait: 'Agilidade', description: 'Regar vasos e organizar o cantinho verde.' },
  search: { title: 'Explorar a vizinhança', verb: 'Exploração', trait: 'Curiosidade', description: 'Investigar trilhas e trazer pequenas descobertas.' },
  welcome: { title: 'Receber visitantes', verb: 'Acolhimento', trait: 'Sociabilidade', description: 'Fazer companhia a quem passa pela casa.' },
};

export function taskCoinsPerHour(state: GameState, cat: CatId, kind: OfflineTaskKind) {
  const rarityBonus = { Comum: 0, Incomum: 1, Raro: 2, Épico: 3 }[cats[cat].rarity];
  const levelBonus = Math.max(0, catProgress(state.attributes[cat] ?? 1).level - 1) * 2;
  return 4 + Math.round(catGenes[cat][taskGene[kind]] * 4) + Math.floor(levelBonus / 2) + rarityBonus;
}

export function taskReward(state: GameState, cat: CatId, now: number) {
  const task = state.tasks[cat];
  if (!task) return 0;
  const elapsed = Math.min(MAX_AWAY_MS, Math.max(0, now - task.collectedAt));
  return (task.bankedCoins ?? 0) + Math.floor(elapsed / TASK_COLLECT_INTERVAL_MS * taskCoinsPerHour(state, cat, task.kind) / 6);
}

export function catName(state: GameState | undefined, cat: CatId) {
  return state?.customNames[cat] ?? cats[cat].name;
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
  const genes = workerGenes(state, cat);
  if (!genes) return 0;
  const gene = genes[roleGene[role]];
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
export function visitorUnlockSteps(state: GameState, cat: VisitorId): VisitorUnlockStep[] {
  const rule = visitors[cat];
  const steps: VisitorUnlockStep[] = rule.items.map((item, index) => {
    const requiredSlot = index === 0 && 'slot' in rule ? rule.slot : undefined;
    const placedSlot = requiredSlot
      ? slots.find(slot => slot.feature === slotById.get(requiredSlot)?.feature && state.layout[slot.id] === item)
      : slots.find(slot => state.layout[slot.id] === item);
    const place = requiredSlot ? ` no ${slotById.get(requiredSlot)?.name ?? 'lugar indicado'}` : '';
    return { label: `${furniture[item].name}${place}`, done: !!placedSlot };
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
  const make = (id: string, title: string, story: string, progress: number, goal: number) => ({ id, title, story, progress: Math.min(progress, goal), goal, complete: progress >= goal });
  return [
    make('first-purr', 'O primeiro ronrom', 'Um cafuné e uma confiança que começa a nascer.', Number(state.album.bond !== undefined), 1),
    make('album', 'Pequenas histórias, casa inteira', 'Cada cantinho guarda uma lembrança nova.', Object.keys(state.album).length, sceneIds.length),
    make('bonds', 'Laços que florescem', 'A confiança cresce no tempo partilhado.', bonded, Math.min(4, catIds.length)),
    make('visitors', 'Porta sempre aberta', 'Cada bilhete pode virar um novo lugar à mesa.', state.residents.length, catIds.length),
    make('talents', 'Talentos em harmonia', 'Quatro jeitos de cuidar fazem a casa cantar.', masteredTraits, 4),
  ];
}

export function cafeUnlockRequirements(state: GameState) {
  const traits: Array<{ name: string; attribute: string }> = [
    { name: 'Agilidade', attribute: 'Agilidade' }, { name: 'Curiosidade', attribute: 'Curiosidade' },
    { name: 'Calma', attribute: 'Calma' }, { name: 'Sociabilidade', attribute: 'Sociabilidade' },
  ];
  return {
    album: Object.keys(state.album).length >= sceneIds.length,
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

export function activityFor(cat: CatId, layout: Layout, cycle: number): Activity {
  const toy = findItem(layout, 'toy');
  if (toy && cycle % 3 === 0) {
    if (cat === 'canela' || cat === 'nina' || cat === 'moka' || cat === 'salem') return { slot: toy, label: 'Brincando com penas', scene: 'play', kind: 'play' };
    if (cat === 'pingo') return { slot: toy, label: 'Perseguindo as penas', scene: 'chase', kind: 'play' };
  }

  const place = (item: FurnitureId, label: string, kind: ActivityKind, scene?: SceneId): Activity | undefined => {
    const slot = findItem(layout, item);
    return slot ? { slot, label, kind, scene } : undefined;
  };
  const idle: Activity = { label: 'Passeando pela sala', kind: 'idle' };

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
  if (state.litter && state.litter.dueAt <= now) {
    const litter = state.litter;
    const seed = Math.imul(litter.dueAt ^ litter.parents[0].length, 2654435761) >>> 0;
    const count = Math.min(1 + seed % 2, 4 - state.kittens.length);
    const kittens: Kitten[] = Array.from({ length: count }, (_, index) => {
      const [a, b] = litter.parents;
      const genes = Object.fromEntries(Object.keys(catGenes[a]).map(key => {
        const gene = key as keyof CatGenes;
        const wobble = (((seed >>> (index + 1)) & 15) - 7) / 100;
        return [gene, Math.max(0, Math.min(1, (catGenes[a][gene] + catGenes[b][gene]) / 2 + wobble))];
      })) as CatGenes;
      return { id: `kitten-${litter.dueAt}-${index}`, name: `Filhote ${state.kittens.length + index + 1}`,
        parents: litter.parents, genes, bornAt: litter.dueAt, adultAt: litter.dueAt + KITTEN_GROWTH_MS, portrait: index % 2 ? b : a };
    });
    state = { ...state, litter: null, kittens: [...state.kittens, ...kittens] };
  }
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
  const eligible = visitorIds.filter(id => !residents.includes(id) && !pending.includes(id)
    && visitorReady(id, state.layout) && rareVisitorReady(state, id));
  const activityPlan = residents.map(id => ({
    id,
    activities: Array.from({ length: 6 }, (_, index) => activityFor(id, state.layout, index)),
  }));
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
    for (const { id, activities } of activityPlan) {
      const { slot, scene } = activities[cycle % 6];
      if (!slot) continue;

      const current = attributes[id] ?? 1;
      // Give one coin every other cycle to slow passive income.
      if (cycle % 2 === 0) {
        remainder += bonus;
        coins += 1 + Math.floor(remainder / 100);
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
    attributes, visitors: pending, lureProgress, cafe: { ...state.cafe, orders: cafeOrders, orderSerial, lastGuestAt } };
}

export function applyAction(state: GameState, action: GameAction, now = state.processedAt): GameState {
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
  if (action.type === 'task-assign') {
    if (!state.residents.includes(action.cat)) return state;
    const current = state.tasks[action.cat];
    if (action.kind === null) {
      if (!current) return state;
      const earned = taskReward(state, action.cat, now);
      const tasks = { ...state.tasks };
      delete tasks[action.cat];
      return { ...state, coins: state.coins + earned, tasks };
    }
    if (!offlineTaskKinds.includes(action.kind)) return state;
    if (current?.kind === action.kind) return state;
    const bankedCoins = current ? taskReward(state, action.cat, now) : 0;
    return { ...state, tasks: { ...state.tasks, [action.cat]: { kind: action.kind, startedAt: now, collectedAt: now, bankedCoins } } };
  }
  if (action.type === 'task-collect') {
    if (!state.residents.includes(action.cat)) return state;
    const amount = taskReward(state, action.cat, now);
    const task = state.tasks[action.cat];
    if (!task || amount < 1) return state;
    return { ...state, coins: state.coins + amount,
      tasks: { ...state.tasks, [action.cat]: { ...task, collectedAt: now, bankedCoins: 0 } } };
  }
  if (action.type === 'adopt-first-cat') {
    const name = action.name.trim().slice(0, 20);
    if (state.residents.length || !starterCats.includes(action.cat) || !catIds.includes(action.appearance) || !name) return state;
    return { ...state, residents: [action.cat], attributes: { ...state.attributes, [action.cat]: 1 },
      customNames: { ...state.customNames, [action.cat]: name }, customLooks: { ...state.customLooks, [action.cat]: action.appearance } };
  }
  if (action.type === 'adopt') {
    const { cat } = action;
    if (!state.visitors.includes(cat) || state.residents.includes(cat) || state.residents.length >= residentLimit(state)) return state;
    return { ...state, visitors: state.visitors.filter(id => id !== cat), residents: [...state.residents, cat],
      attributes: { ...state.attributes, [cat]: 1 } };
  }
  if (action.type === 'breed') {
    const [a, b] = action.parents;
    if (state.litter || a === b || !state.residents.includes(a) || !state.residents.includes(b)
      || state.coins < BREED_COST || state.kittens.length >= 4
      || affectionProgress(state, a).level < 3 || affectionProgress(state, b).level < 3) return state;
    return { ...state, coins: state.coins - BREED_COST, litter: { parents: [a, b], dueAt: now + GESTATION_MS } };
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
    const kitten = action.cat ? state.kittens.find(candidate => candidate.id === action.cat) : undefined;
    if (state.cafe.level < 1 || (action.cat && !state.residents.includes(action.cat as CatId)
      && (!kitten || !kittenIsAdult(kitten, now)))) return state;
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
    return { ...state, album: { ...state.album, [scene]: now }, coins: state.coins + scenes[scene].reward };
  }

  if (careWait(state, cat, now)) return state;
  const item = 'item' in action ? action.item : undefined;
  if (item && !findItem(state.layout, item)) return state;
  const favorite = item
    ? (cats[cat].favorites as readonly FurnitureId[]).includes(item)
    : !!practiceItem(cat, state.layout);
  if (activity === 'practice' && !favorite) return state;

  const practice = activity === 'practice' || (activity === 'explore' && favorite);
  const xp = activity === 'pet' ? 1 : activity === 'play' ? 2 : practice ? 3 : 0;
  const points = activity === 'pet' ? 3 : activity === 'play' || practice ? 2 : 1;
  const careCoins = CARE_REWARD[activity];
  const affection = Math.min(affectionThresholds[affectionThresholds.length - 1], (state.affection[cat] ?? 0) + points);
  const firstPet = activity === 'pet' && state.album.bond === undefined;
  return { ...state, lastCare: { ...state.lastCare, [cat]: now },
    attributes: { ...state.attributes, [cat]: (state.attributes[cat] ?? 1) + xp },
    affection: { ...state.affection, [cat]: affection },
    coins: state.coins + careCoins + (firstPet ? scenes.bond.reward : 0),
    album: firstPet ? { ...state.album, bond: now } : state.album };
}
