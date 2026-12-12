const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

let memoryAuthToken = '';

export function setAuthToken(token) {
  memoryAuthToken = token || '';
}

export function getAuthToken() {
  return memoryAuthToken;
}

export async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryAuthToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${memoryAuthToken}`;
  }

  const targetUrl = path.startsWith('http') ? path : `${API_BASE}${path}`;

  const res = await fetch(targetUrl, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
