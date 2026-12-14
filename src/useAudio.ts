import { useEffect, useRef, useState } from 'react';
import type { CatId } from './catalog.ts';

const storageKey = 'casa-de-bigodes:audio:v3';
const previousStorageKeys = ['casa-de-bigodes:audio:v2', 'casa-de-bigodes:audio:v1'] as const;
type Settings = { music: boolean; effects: boolean; musicVolume: number; catVolume: number };
export type SoundMode = 'all' | 'cats' | 'silent';
export type SoundEffect = 'move' | 'adopt' | 'reward' | 'achievement';
export type CatVoice = 'meow' | 'purr' | 'chirp';

const defaults: Settings = { music: true, effects: true, musicVolume: .55, catVolume: .7 };
const backgroundTracks = [
  { src: '/bgm/abdipr-cozy-room-piano-jazz-lo-fi-259193.mp3', title: 'Cozy Room · Piano Jazz Lo-Fi' },
  { src: '/bgm/alex-morgan-bedroom-pop-chill-daydream-573872.mp3', title: 'Bedroom Pop · Chill Daydream' },
  { src: '/bgm/atlasaudio-soft-613335.mp3', title: 'Soft' },
  { src: '/bgm/alex-morgan-no-copyright-music-578487.mp3', title: 'Alex Morgan · No Copyright Music' },
  { src: '/bgm/monume-no-copyright-music-636283.mp3', title: 'Monume · No Copyright Music' },
];

function loadSettings(): Settings {
  try {
    const current = localStorage.getItem(storageKey);
    const legacy = previousStorageKeys.map(key => localStorage.getItem(key)).find(Boolean);
    const raw = current ?? legacy;
    if (!raw) return defaults;
    const saved = JSON.parse(raw) as Partial<Settings>;
    const previousVolume = 'volume' in saved && typeof saved.volume === 'number' ? saved.volume : undefined;
    const volume = (value: number | undefined, fallback: number) =>
      typeof value === 'number' ? Math.max(0, Math.min(1, value)) :
        previousVolume === undefined ? fallback : Math.max(0, Math.min(1, previousVolume));
    return {
      music: typeof saved.music === 'boolean' ? saved.music : defaults.music,
      // Earlier builds defaulted cat voices off; turn them on during the one-time migration.
      effects: current ? typeof saved.effects === 'boolean' ? saved.effects : defaults.effects : defaults.effects,
      musicVolume: volume(saved.musicVolume, defaults.musicVolume),
      catVolume: volume(saved.catVolume, defaults.catVolume),
    };
  } catch { return defaults; }
}

const voicePitch: Record<CatId, number> = {
  canela: 760, nina: 880, bento: 570, eclipse: 690, nuvem: 630, pingo: 940, moka: 1020, salem: 520,
};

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

function meow(context: AudioContext, output: AudioNode, start: number, pitch: number, duration = .76) {
  const voice = context.createOscillator();
  const formant = context.createBiquadFilter();
  const envelope = context.createGain();
  voice.type = 'triangle';
  formant.type = 'bandpass';
  formant.Q.setValueAtTime(1.15, start);
  formant.frequency.setValueAtTime(pitch * 1.65, start);
  formant.frequency.exponentialRampToValueAtTime(pitch * 2.0, start + duration * .25);
  formant.frequency.exponentialRampToValueAtTime(pitch * 1.25, start + duration * .72);
  voice.frequency.setValueAtTime(pitch * .78, start);
  voice.frequency.exponentialRampToValueAtTime(pitch * 1.36, start + duration * .24);
  voice.frequency.exponentialRampToValueAtTime(pitch * .72, start + duration * .72);
  voice.frequency.exponentialRampToValueAtTime(pitch * .86, start + duration);
  envelope.gain.setValueAtTime(.0001, start);
  envelope.gain.exponentialRampToValueAtTime(.115, start + .055);
  envelope.gain.setValueAtTime(.085, start + duration * .48);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
  voice.connect(formant);
  formant.connect(envelope);
  envelope.connect(output);
  voice.start(start);
  voice.stop(start + duration + .03);
}

function purr(context: AudioContext, output: AudioNode, start: number, pitch: number) {
  const voice = context.createOscillator();
  const modulation = context.createOscillator();
  const depth = context.createGain();
  const envelope = context.createGain();
  const filter = context.createBiquadFilter();
  voice.type = 'triangle';
  voice.frequency.setValueAtTime(pitch * .105, start);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(240, start);
  envelope.gain.setValueAtTime(.035, start);
  envelope.gain.setValueAtTime(.035, start + .82);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + 1.05);
  modulation.frequency.setValueAtTime(24, start);
  depth.gain.setValueAtTime(.025, start);
  modulation.connect(depth);
  depth.connect(envelope.gain);
  voice.connect(filter);
  filter.connect(envelope);
  envelope.connect(output);
  modulation.start(start);
  voice.start(start);
  modulation.stop(start + 1.08);
  voice.stop(start + 1.08);
}

function makeEngine(onTrackChange: (index: number) => void) {
  const context = new AudioContext();
  const master = context.createGain();
  const effects = context.createGain();
  master.gain.value = .72;
  effects.gain.value = .45;
  effects.connect(master);
  master.connect(context.destination);
  let trackIndex = 0;
  let musicEnabled = false;
  const backgroundMusic = new Audio();
  backgroundMusic.preload = 'none';
  backgroundMusic.src = backgroundTracks[trackIndex].src;

  function nextTrack(enabled = musicEnabled, volume = backgroundMusic.volume) {
    trackIndex = (trackIndex + 1) % backgroundTracks.length;
    backgroundMusic.src = backgroundTracks[trackIndex].src;
    backgroundMusic.volume = volume;
    musicEnabled = enabled;
    onTrackChange(trackIndex);
    if (musicEnabled) void backgroundMusic.play().catch(() => {});
  }

  const advanceWhenEnded = () => nextTrack();
  backgroundMusic.addEventListener('ended', advanceWhenEnded);

  return {
    context,
    nextTrack,
    currentTrack() { return { ...backgroundTracks[trackIndex], index: trackIndex, total: backgroundTracks.length }; },
    configure(settings: Settings) {
      master.gain.setTargetAtTime(.72, context.currentTime, .06);
      effects.gain.setTargetAtTime(settings.effects ? settings.catVolume * .45 : .0001, context.currentTime, .04);
      backgroundMusic.volume = settings.musicVolume * .55;
      musicEnabled = settings.music;
      if (musicEnabled) void backgroundMusic.play().catch(() => {});
      else backgroundMusic.pause();
    },
    setMusicVolume(volume: number) { backgroundMusic.volume = volume * .55; },
    play(effect: SoundEffect) {
      const now = context.currentTime + .012;
      const notesByEffect: Record<SoundEffect, number[]> = {
        move: [392, 523.25], adopt: [523.25, 659.25, 783.99], reward: [659.25, 783.99],
        achievement: [587.33, 739.99, 880, 1174.66],
      };
      notesByEffect[effect].forEach((pitch, index) => tone(context, effects, pitch, now + index * .085, .24, .23, index ? 'sine' : 'triangle'));
    },
    playCat(cat: CatId, voice: CatVoice) {
      const pitch = voicePitch[cat];
      const now = context.currentTime + .012;
      if (voice === 'purr') purr(context, effects, now, pitch);
      else if (voice === 'chirp') {
        meow(context, effects, now, pitch * 1.22, .25);
        meow(context, effects, now + .18, pitch * 1.42, .21);
      } else meow(context, effects, now, pitch);
    },
    dispose() {
      backgroundMusic.removeEventListener('ended', advanceWhenEnded);
      backgroundMusic.pause();
    },
  };
}

export function useAudio() {
  const [settings, setSettings] = useState(loadSettings);
  const [trackIndex, setTrackIndex] = useState(0);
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
    if (!engine.current) engine.current = makeEngine(setTrackIndex);
    if (engine.current.context.state === 'suspended') void engine.current.context.resume();
    return engine.current;
  }

  function skipTrack() {
    activate().nextTrack(settings.music, settings.musicVolume * .55);
  }

  function setMode(mode: SoundMode) {
    const channels = { music: mode === 'all', effects: mode !== 'silent' };
    const active = mode === 'silent' ? engine.current : activate();
    // Start playback during the click so the browser can authorize audio.
    active?.configure({ ...settings, ...channels });
    setSettings(previous => ({ ...previous, ...channels }));
  }

  function setMusicVolume(musicVolume: number) {
    const volume = Math.max(0, Math.min(1, musicVolume));
    engine.current?.setMusicVolume(volume);
    setSettings(previous => ({ ...previous, musicVolume: volume }));
  }

  function setCatVolume(catVolume: number) {
    setSettings(previous => ({ ...previous, catVolume: Math.max(0, Math.min(1, catVolume)) }));
  }

  function play(effect: SoundEffect) {
    if (settings.effects) activate().play(effect);
  }

  function playCat(cat: CatId, voice: CatVoice) {
    if (settings.effects) activate().playCat(cat, voice);
  }

  return {
    settings, setMode, setMusicVolume, setCatVolume, play, playCat, skipTrack,
    currentTrack: { ...backgroundTracks[trackIndex], index: trackIndex, total: backgroundTracks.length },
  };
}
