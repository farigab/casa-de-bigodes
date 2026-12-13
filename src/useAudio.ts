import { useEffect, useRef, useState } from 'react';

const storageKey = 'casa-de-bigodes:audio:v1';
type Settings = { music: boolean; effects: boolean; volume: number };
export type SoundEffect = 'pet' | 'play' | 'move' | 'adopt' | 'reward';

const defaults: Settings = { music: false, effects: false, volume: .55 };

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return defaults;
    const saved = JSON.parse(raw) as Partial<Settings>;
    return {
      music: !!saved.music,
      effects: !!saved.effects,
      volume: typeof saved.volume === 'number' ? Math.max(0, Math.min(1, saved.volume)) : defaults.volume,
    };
  } catch { return defaults; }
}

function tone(context: AudioContext, output: AudioNode, frequency: number, start: number, length: number,
  volume: number, wave: OscillatorType = 'sine') {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), start + .035);
  gain.gain.exponentialRampToValueAtTime(.0001, start + length);
  oscillator.connect(gain);
  gain.connect(output);
  oscillator.start(start);
  oscillator.stop(start + length + .025);
}

function makeEngine() {
  const context = new AudioContext();
  const master = context.createGain();
  const effects = context.createGain();
  master.gain.value = .72;
  effects.gain.value = .45;
  effects.connect(master);
  master.connect(context.destination);
  const backgroundMusic = new Audio('/bgm/abdipr-cozy-room-piano-jazz-lo-fi-259193.mp3');
  backgroundMusic.loop = true;
  backgroundMusic.preload = 'none';

  return {
    context,
    configure(settings: Settings) {
      master.gain.setTargetAtTime(settings.volume * .72, context.currentTime, .06);
      effects.gain.setTargetAtTime(settings.effects ? .45 : .0001, context.currentTime, .04);
      backgroundMusic.volume = settings.volume * .55;
      if (settings.music) void backgroundMusic.play().catch(() => {});
      else backgroundMusic.pause();
    },
    setMusic(enabled: boolean, volume: number) {
      backgroundMusic.volume = volume * .55;
      if (enabled) void backgroundMusic.play().catch(() => {});
      else backgroundMusic.pause();
    },
    play(effect: SoundEffect) {
      const now = context.currentTime + .012;
      const notesByEffect: Record<SoundEffect, number[]> = {
        pet: [587.33, 783.99], play: [783.99, 987.77], move: [392, 523.25], adopt: [523.25, 659.25, 783.99], reward: [659.25, 783.99],
      };
      notesByEffect[effect].forEach((pitch, index) => tone(context, effects, pitch, now + index * .085,
        effect === 'pet' ? .32 : .24, .23, index ? 'sine' : 'triangle'));
    },
    dispose() { backgroundMusic.pause(); },
  };
}

export function useAudio() {
  const [settings, setSettings] = useState(loadSettings);
  const engine = useRef<ReturnType<typeof makeEngine> | null>(null);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* Audio preferences are optional. */ }
    engine.current?.configure(settings);
  }, [settings]);

  useEffect(() => {
    if (!settings.music && !settings.effects) return;
    const startAfterGesture = () => {
      const active = activate();
      active.configure(settings);
    };
    document.addEventListener('pointerdown', startAfterGesture, { once: true });
    document.addEventListener('keydown', startAfterGesture, { once: true });
    return () => {
      document.removeEventListener('pointerdown', startAfterGesture);
      document.removeEventListener('keydown', startAfterGesture);
    };
  }, [settings]);

  useEffect(() => () => engine.current?.dispose(), []);

  function activate() {
    if (!engine.current) engine.current = makeEngine();
    if (engine.current.context.state === 'suspended') void engine.current.context.resume();
    return engine.current;
  }

  function setMusic(music: boolean) {
    const active = music ? activate() : engine.current;
    active?.setMusic(music, settings.volume);
    if (music && active?.context.state === 'suspended') void active.context.resume();
    setSettings(previous => ({ ...previous, music }));
  }

  function setEffects(effects: boolean) {
    if (effects) activate();
    setSettings(previous => ({ ...previous, effects }));
  }

  function setVolume(volume: number) {
    setSettings(previous => ({ ...previous, volume }));
  }

  function resume() {
    const active = activate();
    active.configure(settings);
  }

  function play(effect: SoundEffect) {
    if (settings.effects) activate().play(effect);
  }

  return { settings, setMusic, setEffects, setVolume, play, resume };
}
