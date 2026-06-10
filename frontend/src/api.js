// Central API helper for all authenticated requests.

const BASE = '/api/v1';

export const fetchApi = async (endpoint, options = {}) => {
  const token = localStorage.getItem('access_token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token expired or invalid — force back to login
    clearSession();
    window.location.replace('/#/auth/login');
    throw new Error('Session expired. Please log in again.');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `API Error: ${response.status}`);
  }

  // 204 No Content — return null (no body to parse)
  if (response.status === 204) return null;

  return response.json();
};

// ─── Session helpers ─────────────────────────────────────────────────────────

function persistSession(data) {
  localStorage.setItem('access_token', data.access_token);
  localStorage.setItem('user_role', data.role);
  // Also store user_id and org_id so pages can reference them without extra API calls
  localStorage.setItem('user_id', data.user_id);
  localStorage.setItem('org_id', data.org_id);
}

function clearSession() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user_role');
  localStorage.removeItem('user_id');
  localStorage.removeItem('org_id');
}

export const logoutApi = () => {
    clearSession();
};

// ─── Auth actions ────────────────────────────────────────────────────────────

export const loginApi = async (email, password) => {
  const data = await fetchApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  persistSession(data);
  return data;
};

export const registerApi = async (body) => {
  const data = await fetchApi('/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  persistSession(data);
  return data;
};