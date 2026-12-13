import { useCallback, useEffect, useRef, useState } from 'react';
import { advanceGame, applyAction, LEGACY_SAVE_KEYS, newGame, restoreGame, SAVE_KEY, type GameAction, type GameState } from './game.ts';

function readSave(key = SAVE_KEY): GameState | null {
  try {
    return restoreGame(JSON.parse(localStorage.getItem(key) ?? 'null'));
  } catch {
    // A new session can still play when browser storage is unavailable.
  }
  return null;
}

export function useGame() {
  const [firstVisit] = useState(() => {
    try {
      return ![SAVE_KEY, ...LEGACY_SAVE_KEYS].some(key => readSave(key))
        && localStorage.getItem('casa-de-bigodes:welcome-seen') !== '1';
    } catch { return false; }
  });
  const [game, setGame] = useState(() => {
    for (const key of [SAVE_KEY, ...LEGACY_SAVE_KEYS]) {
      const save = readSave(key);
      if (save) return save;
    }
    return newGame(Date.now());
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const [now, setNow] = useState(Date.now);
  const latest = useRef(game);

  const sync = useCallback(async (returning: boolean, action?: GameAction) => {
    const update = () => {
      const saved = readSave();
      const before = saved ?? latest.current;
      const time = Date.now();
      const advanced = advanceGame(before, time, returning);
      const next = action ? applyAction(advanced, action, time) : advanced;
      setNow(time);
      if (next !== saved) {
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify(next));
          setSaveFailed(false);
        } catch {
          setSaveFailed(true);
        }
      }
      if (latest.current !== next) {
        latest.current = next;
        setGame(next);
      }
      return next === advanced ? null : { before: advanced, after: next };
    };

    // Serialize writes from multiple tabs where the Web Locks API is available.
    return navigator.locks ? navigator.locks.request(SAVE_KEY, update) : update();
  }, []);

  useEffect(() => {
    let visible = !document.hidden;
    if (visible) void sync(true);
    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) void sync(true);
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (!document.hidden && event.persisted) void sync(true);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== SAVE_KEY) return;
      const saved = readSave();
      if (!saved) return;
      latest.current = saved;
      setGame(saved);
    };
    const interval = window.setInterval(() => {
      if (visible && !document.hidden) void sync(false);
    }, 3_000);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('storage', onStorage);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('storage', onStorage);
    };
  }, [sync]);

  return { game, now, saveFailed, firstVisit, dispatch: (action: GameAction) => sync(false, action) };
}
