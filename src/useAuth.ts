import { useCallback, useEffect, useState } from 'react';
import { api, type Account } from './api.ts';

export function useAuth() {
  const [user, setUser] = useState<Account | null>(null);
  const [status, setStatus] = useState<'loading' | 'guest' | 'signed-in'>('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const result = await api.me();
      setUser(result.user);
      setStatus('signed-in');
      setError('');
      return result.user;
    } catch (reason) {
      setUser(null);
      setStatus('guest');
      if (reason instanceof Error && 'status' in reason && (reason as { status: number }).status === 0) setError(reason.message);
      return null;
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const googleResult = params.has('auth') || params.has('auth_error');
    void refresh().then(() => {
      if (googleResult) {
        setError(params.has('auth_error') ? 'Não foi possível entrar com Google.' : '');
        window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);
      }
    });
  }, [refresh]);

  const authenticate = useCallback(async (mode: 'login' | 'register', email: string, password: string) => {
    setBusy(true);
    setError('');
    try {
      const result = mode === 'login' ? await api.login(email, password) : await api.register(email, password);
      setUser(result.user);
      setStatus('signed-in');
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível entrar.');
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      await api.logout();
      setUser(null);
      setStatus('guest');
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível sair da conta.');
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return { user, status, error, busy, setError, authenticate, logout, refresh };
}
