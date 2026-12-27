import type { Festival } from './christmasCats.ts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CatId } from './catalog.ts';
import type { PropertyId } from './properties.ts';
import { festivalTracks, shuffledChristmasTracks, tracksForProperty, type MusicTrack } from './music.ts';

const storageKey = 'casa-de-bigodes:audio:v3';
const previousStorageKeys = ['casa-de-bigodes:audio:v2', 'casa-de-bigodes:audio:v1'] as const;
type Settings = { music: boolean; effects: boolean; musicVolume: number; catVolume: number };
export type SoundMode = 'all' | 'music' | 'cats' | 'silent';
export type SoundEffect = 'move' | 'adopt' | 'reward' | 'achievement';
export type ArcadeEffect = 'player-shot' | 'enemy-shot' | 'brick' | 'metal' | 'impact' | 'explosion' | 'power' | 'base' | 'stage' | 'pause';
export type CatVoice = 'meow' | 'purr' | 'chirp';
export type PlaybackProgress = { currentTime: number; duration: number };

const defaults: Settings = { music: true, effects: true, musicVolume: .55, catVolume: .7 };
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

function noiseBurst(context: AudioContext, output: AudioNode, start: number, length: number, volume: number, cutoff: number) {
  const size = Math.ceil(context.sampleRate * length);
  const buffer = context.createBuffer(1, size, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) channel[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const envelope = context.createGain();
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, start);
  envelope.gain.setValueAtTime(volume, start);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + length);
  source.connect(filter); filter.connect(envelope); envelope.connect(output);
  source.start(start); source.stop(start + length + .01);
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
  envelope.gain.exponentialRampToValueAtTime(.34, start + .055);
  envelope.gain.setValueAtTime(.27, start + duration * .48);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
  voice.connect(formant);
  formant.connect(envelope);
  envelope.connect(output);
  voice.start(start);
  voice.stop(start + duration + .03);
}

function makeEngine(onTrackChange: (index: number) => void, initialTracks: MusicTrack[]) {
  const context = new AudioContext();
  const master = context.createGain();
  const effects = context.createGain();
  const catVoices = context.createGain();
  const meowAudio = new Audio('/sounds/cat-meow.mp3');
  meowAudio.preload = 'auto';
  const meowSource = context.createMediaElementSource(meowAudio);
  const achievementAudio = new Audio('/sounds/unlock-achievments.mp3');
  achievementAudio.preload = 'auto';
  const achievementSource = context.createMediaElementSource(achievementAudio);
  const purrBuffer = fetch('/sounds/cat-purring.mp3')
    .then(response => response.ok ? response.arrayBuffer() : Promise.reject(new Error('Purr audio unavailable')))
    .then(data => context.decodeAudioData(data))
    .catch(() => null);
  master.gain.value = .72;
  effects.gain.value = .45;
  effects.connect(master);
  catVoices.gain.value = .7;
  catVoices.connect(master);
  meowSource.connect(catVoices);
  achievementSource.connect(effects);
  master.connect(context.destination);
  let trackIndex = 0;
  let tracks = initialTracks;
  let previousPlaylistSrc: string | undefined;
  let musicEnabled = false;
  let lastMeowAt = Number.NEGATIVE_INFINITY;
  let disposed = false;
  const backgroundMusic = new Audio();
  backgroundMusic.preload = 'metadata';
  backgroundMusic.src = tracks[trackIndex].src;

  function selectTrack(index: number, enabled = musicEnabled, volume = backgroundMusic.volume) {
    trackIndex = (index + tracks.length) % tracks.length;
    backgroundMusic.src = tracks[trackIndex].src;
    backgroundMusic.volume = volume;
    musicEnabled = enabled;
    onTrackChange(trackIndex);
    if (musicEnabled) void backgroundMusic.play().catch(() => {});
  }

  function nextTrack(enabled = musicEnabled, volume = backgroundMusic.volume) {
    selectTrack(trackIndex + 1, enabled, volume);
  }

  function previousTrack(enabled = musicEnabled, volume = backgroundMusic.volume) {
    selectTrack(trackIndex - 1, enabled, volume);
  }

  const advanceWhenEnded = () => nextTrack();
  backgroundMusic.addEventListener('ended', advanceWhenEnded);

  return {
    context,
    nextTrack,
    previousTrack,
    heardSong() {
      if (backgroundMusic.paused || backgroundMusic.muted || backgroundMusic.volume <= 0) return;
      let seconds = 0;
      const ranges = backgroundMusic.played;
      for (let i = 0; i < ranges.length; i++) seconds += ranges.end(i) - ranges.start(i);
      return seconds >= 5 ? tracks[trackIndex].songId : undefined;
    },
    getPlaybackProgress(): PlaybackProgress {
      return {
        currentTime: Number.isFinite(backgroundMusic.currentTime) ? backgroundMusic.currentTime : 0,
        duration: Number.isFinite(backgroundMusic.duration) ? backgroundMusic.duration : 0,
      };
    },
    selectTrack(index: number, enabled = musicEnabled, volume = backgroundMusic.volume) {
      const nextIndex = Math.max(0, Math.min(tracks.length - 1, Math.trunc(index)));
      selectTrack(nextIndex, enabled, volume);
    },
    setTracks(nextTracks: MusicTrack[]) {
      const currentSrc = tracks[trackIndex]?.src;
      tracks = nextTracks;
      const nextIndex = tracks.findIndex(track => track.src === currentSrc);
      if (nextIndex < 0) {
        trackIndex = Math.max(0, tracks.findIndex(track => track.src === previousPlaylistSrc));
        previousPlaylistSrc = currentSrc;
        backgroundMusic.src = tracks[trackIndex].src;
        if (musicEnabled) void backgroundMusic.play().catch(() => {});
      } else trackIndex = nextIndex;
      onTrackChange(trackIndex);
    },
    currentTrack() { return { ...tracks[trackIndex], index: trackIndex, total: tracks.length }; },
    configure(settings: Settings) {
      master.gain.setTargetAtTime(.72, context.currentTime, .06);
      effects.gain.setTargetAtTime(settings.effects ? .45 : .0001, context.currentTime, .04);
      catVoices.gain.setTargetAtTime(settings.effects ? settings.catVolume * .85 : .0001, context.currentTime, .04);
      backgroundMusic.volume = settings.musicVolume * .55;
      musicEnabled = settings.music;
      if (musicEnabled) void backgroundMusic.play().catch(() => {});
      else backgroundMusic.pause();
    },
    setMusicVolume(volume: number) { backgroundMusic.volume = volume * .55; },
    play(effect: SoundEffect) {
      if (effect === 'achievement') {
        achievementAudio.currentTime = 0;
        void achievementAudio.play().catch(() => {});
        return;
      }
      const now = context.currentTime + .012;
      const notesByEffect: Record<Exclude<SoundEffect, 'achievement'>, number[]> = {
        move: [392, 523.25], adopt: [523.25, 659.25, 783.99], reward: [659.25, 783.99],
      };
      notesByEffect[effect].forEach((pitch, index) => tone(context, effects, pitch, now + index * .085, .24, .23, index ? 'sine' : 'triangle'));
    },
    playArcade(effect: ArcadeEffect) {
      const now = context.currentTime + .008;
      if (effect === 'player-shot') tone(context, effects, 760, now, .075, .12, 'square');
      else if (effect === 'enemy-shot') tone(context, effects, 330, now, .08, .065, 'square');
      else if (effect === 'brick') noiseBurst(context, effects, now, .085, .12, 1_500);
      else if (effect === 'metal') {
        tone(context, effects, 620, now, .12, .11, 'square');
        tone(context, effects, 920, now + .025, .13, .08, 'triangle');
      } else if (effect === 'impact') {
        noiseBurst(context, effects, now, .11, .14, 900);
        tone(context, effects, 150, now, .13, .09, 'square');
      } else if (effect === 'explosion') {
        noiseBurst(context, effects, now, .22, .2, 620);
        tone(context, effects, 170, now, .24, .13, 'sawtooth');
        tone(context, effects, 90, now + .09, .22, .1, 'square');
      } else if (effect === 'power') {
        [660, 880, 1_100].forEach((pitch, index) => tone(context, effects, pitch, now + index * .07, .16, .14, 'square'));
      } else if (effect === 'base') {
        noiseBurst(context, effects, now, .42, .24, 380);
        tone(context, effects, 130, now, .42, .15, 'sawtooth');
      } else if (effect === 'stage') {
        [392, 494, 587, 784].forEach((pitch, index) => tone(context, effects, pitch, now + index * .11, .2, .13, 'square'));
      } else tone(context, effects, 420, now, .09, .1, 'square');
    },
    playCat(cat: CatId, voice: CatVoice) {
      const pitch = voicePitch[cat];
      const now = context.currentTime + .012;
      if (voice === 'purr') {
        void purrBuffer.then(buffer => {
          if (!buffer || disposed) return;
          const start = context.currentTime + .012;
          const length = Math.min(1.05, buffer.duration);
          if (length <= 0) return;
          const source = context.createBufferSource();
          const envelope = context.createGain();
          const fadeStart = start + length * .78;
          source.buffer = buffer;
          envelope.gain.setValueAtTime(.0001, start);
          envelope.gain.linearRampToValueAtTime(.12, start + length * .04);
          envelope.gain.setValueAtTime(.12, fadeStart);
          envelope.gain.linearRampToValueAtTime(.0001, start + length);
          source.connect(envelope);
          envelope.connect(catVoices);
          source.start(start, 0, length);
        });
      } else if (voice === 'chirp') {
        meow(context, catVoices, now, pitch * 1.22, .25);
        meow(context, catVoices, now + .18, pitch * 1.42, .21);
      } else if (now - lastMeowAt >= 8) {
        lastMeowAt = now;
        meowAudio.currentTime = 0;
        void meowAudio.play().catch(() => {});
      }
    },
    dispose() {
      disposed = true;
      backgroundMusic.removeEventListener('ended', advanceWhenEnded);
      backgroundMusic.pause();
      meowAudio.pause();
      achievementAudio.pause();
    },
  };
}

export function useAudio(property: PropertyId, kind: Festival | null) {
  const [settings, setSettings] = useState(loadSettings);
  const [trackIndex, setTrackIndex] = useState(0);
  const [christmasPlaylist] = useState(shuffledChristmasTracks);
  const regularPlaylist = useMemo(() => tracksForProperty(property), [property]);
  const backgroundTracks = !kind ? regularPlaylist : kind === 'christmas' ? christmasPlaylist : festivalTracks[kind];
  const engine = useRef<ReturnType<typeof makeEngine> | null>(null);
  const heardSong = useCallback(() => engine.current?.heardSong(), []);
  const getPlaybackProgress = useCallback(() => engine.current?.getPlaybackProgress() ?? { currentTime: 0, duration: 0 }, []);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* Audio preferences are optional. */ }
    engine.current?.configure(settings);
  }, [settings]);

  useEffect(() => {
    engine.current?.setTracks(backgroundTracks);
  }, [backgroundTracks]);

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
  }, [settings, backgroundTracks]);

  useEffect(() => () => engine.current?.dispose(), []);

  function activate() {
    if (!engine.current) engine.current = makeEngine(setTrackIndex, backgroundTracks);
    if (engine.current.context.state === 'suspended') void engine.current.context.resume();
    return engine.current;
  }

  function skipTrack() {
    activate().nextTrack(settings.music, settings.musicVolume * .55);
  }

  function previousTrack() {
    activate().previousTrack(settings.music, settings.musicVolume * .55);
  }

  function selectTrack(index: number) {
    activate().selectTrack(index, settings.music, settings.musicVolume * .55);
  }

  function toggleMusic() {
    const music = !settings.music;
    const nextSettings = { ...settings, music };
    const active = music ? activate() : engine.current;
    active?.configure(nextSettings);
    setSettings(previous => ({ ...previous, music }));
  }

  function setMode(mode: SoundMode) {
    const channels = {
      music: mode === 'all' || mode === 'music',
      effects: mode === 'all' || mode === 'cats',
    };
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

  function playArcade(effect: ArcadeEffect) {
    if (settings.effects) activate().playArcade(effect);
  }

  return {
    settings, heardSong, tracks: backgroundTracks, setMode, setMusicVolume, setCatVolume, play, playCat, playArcade, skipTrack, previousTrack, selectTrack, toggleMusic, getPlaybackProgress,
    currentTrack: { ...backgroundTracks[Math.min(trackIndex, backgroundTracks.length - 1)], index: Math.min(trackIndex, backgroundTracks.length - 1), total: backgroundTracks.length },
  };
}
