// Order within an edition year, newest first. The Virada is filed in January.
export const festivals = {
  christmas: {
    name: 'Vila de Natal', article: 'a', short: 'Natal', collection: 'de Natal',
    storage: 'natal', firstYear: 2026,
  },
  halloween: {
    name: 'Vila das Abóboras', article: 'a', short: 'Halloween', collection: 'de Halloween',
    storage: 'halloween', firstYear: 2027,
  },
  junina: {
    name: 'Arraiá dos Bigodes', article: 'o', short: 'Arraiá', collection: 'do Arraiá',
    storage: 'junina', firstYear: 2027,
  },
  pascoa: {
    name: 'Jardim de Páscoa', article: 'o', short: 'Páscoa', collection: 'de Páscoa',
    storage: 'pascoa', firstYear: 2027,
  },
  carnaval: {
    name: 'Bloco dos Bigodes', article: 'o', short: 'Carnaval', collection: 'de Carnaval',
    storage: 'carnaval', firstYear: 2027,
  },
  newYear: {
    name: 'Baía da Virada', article: 'a', short: 'Virada', collection: 'da Virada',
    storage: 'virada', firstYear: 2027,
  },
} as const;
export type Festival = keyof typeof festivals;
export const festivalKinds = Object.keys(festivals) as Festival[];

// Gregorian computus (Meeus/Jones/Butcher). March 32 represents April 1.
// Match easterInMarch in the server. Use civil dates even across DST changes.
function easterInMarch(year: number) {
  const century = Math.floor(year / 100), cycle = year % 19;
  const correction = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3);
  const moon = (19 * cycle + century - Math.floor(century / 4) - correction + 15) % 30;
  const week = (32 + 2 * (century % 4) + 2 * Math.floor(year % 100 / 4) - moon - year % 4) % 7;
  const exception = Math.floor((cycle + 11 * moon + 22 * week) / 451);
  return 22 + moon + week - 7 * exception;
}

// Each edition includes its first day and ends at midnight after its last day.
function calendar(year: number) {
  const easter = easterInMarch(year);
  const date = (month: number, day: number) => +new Date(year, month - 1, day);
  return {
    newYear: { start: +new Date(year - 1, 11, 26), end: date(1, 2) },
    carnaval: { start: date(3, easter - 51), end: date(3, easter - 46) },
    pascoa: { start: date(3, easter - 7), end: date(3, easter + 1) },
    junina: { start: date(6, 1), end: date(6, 25) },
    halloween: { start: date(10, 15), end: date(11, 1) },
    christmas: { start: date(12, 1), end: date(12, 26) },
  } satisfies Record<Festival, { start: number; end: number }>;
}

export function festivalDeadline(kind: Festival, year: number) {
  return new Date(calendar(year)[kind].end - 1)
    .toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1º ');
}

export function christmasActive(now = Date.now()) {
  return festival(now) === 'christmas';
}

export function newYearActive(now = Date.now()) {
  return festival(now) === 'newYear';
}

export function nextChristmasChange(now = Date.now()) {
  const year = Math.max(festivals.christmas.firstYear, new Date(now).getFullYear());
  const { start, end } = calendar(year).christmas;
  if (now < start) return start;
  return now < end ? end : calendar(year + 1).christmas.start;
}

// Only the scenery uses evening light. The clock and simulation keep local time.
export function sceneryTime(now: number, festive: boolean) {
  return festive ? new Date(now).setHours(21, 0, 0, 0) : now;
}

// Cat animation asks for the costume on every frame. A local date is enough
// to identify the active festival, including after a timezone change.
let costumeDay = 0;
let activeFestival: Festival | null = null;
export function festival(now = Date.now()): Festival | null {
  const date = new Date(now);
  const day = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  if (day === costumeDay) return activeFestival;
  const year = festivalYear(now);
  const dates = calendar(year);
  costumeDay = day;
  activeFestival = festivalKinds.find(kind => year >= festivals[kind].firstYear
    && dates[kind].start <= now && now < dates[kind].end) ?? null;
  return activeFestival;
}

export function festivalYear(now = Date.now()) {
  const date = new Date(now);
  return date.getFullYear() + Number(date.getMonth() === 11 && date.getDate() >= 26);
}

export function nextFestivalChange(now = Date.now()) {
  const year = Math.max(festivalYear(now), festivals.christmas.firstYear);
  const dates = calendar(year);
  return Math.min(...festivalKinds.filter(kind => year >= festivals[kind].firstYear)
    .flatMap(kind => [dates[kind].start, dates[kind].end]).filter(time => time > now));
}

const features = {
  carnaval: {
    flowerbed: 'Canteiro de fitas', pond: 'Fonte das serpentinas',
    activity: 'Seguindo as fitas', drink: 'Olhando as serpentinas',
  },
  pascoa: {
    flowerbed: 'Canteiro de ovinhos', pond: 'Fonte das margaridas',
    activity: 'Procurando ovinhos', drink: 'Olhando as margaridas',
  },
  newYear: {
    flowerbed: 'Jasmim do cais', pond: 'Fonte da baía',
    activity: 'Cheirando o jasmim', drink: 'Bebendo na fonte da baía',
  },
  junina: {
    flowerbed: 'Canteiro de girassóis', pond: 'Fonte dos barquinhos',
    activity: 'Cheirando os girassóis', drink: 'Olhando os barquinhos',
  },
  halloween: {
    flowerbed: 'Canteiro de abóboras', pond: 'Fonte encantada',
    activity: 'Investigando as abóboras', drink: 'Olhando a água encantada',
  },
};

export function festivalFeatures(kind: Festival | null) {
  return kind && kind !== 'christmas' ? features[kind] : null;
}
