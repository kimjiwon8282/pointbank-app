import { defineStore } from 'pinia';
import { createAccount as createAccountApi, getMyAccount } from '@/api/bankingApi';
import type { ApiErrorResponse } from '@/api/types';
import type { Account } from '@/types/banking';

function asApiError(error: unknown): Partial<ApiErrorResponse> {
  return error && typeof error === 'object' ? error as Partial<ApiErrorResponse> : {};
}

function matchesError(error: unknown, status: number, codes: string[]): boolean {
  const apiError = asApiError(error);
  return apiError.httpStatus === status || Boolean(apiError.code && codes.includes(apiError.code));
}

export const useAccountStore = defineStore('account', {
  state: () => ({
    account: null as Account | null,
    loading: false,
    loaded: false,
    errorMessage: null as string | null,
  }),

  actions: {
    async fetchMyAccount(): Promise<Account | null> {
      this.loading = true;
      this.errorMessage = null;
      try {
        const response = await getMyAccount();
        this.account = response.data.data;
        this.loaded = true;
        return this.account;
      } catch (error) {
        if (matchesError(error, 404, ['ACCOUNT_NOT_FOUND', 'ACCOUNT_DOES_NOT_EXIST'])) {
          this.account = null;
          this.loaded = true;
          return null;
        }
        this.errorMessage = asApiError(error).message || '계좌 정보를 불러오지 못했습니다.';
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async createAccount(accountPassword: string): Promise<Account> {
      this.loading = true;
      this.errorMessage = null;
      try {
        const response = await createAccountApi({ accountPassword });
        this.account = response.data.data;
        this.loaded = true;
        return this.account;
      } catch (error) {
        if (matchesError(error, 409, ['ACCOUNT_ALREADY_EXISTS'])) {
          this.errorMessage = '이미 계좌가 존재합니다.';
          this.loading = false;
          try {
            await this.fetchMyAccount();
          } catch {
            // Keep the conflict message; a later home refresh can retry synchronization.
          }
          this.errorMessage = '이미 계좌가 존재합니다.';
          throw error;
        }
        const apiError = asApiError(error);
        this.errorMessage = apiError.httpStatus === 400
          ? apiError.message || '계좌 비밀번호를 확인해주세요.'
          : apiError.message || '계좌 개설에 실패했습니다.';
        throw error;
      } finally {
        this.loading = false;
      }
    },

    clearAccount() {
      this.account = null;
      this.loading = false;
      this.loaded = false;
      this.errorMessage = null;
    },
  },
});
