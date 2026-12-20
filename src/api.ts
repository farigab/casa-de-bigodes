export type Account = { id: string; email: string; displayName: string };
export type CloudSave = { state: unknown; revision: number; updatedAt: string };
export type DotsRoom = { code: string; host: string; guest: string; horizontal: boolean[]; vertical: boolean[]; horizontalOwner?: number[]; verticalOwner?: number[]; boxes: number[]; turn: number; status: string; player: number };
export type SocialHouse = { owner: { id: string; displayName: string }; state: unknown; canSnack: boolean };
export type SocialVisit = { id: number; visitorName: string; catId: string; createdAt: string };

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

export type CoinGift = { code: string; amount: number; revision: number };

export const api = {
  presence(owner: string, seen?: string) {
    return request<CoinGift | undefined>('/game/presence', { method: 'POST', body: JSON.stringify({ owner, seen }) });
  },
  async socialHouse(id: string) { return request<SocialHouse>(`/social/house/${encodeURIComponent(id)}`); },
  async socialSnack(id: string, catId: string) {
    return request<SocialVisit>(`/social/house/${encodeURIComponent(id)}/snacks`, { method: 'POST', body: JSON.stringify({ catId }) });
  },
  async socialVisits() { return request<{ visits: SocialVisit[] }>('/social/visits'); },
  base: apiBase,
  googleStartURL: `${apiBase}/auth/google/start`,
  async me() { return request<{ user: Account }>('/auth/me'); },
  async register(email: string, password: string) {
    return request<{ user: Account }>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async login(email: string, password: string) {
    return request<{ user: Account }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async forgotPassword(email: string) {
    return request<{ message: string }>('/auth/password/forgot', { method: 'POST', body: JSON.stringify({ email }) });
  },
  async resetPassword(token: string, password: string) {
    return request<void>('/auth/password/reset', { method: 'POST', body: JSON.stringify({ token, password }) });
  },
  async logout() { return request<void>('/auth/logout', { method: 'POST' }); },
  async getSave() { return request<CloudSave>('/game/save'); },
  async upgradeSave(state: unknown, revision: number) {
    return request<CloudSave>('/game/save/upgrade', { method: 'POST', body: JSON.stringify({ state, revision }) });
  },
  async initializeSave() { return request<CloudSave>('/game/save/initialize', { method: 'POST' }); },
  async migrateSave(state: unknown) {
    return request<CloudSave>('/game/save/migrate', { method: 'POST', body: JSON.stringify({ state }) });
  },
  async gameAction(action: unknown, revision: number) {
    return request<CloudCommand>('/game/actions', { method: 'POST', body: JSON.stringify({ action, revision }) });
  },
  async advanceGame(revision: number, returning: boolean) {
    return request<CloudCommand>('/game/advance', { method: 'POST', body: JSON.stringify({ revision, returning }) });
  },
  async startGuest(legacyState?: unknown) {
    const start = () => request<CloudSave>('/guest/session', { method: 'POST', body: JSON.stringify(legacyState ? { legacyState } : {}) });
    return navigator.locks
      ? navigator.locks.request('casa-de-bigodes:guest-session', start)
      : start();
  },
  async claimGuest() {
    return request<{ claimed: boolean }>('/guest/claim', { method: 'POST' });
  },
  async guestAction(action: unknown, revision: number) {
    return request<CloudCommand>('/guest/actions', { method: 'POST', body: JSON.stringify({ action, revision }) });
  },
  async advanceGuest(revision: number, returning: boolean) {
    return request<CloudCommand>('/guest/advance', { method: 'POST', body: JSON.stringify({ revision, returning }) });
  },
  async createDotsRoom() { return request<DotsRoom>('/dots/rooms', { method: 'POST' }); },
  async joinDotsRoom(code: string) { return request<DotsRoom>(`/dots/rooms/${encodeURIComponent(code)}/join`, { method: 'POST' }); },
  async getDotsRoom(code: string) { return request<DotsRoom>(`/dots/rooms/${encodeURIComponent(code)}`); },
  async moveDots(code: string, orientation: 'horizontal' | 'vertical', index: number) {
    return request<DotsRoom>(`/dots/rooms/${encodeURIComponent(code)}/moves`, { method: 'POST', body: JSON.stringify({ orientation, index }) });
  },
};

export type CloudCommand = CloudSave & { beforeState?: unknown };
