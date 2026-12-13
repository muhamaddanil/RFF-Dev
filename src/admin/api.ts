/** Komunikasi dengan server admin (/api/*). */
export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => (onUnauthorized = fn);

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && path !== 'login') onUnauthorized();
    throw new ApiError(data.error || `Gagal (${res.status})`, res.status);
  }
  return data as T;
}

export interface FileChange {
  path: string;
  content: string;
  encoding?: 'utf-8' | 'base64';
}
export interface Entry {
  name: string;
  path: string;
  content: string;
}
export interface DeployStatus {
  state: 'building' | 'success' | 'failure' | 'unknown';
  sha?: string;
  message?: string;
  date?: string;
}

export const api = {
  me: () => request<{ user: string }>('GET', 'me'),
  login: (username: string, password: string) => request<{ user: string }>('POST', 'login', { username, password }),
  logout: () => request('POST', 'logout', {}),
  file: (path: string) => request<{ content: string }>('GET', `file?path=${encodeURIComponent(path)}`),
  collection: (dir: string) => request<{ items: Entry[] }>('GET', `collection?dir=${encodeURIComponent(dir)}`),
  mediaList: () => request<{ items: { name: string; path: string; size: number }[] }>('GET', 'media-list'),
  commit: (message: string, files: FileChange[], deletes: string[] = []) =>
    request<{ ok: true; commit: { oid: string } }>('POST', 'commit', { message, files, deletes }),
  status: () => request<DeployStatus>('GET', 'status'),
};

export const mediaUrl = (path: string) => `/api/media?path=${encodeURIComponent(path.replace(/^\//, ''))}`;
