import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, api, type Account, type CloudCommand, type CloudSave } from './api.ts';
import { advanceGame, applyAction, LEGACY_SAVE_KEYS, newGame, restoreGame, SAVE_KEY, type GameAction, type GameState } from './game.ts';

function readSave(key = SAVE_KEY): GameState | null {
  try {
    return restoreGame(JSON.parse(localStorage.getItem(key) ?? 'null'));
  } catch {
    // A new session can still play when browser storage is unavailable.
  }
  return null;
}

function readStoredSave(): GameState | null {
  for (const key of [SAVE_KEY, ...LEGACY_SAVE_KEYS]) {
    const save = readSave(key);
    if (save) return save;
  }
  return null;
}

function sameGame(a: GameState, b: GameState) {
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}

function isCurrentSave(state: unknown) {
  return !!state && typeof state === 'object' && (state as { version?: number }).version === 11;
}

export type CloudStatus = 'loading' | 'guest' | 'saved' | 'saving' | 'error';

export function useGame(user: Account | null, authLoading = false) {
  const [firstVisit] = useState(() => {
    try {
      return ![SAVE_KEY, ...LEGACY_SAVE_KEYS].some(key => readSave(key))
        && localStorage.getItem('casa-de-bigodes:welcome-seen') !== '1';
    } catch { return false; }
  });
  const [game, setGame] = useState(() => readStoredSave() ?? newGame(Date.now()));
  const [saveFailed, setSaveFailed] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>(authLoading ? 'loading' : 'guest');
  const [cloudError, setCloudError] = useState('');
  const [now, setNow] = useState(Date.now);
  const latest = useRef(game);
  const userRef = useRef(user);
  const cloudReady = useRef(false);
  const cloudOwner = useRef<string | null>(null);
  const revision = useRef(0);
  const serverAdvanceAt = useRef(0);
  const serverQueue = useRef<Promise<void>>(Promise.resolve());
  userRef.current = user;

  const setCanonicalSave = useCallback((save: CloudSave) => {
    const restored = restoreGame(save.state);
    if (!restored) throw new Error('O progresso da conta está em um formato inválido.');
    revision.current = save.revision;
    serverAdvanceAt.current = Date.now();
    latest.current = restored;
    setNow(Date.now());
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(restored));
      setSaveFailed(false);
    } catch { setSaveFailed(true); }
    setGame(current => sameGame(current, restored) ? current : restored);
    return restored;
  }, []);

  const refreshCloudSave = useCallback(async () => {
    const remote = await api.getSave();
    if (cloudOwner.current !== userRef.current?.id) return null;
    return setCanonicalSave(remote);
  }, [setCanonicalSave]);

  const sync = useCallback(async (returning: boolean, action?: GameAction) => {
    const currentUser = userRef.current;
    if (currentUser) {
      if (!cloudReady.current || cloudOwner.current !== currentUser.id) return null;
      setNow(Date.now());
      if (!action && !returning && Date.now() - serverAdvanceAt.current < 30_000) return null;

      const result = serverQueue.current.then(async () => {
        if (cloudOwner.current !== currentUser.id || !cloudReady.current) return null;
        setCloudStatus('saving');
        try {
          const response: CloudCommand = action
            ? await api.gameAction(action, revision.current)
            : await api.advanceGame(revision.current, returning);
          if (cloudOwner.current !== currentUser.id) return null;
          const before = action
            ? (restoreGame(response.beforeState) ?? latest.current)
            : latest.current;
          const after = setCanonicalSave(response);
          setCloudError('');
          setCloudStatus('saved');
          return action && !sameGame(before, after) ? { before, after } : null;
        } catch (reason) {
          if (cloudOwner.current !== currentUser.id) return null;
          if (reason instanceof ApiError && reason.code === 'save_conflict') {
            try {
              const restored = await refreshCloudSave();
              if (restored) {
                setCloudError('O progresso de outra sessão foi carregado. Tente a ação novamente.');
                setCloudStatus('saved');
                return null;
              }
            } catch { /* Show the original error if the latest save cannot be loaded. */ }
          }
          setCloudError(reason instanceof Error ? reason.message : 'Não foi possível sincronizar o progresso.');
          setCloudStatus(reason instanceof ApiError && reason.code === 'invalid_action' ? 'saved' : 'error');
          return null;
        }
      });
      serverQueue.current = result.then(() => undefined, () => undefined);
      return result;
    }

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
        } catch { setSaveFailed(true); }
      }
      if (!sameGame(latest.current, next)) {
        latest.current = next;
        setGame(next);
      }
      return next === advanced ? null : { before: advanced, after: next };
    };
    return navigator.locks ? navigator.locks.request(SAVE_KEY, update) : update();
  }, [refreshCloudSave, setCanonicalSave]);

  useEffect(() => {
    let active = true;
    cloudReady.current = false;
    cloudOwner.current = user?.id ?? null;
    revision.current = 0;
    serverAdvanceAt.current = 0;
    setCloudError('');
    if (!user) {
      setCloudStatus(authLoading ? 'loading' : 'guest');
      return () => { active = false; };
    }
    setCloudStatus('loading');
    void (async () => {
      try {
        let remote = await api.getSave();
        if (!active) return;
        if (!isCurrentSave(remote.state)) {
          const normalized = restoreGame(remote.state);
          if (!normalized) throw new Error('O progresso antigo da conta não pôde ser atualizado.');
          remote = await api.upgradeSave(normalized, remote.revision);
        }
        if (!active) return;
        setCanonicalSave(remote);
        cloudReady.current = true;
        setCloudStatus('saved');
        void sync(true);
      } catch (reason) {
        if (!active) return;
        if (reason instanceof ApiError && reason.status === 404) {
          try {
            const localSave = readStoredSave();
            let created: CloudSave;
            try {
              if (localSave) {
                try { created = await api.migrateSave(localSave); }
                catch (migrationError) {
                  if (!(migrationError instanceof ApiError) || migrationError.code !== 'legacy_import_closed') throw migrationError;
                  created = await api.initializeSave();
                }
              } else {
                created = await api.initializeSave();
              }
            } catch (createError) {
              if (!(createError instanceof ApiError) || createError.code !== 'save_conflict') throw createError;
              created = await api.getSave();
            }
            if (!active) return;
            setCanonicalSave(created);
            cloudReady.current = true;
            setCloudStatus('saved');
            void sync(true);
            return;
          } catch (createError) {
            if (!active) return;
            setCloudError(createError instanceof Error ? createError.message : 'Não foi possível criar o progresso da conta.');
            setCloudStatus('error');
            return;
          }
        }
        setCloudError(reason instanceof Error ? reason.message : 'Não foi possível carregar o progresso da conta.');
        setCloudStatus('error');
      }
    })();
    return () => { active = false; };
  }, [user?.id, authLoading, setCanonicalSave, sync]);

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
      if (userRef.current) { void refreshCloudSave(); return; }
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
  }, [refreshCloudSave, sync]);

  const dispatch = async (action: GameAction) => sync(false, action);

  return { game, now, saveFailed, firstVisit, cloudStatus, cloudError, dispatch };
}
