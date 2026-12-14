import type { OfflineTask } from './game.ts';

export type Account = { id: string; email: string; displayName: string };
export type CloudSave = { state: unknown; revision: number; updatedAt: string };

const configuredApiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api').replace(/\/+$/, '');
const apiBase = configuredApiBase.endsWith('/api') ? configuredApiBase : `${configuredApiBase}/api`;

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      credentials: 'include',
      headers: { ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
    });
  } catch {
    throw new ApiError(0, 'network_error', 'Não foi possível conectar ao servidor. Tente novamente mais tarde.');
  }
  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => ({})) as { error?: string; message?: string } & T;
  if (!response.ok) throw new ApiError(response.status, payload.error ?? 'request_failed', payload.message ?? 'Não foi possível concluir a solicitação.');
  return payload as T;
}

export const api = {
  base: apiBase,
  googleStartURL: `${apiBase}/auth/google/start`,
  async me() { return request<{ user: Account }>('/auth/me'); },
  async register(email: string, password: string) {
    return request<{ user: Account }>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async login(email: string, password: string) {
    return request<{ user: Account }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async logout() { return request<void>('/auth/logout', { method: 'POST' }); },
  async getSave() { return request<CloudSave>('/game/save'); },
  async putSave(state: unknown, expectedRevision: number) {
    return request<CloudSave>('/game/save', { method: 'PUT', body: JSON.stringify({ state, expectedRevision }) });
  },
  async updateTask(action: 'assign' | 'collect', cat: string, kind: string | null) {
    return request<{ tasks: Record<string, OfflineTask>; coinsAwarded: number; revision: number; updatedAt: string }>(
      '/game/task', { method: 'POST', body: JSON.stringify({ action, cat, kind }) });
  },
};
