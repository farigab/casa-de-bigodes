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
  const dawn = smoothstep(4 * 60 + 30, 6 * 60, minutes) * (1 - smoothstep(6 * 60, 8 * 60, minutes));
  const dusk = smoothstep(16 * 60, 18 * 60, minutes) * (1 - smoothstep(18 * 60, 20 * 60, minutes));
  let color = mix([192, 207, 201], [219, 227, 202], daylightAt(timestamp));
  color = mix(color, [237, 211, 185], dawn * .52);
  color = mix(color, [218, 188, 178], dusk * .5);
  const lightWash = rgb(mix(color, [255, 235, 189], .18 + daylightAt(timestamp) * .28));
  const coolWash = rgb(mix(color, [169, 190, 177], .36));
  return `radial-gradient(ellipse at 62% 30%, ${lightWash}, transparent 63%), radial-gradient(ellipse at 100% 100%, ${coolWash}, transparent 74%), linear-gradient(145deg, ${rgb(color)}, ${rgb(mix(color, [241, 232, 206], .42))})`;
}
