import { useState, useEffect, useCallback } from 'react';

export function useApi(fetcher, deps = []) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (e) {
      setError(e?.detail || e?.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, reload: load };
}

/* Silently refresh the JWT access token using the stored refresh token. */
async function tryRefresh() {
  const refresh = localStorage.getItem('refresh_token');
  if (!refresh) return false;
  try {
    const res = await fetch('/api/auth/refresh/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem('access_token', data.access);
    if (data.refresh) localStorage.setItem('refresh_token', data.refresh);
    return true;
  } catch {
    return false;
  }
}

/* Authenticated fetch — auto-injects Bearer token, supports FormData.
   On 401 it attempts one silent token refresh before giving up. */
export async function authFetch(path, options = {}) {
  const token = localStorage.getItem('access_token');
  const isFormData = options.body instanceof FormData;

  const buildHeaders = (t) => ({
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(t ? { Authorization: `Bearer ${t}` } : {}),
    ...options.headers,
  });

  let res = await fetch(path, { ...options, headers: buildHeaders(token) });

  // Auto-refresh on 401 (token expired)
  if (res.status === 401 && path !== '/api/auth/refresh/') {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const newToken = localStorage.getItem('access_token');
      res = await fetch(path, { ...options, headers: buildHeaders(newToken) });
    } else if (localStorage.getItem('access_token') === token) {
      // Only clear if token wasn't replaced by a fresh login during this request
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('admin_user');
      localStorage.removeItem('user');
    }
  }

  if (res.status === 204) return null;
  const json = await res.json();
  if (!res.ok) throw json;
  return json;
}

const toBody = (body) => body instanceof FormData ? body : JSON.stringify(body);

export const api = {
  get:    (url)         => authFetch(url),
  post:   (url, body)   => authFetch(url, { method: 'POST',   body: toBody(body) }),
  put:    (url, body)   => authFetch(url, { method: 'PUT',    body: toBody(body) }),
  patch:  (url, body)   => authFetch(url, { method: 'PATCH',  body: toBody(body) }),
  delete: (url)         => authFetch(url, { method: 'DELETE' }),
};
