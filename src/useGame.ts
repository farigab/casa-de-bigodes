import type { ChristmasAction } from './christmasAchievements.ts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, api, type Account, type CloudCommand, type CloudSave } from './api.ts';
import { LEGACY_SAVE_KEYS, newGame, restoreGame, SAVE_KEY, type GameAction, type GameState } from './game.ts';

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
  const guestReady = useRef(false);
  const guestInit = useRef<Promise<void> | null>(null);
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

  const refreshGuestSave = useCallback(async () => {
    const remote = await api.startGuest();
    if (userRef.current) return null;
    return setCanonicalSave(remote);
  }, [setCanonicalSave]);

  const sync = useCallback(async (returning: boolean, action?: GameAction | ChristmasAction) => {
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
    if (authLoading || !guestReady.current) return null;
    setNow(Date.now());
    if (!action && !returning && Date.now() - serverAdvanceAt.current < 30_000) return null;
    const result = serverQueue.current.then(async () => {
      if (userRef.current || !guestReady.current) return null;
      setCloudStatus('saving');
      try {
        const response: CloudCommand = action
          ? await api.guestAction(action, revision.current)
          : await api.advanceGuest(revision.current, returning);
        if (userRef.current) return null;
        const before = action ? (restoreGame(response.beforeState) ?? latest.current) : latest.current;
        const after = setCanonicalSave(response);
        setCloudError('');
        setCloudStatus('guest');
        return action && !sameGame(before, after) ? { before, after } : null;
      } catch (reason) {
        if (userRef.current) return null;
        if (reason instanceof ApiError && reason.code === 'save_conflict') {
          try {
            const restored = await refreshGuestSave();
            if (restored) {
              setCloudError('O progresso de outra sessão foi carregado. Tente a ação novamente.');
              setCloudStatus('guest');
              return null;
            }
          } catch { /* Keep the original error if the guest save cannot be loaded. */ }
        }
        setCloudError(reason instanceof Error ? reason.message : 'Não foi possível sincronizar o progresso convidado.');
        setCloudStatus(reason instanceof ApiError && reason.code === 'invalid_action' ? 'guest' : 'error');
        return null;
      }
    });
    serverQueue.current = result.then(() => undefined, () => undefined);
    return result;
  }, [authLoading, refreshCloudSave, refreshGuestSave, setCanonicalSave]);

  useEffect(() => {
    let active = true;
    cloudReady.current = false;
    guestReady.current = false;
    cloudOwner.current = user?.id ?? null;
    revision.current = 0;
    serverAdvanceAt.current = 0;
    setCloudError('');
    if (!user) {
      setCloudStatus(authLoading ? 'loading' : 'guest');
      if (!authLoading) {
        setCloudStatus('loading');
        guestInit.current = (async () => {
          try {
            const remote = await api.startGuest(readStoredSave() ?? undefined);
            if (!active || userRef.current) return;
            setCanonicalSave(remote);
            guestReady.current = true;
            setCloudStatus('guest');
            void sync(true);
          } catch (reason) {
            if (!active) return;
            setCloudError(reason instanceof Error ? reason.message : 'Não foi possível carregar o progresso convidado.');
            setCloudStatus('error');
          }
        })();
      }
      return () => { active = false; };
    }
    setCloudStatus('loading');
    void (async () => {
      try {
        await guestInit.current;
        await serverQueue.current;
        if (!active) return;
        await api.claimGuest();
        if (!active) return;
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
      if (guestReady.current) void refreshGuestSave();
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
  }, [refreshCloudSave, refreshGuestSave, sync]);

  const dispatch = useCallback((action: GameAction | ChristmasAction) => sync(false,
    action.type === 'care' && action.activity === 'pet'
      ? Object.assign({ utcOffset: -new Date().getTimezoneOffset() }, action) : action), [sync]);

  const [gift, setGift] = useState<import('./api.ts').CoinGift>();
  const acknowledge = useRef<(code: string) => void>(() => {});
  const owner = user?.id;
  useEffect(() => {
    setGift(undefined);
    if (!owner) return;
    let active = true;
    let busy = false;
    let seen: string | undefined;
    let next = 0;
    const poll = async () => {
      if (!active || busy || document.hidden || !cloudReady.current || cloudOwner.current !== owner || Date.now() < next) return;
      busy = true;
      const sent = seen;
      try {
        const pending = await api.presence(owner, sent);
        if (!active || seen !== sent) return;
        seen = undefined;
        if (pending && pending.revision > revision.current) {
          const refresh = serverQueue.current.then(async () => {
            if (active && pending.revision > revision.current) await refreshCloudSave();
          });
          serverQueue.current = refresh.catch(() => {});
          await refresh;
        }
        if (active && !seen) setGift(pending);
      } catch { /* Retry on the next heartbeat. */ }
      finally {
        busy = false;
        next = Date.now() + (seen ? 5000 : 20000);
      }
    };
    const resume = () => { next = 0; void poll(); };
    acknowledge.current = code => {
      seen = code;
      setGift(undefined);
      resume();
    };
    const timer = window.setInterval(poll, 1000);
    document.addEventListener('visibilitychange', resume);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [owner, refreshCloudSave]);

  return { gift, dismissGift: () => gift && acknowledge.current(gift.code), game, now, saveFailed, firstVisit, cloudStatus, cloudError, dispatch };
}
