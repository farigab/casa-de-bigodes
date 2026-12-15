export type DayPhase = 'dawn' | 'morning' | 'afternoon' | 'dusk' | 'night' | 'late-night';

export const dayPhases: Record<DayPhase, { label: string; icon: string }> = {
  dawn: { label: 'Amanhecendo', icon: '🌅' },
  morning: { label: 'Sol da manhã', icon: '☀️' },
  afternoon: { label: 'Sol da tarde', icon: '🌤️' },
  dusk: { label: 'Anoitecendo', icon: '🌇' },
  night: { label: 'Noite', icon: '🌙' },
  'late-night': { label: 'Madrugada', icon: '🌙' },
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
