import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { AUTH_STORAGE_KEYS } from '@/stores/storageKeys';

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

interface HttpAuthHandlers {
  refreshTokens: () => Promise<string>;
  onAuthFailure: () => void;
}

let authHandlers: HttpAuthHandlers | null = null;
let refreshPromise: Promise<string> | null = null;

const refreshExcludedPaths = ['/auth/login', '/auth/simple-login', '/auth/token/refresh'];

export function configureHttpAuth(handlers: HttpAuthHandlers) {
  authHandlers = handlers;
}

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

http.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableRequestConfig | undefined;
    const isExcluded = refreshExcludedPaths.some((path) => config?.url?.includes(path));

    if (error.response?.status === 401 && config && !config._retry && !isExcluded && authHandlers) {
      config._retry = true;
      const currentAccessToken = localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
      const requestAuthorization = config.headers.Authorization?.toString();

      // A slower request may return 401 after another request has already refreshed the token.
      if (currentAccessToken && requestAuthorization && requestAuthorization !== `Bearer ${currentAccessToken}`) {
        config.headers.Authorization = `Bearer ${currentAccessToken}`;
        return http(config);
      }

      try {
        refreshPromise ??= authHandlers.refreshTokens().finally(() => {
          refreshPromise = null;
        });
        const accessToken = await refreshPromise;
        config.headers.Authorization = `Bearer ${accessToken}`;
        return http(config);
      } catch {
        authHandlers.onAuthFailure();
      }
    }

    if (error.response?.data && typeof error.response.data === 'object') {
      return Promise.reject({ ...error.response.data, httpStatus: error.response.status });
    }
    return Promise.reject(error);
  },
);

export default http;
