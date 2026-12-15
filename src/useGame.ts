import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, api, type Account } from './api.ts';
import { advanceGame, applyAction, LEGACY_SAVE_KEYS, newGame, restoreGame, SAVE_KEY, type GameAction, type GameState } from './game.ts';

function readSave(key = SAVE_KEY): GameState | null {
  try {
    return restoreGame(JSON.parse(localStorage.getItem(key) ?? 'null'));
  } catch {
    // A new session can still play when browser storage is unavailable.
  }
  return null;
}

function sameGame(a: GameState, b: GameState) {
  // restoreGame parses a fresh object each time, so reference equality alone
  // makes the one-second progress tick look like a real game change.
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}

export type CloudStatus = 'loading' | 'guest' | 'saved' | 'saving' | 'error';

export function useGame(user: Account | null, authLoading = false) {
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
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>(authLoading ? 'loading' : 'guest');
  const [cloudError, setCloudError] = useState('');
  const [cloudRetry, setCloudRetry] = useState(0);
  const [now, setNow] = useState(Date.now);
  const latest = useRef(game);
  const userRef = useRef(user);
  const cloudReady = useRef(false);
  const cloudOwner = useRef<string | null>(null);
  const cloudBlocked = useRef(false);
  const cloudQueue = useRef<Promise<void>>(Promise.resolve());
  const cloudTaskQueue = useRef<Promise<unknown>>(Promise.resolve());
  const cloudSaveTimer = useRef<number | null>(null);
  const skipCloudSave = useRef<GameState | null>(null);
  userRef.current = user;

  const sync = useCallback(async (returning: boolean, action?: GameAction) => {
    if (userRef.current && !cloudReady.current) return null;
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
      if (!sameGame(latest.current, next)) {
        latest.current = next;
        setGame(next);
      }
      return next === advanced ? null : { before: advanced, after: next };
    };

    // Serialize writes from multiple tabs where the Web Locks API is available.
    return navigator.locks ? navigator.locks.request(SAVE_KEY, update) : update();
  }, []);

  useEffect(() => {
    let active = true;
    cloudReady.current = false;
    cloudBlocked.current = false;
    cloudOwner.current = user?.id ?? null;
    setCloudError('');
    if (!user) {
      setCloudStatus(authLoading ? 'loading' : 'guest');
      return () => { active = false; };
    }
    setCloudStatus('loading');
    void (async () => {
      try {
        const remote = await api.getSave();
        if (!active) return;
        const restored = restoreGame(remote.state);
        if (!restored) throw new Error('O progresso da conta está em um formato inválido.');
        // A tarefa é gravada localmente antes do envio em nuvem (que é adiado
        // alguns milissegundos). Se a página for recarregada nesse intervalo,
        // mantenha a tarefa mais recente em vez de apagá-la com o save antigo.
        const local = readSave();
        const tasks = { ...restored.tasks };
        for (const [cat, localTask] of Object.entries(local?.tasks ?? {})) {
          const remoteTask = tasks[cat as keyof typeof tasks];
          if (localTask && (!remoteTask || localTask.startedAt > remoteTask.startedAt)) {
            tasks[cat as keyof typeof tasks] = localTask;
          }
        }
        const hydrated = { ...restored, tasks };
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify(hydrated));
        } catch { setSaveFailed(true); }
        latest.current = hydrated;
        // Hydration has already loaded this state from the server.
        skipCloudSave.current = hydrated;
        setGame(hydrated);
        setNow(Date.now());
        cloudReady.current = true;
        setCloudStatus('saved');
      } catch (reason) {
        if (!active) return;
        if (reason instanceof ApiError && reason.status === 404) {
          try {
            const initial = latest.current;
            await api.putSave(initial);
            if (!active) return;
            cloudReady.current = true;
            setCloudStatus('saved');
            return;
          } catch (uploadError) {
            if (!active) return;
            setCloudError(uploadError instanceof Error ? uploadError.message : 'Não foi possível enviar o progresso local.');
            setCloudStatus('error');
            return;
          }
        }
        setCloudError(reason instanceof Error ? reason.message : 'Não foi possível carregar o progresso da conta.');
        setCloudStatus('error');
      }
    })();
    return () => { active = false; };
  }, [user?.id, authLoading]);

  useEffect(() => {
    if (!user || !cloudReady.current || cloudOwner.current !== user.id) return;
    if (skipCloudSave.current === game) {
      skipCloudSave.current = null;
      return;
    }
    const snapshot = game;
    cloudSaveTimer.current = window.setTimeout(() => {
      cloudSaveTimer.current = null;
      setCloudStatus('saving');
      cloudQueue.current = cloudQueue.current.then(async () => {
        try {
          await api.putSave(snapshot);
          if (cloudOwner.current !== user.id) return;
          cloudBlocked.current = false;
          setCloudError('');
          setCloudStatus('saved');
        } catch (reason) {
          if (cloudOwner.current !== user.id) return;
          cloudBlocked.current = true;
          setCloudError(reason instanceof Error ? reason.message : 'Não foi possível sincronizar o progresso.');
          setCloudStatus('error');
          cloudSaveTimer.current = window.setTimeout(() => {
            cloudSaveTimer.current = null;
            setCloudRetry(value => value + 1);
          }, 3_000);
        }
      });
    }, 700);
    return () => {
      if (cloudSaveTimer.current !== null) window.clearTimeout(cloudSaveTimer.current);
      cloudSaveTimer.current = null;
    };
  }, [game, user?.id, cloudRetry]);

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
    }, 1_000);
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

  const dispatch = async (action: GameAction) => {
    if ((action.type === 'buy-property' || action.type === 'move-home') && userRef.current) {
      // A task response replaces the local snapshot. Finish it before moving.
      const owner = userRef.current.id;
      const move = cloudTaskQueue.current.then(async () => {
        if (cloudOwner.current !== owner || !cloudReady.current || cloudBlocked.current) return null;
        return sync(false, action);
      });
      cloudTaskQueue.current = move.then(() => undefined, () => undefined);
      return move;
    }
    if ((action.type === 'task-assign' || action.type === 'task-collect') && userRef.current) {
      const runTask = async () => {
        if (!userRef.current || !cloudReady.current || cloudBlocked.current) return null;
        const pendingSave = cloudSaveTimer.current !== null;
        if (pendingSave) {
          window.clearTimeout(cloudSaveTimer.current!);
          cloudSaveTimer.current = null;
        }
        await cloudQueue.current;
        const before = latest.current;
        setCloudStatus('saving');
        try {
          if (pendingSave) await api.putSave(before);
          const result = await api.updateTask(action.type === 'task-collect' ? 'collect' : 'assign', action.cat,
            action.type === 'task-assign' ? action.kind : null);
          if (cloudOwner.current !== userRef.current?.id) return null;
          const current = latest.current;
          const hydrated = { ...current, tasks: result.tasks, coins: current.coins + result.coinsAwarded };
          cloudBlocked.current = false;
          setCloudError('');
          try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(hydrated));
            setSaveFailed(false);
          } catch { setSaveFailed(true); }
          latest.current = hydrated;
          skipCloudSave.current = current === before ? hydrated : null;
          setGame(hydrated);
          setNow(Date.now());
          setCloudStatus('saved');
          return { before, after: hydrated };
        } catch (reason) {
          cloudBlocked.current = true;
          setCloudError(reason instanceof Error ? reason.message : 'Não foi possível registrar a tarefa.');
          setCloudStatus('error');
          return null;
        }
      };
      const pending = cloudTaskQueue.current.then(runTask);
      cloudTaskQueue.current = pending.then(() => undefined, () => undefined);
      return pending;
    }
    return sync(false, action);
  };

  return {
    game, now, saveFailed, firstVisit, cloudStatus, cloudError,
    dispatch,
  };
}
