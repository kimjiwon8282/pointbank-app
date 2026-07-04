import { defineStore } from 'pinia';
import type { AuthMember, LoginResponse } from '@/types/auth';
import {
  getMe,
  logout as logoutApi,
  refreshToken as refreshTokenApi,
  setupSimplePassword as setupSimplePasswordApi,
  simpleLogin as simpleLoginApi,
} from '@/api/authApi';
import { AUTH_STORAGE_KEYS } from './storageKeys';

export { AUTH_STORAGE_KEYS } from './storageKeys';

function createDeviceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `device-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadMember(): AuthMember | null {
  const savedMember = localStorage.getItem(AUTH_STORAGE_KEYS.member);
  if (!savedMember) return null;

  try {
    return JSON.parse(savedMember) as AuthMember;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEYS.member);
    return null;
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: null as string | null,
    refreshToken: null as string | null,
    member: null as AuthMember | null,
    deviceId: null as string | null,
    simpleLoginEnabled: false,
    initialized: false,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.accessToken),
    needsSimplePasswordSetup: (state) =>
      Boolean(state.member && !state.member.simplePasswordSet),
  },

  actions: {
    initializeAuth() {
      if (this.initialized) return;

      this.accessToken = localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
      this.refreshToken = localStorage.getItem(AUTH_STORAGE_KEYS.refreshToken);
      this.member = loadMember();
      this.simpleLoginEnabled = localStorage.getItem(AUTH_STORAGE_KEYS.simpleLoginEnabled) === 'true';
      this.ensureDeviceId();
      this.initialized = true;
    },

    ensureDeviceId(): string {
      const savedDeviceId = localStorage.getItem(AUTH_STORAGE_KEYS.deviceId);
      this.deviceId = savedDeviceId || createDeviceId();
      if (!savedDeviceId) {
        localStorage.setItem(AUTH_STORAGE_KEYS.deviceId, this.deviceId);
      }
      return this.deviceId;
    },

    setTokens(accessToken: string, refreshToken: string) {
      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
      localStorage.setItem(AUTH_STORAGE_KEYS.accessToken, accessToken);
      localStorage.setItem(AUTH_STORAGE_KEYS.refreshToken, refreshToken);
    },

    setMember(member: AuthMember) {
      this.member = member;
      localStorage.setItem(AUTH_STORAGE_KEYS.member, JSON.stringify(member));
    },

    setAuth(loginResponse: LoginResponse) {
      const { accessToken, refreshToken, ...member } = loginResponse;
      this.setTokens(accessToken, refreshToken);
      this.setMember(member);
    },

    async fetchMe(): Promise<AuthMember> {
      try {
        const response = await getMe();
        this.setMember(response.data.data);
        return response.data.data;
      } catch (error) {
        this.clearAuth();
        throw error;
      }
    },

    async setupSimplePassword(simplePassword: string, confirmSimplePassword: string) {
      const response = await setupSimplePasswordApi({
        deviceId: this.ensureDeviceId(),
        simplePassword,
        confirmSimplePassword,
      });
      if (this.member) {
        this.setMember({ ...this.member, simplePasswordSet: true });
      }
      this.enableSimpleLogin();
      return response.data.data;
    },

    async simpleLogin(simplePassword: string): Promise<LoginResponse> {
      const response = await simpleLoginApi({
        deviceId: this.ensureDeviceId(),
        simplePassword,
      });
      this.setAuth(response.data.data);
      this.enableSimpleLogin();
      return response.data.data;
    },

    async refreshTokens(): Promise<string> {
      const savedRefreshToken = this.refreshToken || localStorage.getItem(AUTH_STORAGE_KEYS.refreshToken);
      if (!savedRefreshToken) {
        this.clearAuth();
        throw new Error('Refresh token is unavailable.');
      }

      try {
        const response = await refreshTokenApi({ refreshToken: savedRefreshToken });
        const tokens = response.data.data;
        this.setTokens(tokens.accessToken, tokens.refreshToken);
        return tokens.accessToken;
      } catch (error) {
        this.clearAuth();
        throw error;
      }
    },

    async logout() {
      const savedRefreshToken = this.refreshToken;
      try {
        if (savedRefreshToken) {
          await logoutApi({ refreshToken: savedRefreshToken });
        }
      } finally {
        this.clearAuth();
      }
    },

    enableSimpleLogin() {
      this.simpleLoginEnabled = true;
      localStorage.setItem(AUTH_STORAGE_KEYS.simpleLoginEnabled, 'true');
    },

    disableSimpleLogin() {
      this.simpleLoginEnabled = false;
      localStorage.removeItem(AUTH_STORAGE_KEYS.simpleLoginEnabled);
    },

    clearAuth() {
      this.accessToken = null;
      this.refreshToken = null;
      this.member = null;
      localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
      localStorage.removeItem(AUTH_STORAGE_KEYS.refreshToken);
      localStorage.removeItem(AUTH_STORAGE_KEYS.member);
    },

    getAccessToken(): string | null {
      return this.accessToken;
    },

    getRefreshToken(): string | null {
      return this.refreshToken;
    },
  },
});
