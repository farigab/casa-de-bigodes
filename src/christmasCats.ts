export function christmasActive(now = Date.now()) {
  const date = new Date(now);
  return date.getFullYear() >= 2026 && date.getMonth() === 11 && date.getDate() <= 25;
}

export function nextChristmasChange(now = Date.now()) {
  const year = Math.max(2026, new Date(now).getFullYear());
  if (christmasActive(now)) return +new Date(year, 11, 26);
  const start = +new Date(year, 11, 1);
  return now < start ? start : +new Date(year + 1, 11, 1);
}

// Only the scenery uses evening light. The clock and simulation keep local time.
export function sceneryTime(now: number, festive: boolean) {
  return festive ? new Date(now).setHours(21, 0, 0, 0) : now;
}

export function newYearActive(now = Date.now()) {
  const date = new Date(now);
  return (date.getFullYear() >= 2026 && date.getMonth() === 11 && date.getDate() >= 26)
    || (date.getFullYear() >= 2027 && date.getMonth() === 0 && date.getDate() === 1);
}

export function festival(now = Date.now()): 'christmas' | 'newYear' | null {
  return newYearActive(now) ? 'newYear' : christmasActive(now) ? 'christmas' : null;
}

export function festivalYear(now = Date.now()) {
  const date = new Date(now);
  return date.getFullYear() + Number(date.getMonth() === 11 && date.getDate() >= 26);
}

export function nextFestivalChange(now = Date.now()) {
  return newYearActive(now) ? +new Date(festivalYear(now), 0, 2) : nextChristmasChange(now);
}

export const bayFeatures = {
  flowerbed: 'Jasmim do cais', pond: 'Fonte da baía',
  activity: 'Cheirando o jasmim', drink: 'Bebendo na fonte da baía',
};
