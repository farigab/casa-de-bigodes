import dawnIcon from './assets/clock/dawn.svg';
import sunIcon from './assets/clock/sun.svg';
import duskIcon from './assets/clock/dusk.svg';
import nightIcon from './assets/clock/night.svg';

export type DayPhase = 'dawn' | 'morning' | 'afternoon' | 'dusk' | 'night' | 'late-night';

export const dayPhases: Record<DayPhase, { label: string; icon: string }> = {
  dawn: { label: 'Amanhecendo', icon: dawnIcon },
  morning: { label: 'Sol da manhã', icon: sunIcon },
  afternoon: { label: 'Sol da tarde', icon: sunIcon },
  dusk: { label: 'Anoitecendo', icon: duskIcon },
  night: { label: 'Noite', icon: nightIcon },
  'late-night': { label: 'Madrugada', icon: nightIcon },
};

const localClock = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

function smoothstep(from: number, to: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function dayPhaseAt(timestamp: number) {
  const date = new Date(timestamp);
  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const phase: DayPhase = minutes < 5 * 60 ? 'late-night'
    : minutes < 7 * 60 ? 'dawn'
      : minutes < 12 * 60 ? 'morning'
        : minutes < 17 * 60 ? 'afternoon'
          : minutes < 20 * 60 ? 'dusk' : 'night';
  return { ...dayPhases[phase], phase, time: localClock.format(date) };
}

export function daylightAt(timestamp: number) {
  const date = new Date(timestamp);
  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const sunrise = smoothstep(5 * 60, 7 * 60, minutes);
  const sunset = 1 - smoothstep(17 * 60, 20 * 60, minutes);
  return sunrise * sunset;
}

function mix(a: readonly number[], b: readonly number[], amount: number) {
  return a.map((channel, index) => Math.round(channel + (b[index] - channel) * amount));
}

function rgb(color: readonly number[]) {
  return `rgb(${color.join(' ')})`;
}

export function worldBackdropAt(timestamp: number) {
  const date = new Date(timestamp);
  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const palette: readonly [number, readonly number[]][] = [
    [0, [171, 183, 201]],       // blue-gray midnight
    [4 * 60 + 30, [169, 179, 199]],
    [5 * 60, [188, 177, 193]], // old rose in the first light
    [6 * 60, [219, 186, 173]],
    [7 * 60, [229, 221, 198]], // cream and sage morning
    [12 * 60, [230, 231, 211]],
    [16 * 60, [222, 224, 199]],
    [17 * 60, [219, 193, 171]], // warm sand at sunset
    [18 * 60 + 30, [198, 171, 174]],
    [20 * 60, [174, 184, 201]], // blue twilight
    [24 * 60, [171, 183, 201]],
  ];
  const upper = palette.findIndex(([minute]) => minutes < minute);
  const fromIndex = Math.max(0, upper - 1);
  const [fromMinute, fromColor] = palette[fromIndex];
  const [toMinute, toColor] = palette[Math.min(palette.length - 1, upper < 0 ? palette.length - 1 : upper)];
  const progress = smoothstep(fromMinute, toMinute, minutes);
  const color = mix(fromColor, toColor, progress);

  const phase = dayPhaseAt(timestamp).phase;
  const [warmPigment, coolPigment] = phase === 'late-night'
    ? [[215, 177, 184], [151, 171, 199]]
    : phase === 'dawn'
      ? [[244, 196, 168], [176, 165, 192]]
      : phase === 'morning'
        ? [[255, 239, 202], [180, 204, 175]]
        : phase === 'afternoon'
          ? [[248, 224, 176], [164, 195, 158]]
          : phase === 'dusk'
            ? [[225, 172, 160], [145, 154, 185]]
            : [[211, 183, 160], [125, 144, 176]];
  const warmWash = rgb(mix(color, warmPigment, .48));
  const coolWash = rgb(mix(color, coolPigment, .58));
  const paperLight = rgb(mix(color, [255, 247, 222], .52));
  const paperShade = rgb(mix(color, coolPigment, .25));
  return `radial-gradient(ellipse at 13% 12%, ${warmWash} 0%, transparent 43%), radial-gradient(ellipse at 87% 72%, ${coolWash} 0%, transparent 52%), radial-gradient(ellipse at 54% 108%, ${paperLight} 0%, transparent 57%), repeating-linear-gradient(2deg, #665c4810 0 1px, transparent 1px 5px), linear-gradient(145deg, ${rgb(color)}, ${paperShade})`;
}
