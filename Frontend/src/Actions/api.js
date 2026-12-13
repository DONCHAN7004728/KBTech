const getBaseUrl = () => {
  try {
    const envUrl = import.meta.env.VITE_API_BASE_URL;
    if (envUrl) return envUrl.replace(/\/$/, '');
  } catch (e) {
    console.warn('VITE_API_BASE_URL not found');
  }
  return 'http://localhost:8000';
};

const BASE_URL = getBaseUrl();

export const saveTokens = (data, remember = true) => {
  const payload = data?.data || data?.result || data?.tokens || data || {};

  const accessToken = payload.access_token || payload.accessToken || payload.access || payload.token;
  const refreshToken = payload.refresh_token || payload.refreshToken || payload.refresh;

  if (accessToken) {
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;
    otherStorage.removeItem('access_token');
    otherStorage.removeItem('refresh_token');
    storage.setItem('access_token', accessToken);
    if (refreshToken) {
      storage.setItem('refresh_token', refreshToken);
    }
    return true;
  }
  return false;
};

const getTokenStorage = () =>
  localStorage.getItem('access_token') || localStorage.getItem('refresh_token')
    ? localStorage
    : sessionStorage;

export const getAccessToken = () =>
  localStorage.getItem('access_token') || sessionStorage.getItem('access_token');

export const clearAuthState = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('upolobdhi-user');
  sessionStorage.removeItem('access_token');
  sessionStorage.removeItem('refresh_token');
  sessionStorage.removeItem('upolobdhi-user');
};


const formatError = (data, fallback) => {
  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join(' ') || fallback;
  }
  if (data?.error?.message) return data.error.message;
  if (Array.isArray(data?.detail)) {
    return data.detail.map(err => {
      const field = err.loc?.slice(-1)[0] || 'Field';
      return `${field}: ${err.msg}`;
    }).join('. ');
  }

  return data?.detail || data?.message || fallback;
};

export const apiRequest = async (endpoint, options = {}) => {
  const { responseType = 'json', ...requestOptions } = options;
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${BASE_URL}${path}`;

  const headers = { 'Accept': 'application/json', ...requestOptions.headers };
  const token = getAccessToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let body = requestOptions.body;
  if (body && typeof body === 'object' && !(body instanceof FormData)) {
    body = JSON.stringify(body);
    if (!headers['Content-Type']) headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(url, { ...requestOptions, headers, body });

    
    if (response.status === 204) return null;

    
    const data = response.ok && responseType === 'blob'
      ? await response.blob()
      : await response.json().catch(() => null);

    if (!response.ok) {
      const error = new Error(formatError(data, `Error ${response.status}: ${response.statusText}`));
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    throw error;
  }
};
