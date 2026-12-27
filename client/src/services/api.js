import axios from 'axios';

const readCookie = (name) => {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
};

let onUnauthorizedCallback = null;
let csrfToken = '';

export const setUnauthorizedHandler = (handler) => {
  onUnauthorizedCallback = handler;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    const requestToken = csrfToken || readCookie('lconnect_csrf');
    if (requestToken) {
      config.headers['X-CSRF-Token'] = requestToken;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const responseToken = response.headers['x-csrf-token'];
    if (responseToken) csrfToken = responseToken;
    return response;
  },
  (error) => {
    const statusCode = error.response?.status || 0;
    const code = error.response?.data?.code || 'NETWORK_ERROR';
    const requestUrl = error.config?.url || '';

    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please check your connection and try again.'
        : error.message === 'Network Error'
          ? 'Unable to reach the LConnect server. Please verify the API is running.'
          : 'Something went wrong. Please try again.');

    const isAuthProbe = requestUrl.includes('/auth/me') || requestUrl.includes('/auth/login');
    if (
      onUnauthorizedCallback &&
      !isAuthProbe &&
      (statusCode === 401 || code === 'ACCOUNT_SUSPENDED' || code === 'ACCOUNT_BLOCKED')
    ) {
      onUnauthorizedCallback({ statusCode, code, message });
    }

    return Promise.reject({
      ...error,
      friendlyMessage: message,
      statusCode,
      code,
      details: error.response?.data?.details || null,
    });
  }
);

export default api;
