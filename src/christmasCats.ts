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
