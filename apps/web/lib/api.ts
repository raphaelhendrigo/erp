import { getAccessToken, clearSession, getRefreshToken, saveSession } from './storage';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

type RequestOptions = RequestInit & { noAuth?: boolean };

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers ?? {});
  headers.set('Content-Type', headers.get('Content-Type') ?? 'application/json');

  const token = getAccessToken();
  if (!options.noAuth && token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && !options.noAuth) {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        const user = JSON.parse(localStorage.getItem('suas_user') ?? 'null');
        saveSession({
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
          user,
        });

        return apiRequest<T>(path, options);
      }
    }

    clearSession();
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || 'Erro na requisição.');
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json() as Promise<T>;
  }

  return res.text() as T;
}

export async function downloadBinary(path: string) {
  const token = getAccessToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('Falha no download.');
  }

  return res.blob();
}
