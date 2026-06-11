const BASE_URL = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('access_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    // Try to refresh token
    const refreshed = await refreshToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${getToken()}`;
      return fetch(`${BASE_URL}${path}`, { ...options, headers });
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
    return;
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Xatolik yuz berdi' }));
    throw error;
  }

  if (res.status === 204) return null;
  return res.json();
}

async function refreshToken() {
  const refresh = localStorage.getItem('refresh_token');
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem('access_token', data.access);
    return true;
  } catch {
    return false;
  }
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) =>
    request('/auth/login/', { method: 'POST', body: JSON.stringify({ email, password }) }),

  register: (data) =>
    request('/auth/register/', { method: 'POST', body: JSON.stringify(data) }),

  me: () => request('/auth/me/'),

  updateProfile: (data) =>
    request('/auth/me/', { method: 'PUT', body: JSON.stringify(data) }),

  changePassword: (data) =>
    request('/auth/change-password/', { method: 'POST', body: JSON.stringify(data) }),

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
};

// ── Jobs ──────────────────────────────────────────────────────────────────────
export const jobsAPI = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/jobs/${q ? `?${q}` : ''}`);
  },

  detail: (id) => request(`/jobs/${id}/`),

  featured: () => request('/jobs/featured/'),

  tags: () => request('/jobs/tags/'),

  create: (data) =>
    request('/jobs/', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) =>
    request(`/jobs/${id}/`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id) =>
    request(`/jobs/${id}/`, { method: 'DELETE' }),
};

// ── Companies ─────────────────────────────────────────────────────────────────
export const companiesAPI = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/companies/${q ? `?${q}` : ''}`);
  },

  detail: (id) => request(`/companies/${id}/`),

  create: (data) =>
    request('/companies/', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) =>
    request(`/companies/${id}/`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id) =>
    request(`/companies/${id}/`, { method: 'DELETE' }),
};

// ── Applications ──────────────────────────────────────────────────────────────
export const applicationsAPI = {
  list: () => request('/applications/'),

  apply: (jobId, coverLetter) =>
    request('/applications/', {
      method: 'POST',
      body: JSON.stringify({ job: jobId, cover_letter: coverLetter }),
    }),

  withdraw: (id) =>
    request(`/applications/${id}/`, { method: 'DELETE' }),

  updateStatus: (id, status, notes, nextStep) =>
    request(`/applications/${id}/update_status/`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes, next_step: nextStep }),
    }),
};

// ── Messages ──────────────────────────────────────────────────────────────────
export const messagingAPI = {
  conversations: () => request('/messages/conversations/'),

  messages: (convId) => request(`/messages/conversations/${convId}/messages/`),

  sendMessage: (convId, text) =>
    request(`/messages/conversations/${convId}/messages/`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  startConversation: (participantIds) =>
    request('/messages/conversations/', {
      method: 'POST',
      body: JSON.stringify({ participants: participantIds }),
    }),
};

// ── Articles ──────────────────────────────────────────────────────────────────
export const articlesAPI = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/articles/${q ? `?${q}` : ''}`);
  },

  detail: (id) => request(`/articles/${id}/`),

  featured: () => request('/articles/featured/'),

  create: (data) =>
    request('/articles/', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) =>
    request(`/articles/${id}/`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id) =>
    request(`/articles/${id}/`, { method: 'DELETE' }),
};
