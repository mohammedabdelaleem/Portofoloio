export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:5080').replace(/\/+$/, '');

const TOKEN_KEY = 'admin-token';
let token: string | null = null;
try { token = sessionStorage.getItem(TOKEN_KEY); } catch { /* storage unavailable */ }

export const auth = {
  get token() { return token; },
  set(value: string | null) {
    token = value;
    try { value ? sessionStorage.setItem(TOKEN_KEY, value) : sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
  onExpired: () => {},
};

/** Thrown for any non-2xx response. `fields` holds per-field validation messages when the API sent them. */
export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string[]> = {}) { super(message); }
  /** All messages as one readable string. */
  get summary(): string {
    const lines = Object.entries(this.fields).flatMap(([field, msgs]) => msgs.map((m) => (field ? `${field}: ${m}` : m)));
    return lines.length ? lines.join('\n') : this.message;
  }
}

async function request<T>(method: string, path: string, body?: unknown, isForm = false): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method, headers,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, `Cannot reach the API at ${API_URL}. Is it running?`);
  }

  if (response.status === 401 && path !== '/api/auth/login') auth.onExpired();
  if (response.ok) {
    if (response.status === 204) return undefined as T;
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  let message = `Request failed (${response.status}).`;
  let fields: Record<string, string[]> = {};
  try {
    const problem = (await response.json()) as { title?: string; detail?: string; errors?: Record<string, string[]> };
    if (problem.title) message = problem.title;
    if (problem.errors) fields = problem.errors;
  } catch { /* not JSON */ }
  if (response.status === 429) message = 'Too many requests. Please wait a moment and try again.';
  throw new ApiError(response.status, message, fields);
}

export const http = {
  get: <T,>(path: string) => request<T>('GET', path),
  post: <T,>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T,>(path: string, body?: unknown) => request<T>('PUT', path, body ?? {}),
  del: (path: string) => request<void>('DELETE', path),
  upload: <T,>(path: string, form: FormData) => request<T>('POST', path, form, true),
};

/** Uploaded images are returned as "/uploads/x.png"; make them loadable from the dashboard's origin. */
export const assetUrl = (path: string | null | undefined): string =>
  !path ? '' : /^(https?:)?\/\//i.test(path) ? path : `${API_URL}${path}`;
