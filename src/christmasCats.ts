const start = new Date(2026, 11, 23).getTime();
const end = new Date(2026, 11, 26).getTime();

export function christmasActive(now = Date.now()) {
  return now >= start && now < end;
}
export function nextChristmasChange(now = Date.now()) {
  return now < start ? start : now < end ? end : undefined;
}

// Only the scenery uses evening light. The clock and simulation keep local time.
export function sceneryTime(now: number, festive: boolean) {
  return festive ? new Date(now).setHours(21, 0, 0, 0) : now;
}
