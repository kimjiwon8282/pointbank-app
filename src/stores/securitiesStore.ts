import { defineStore } from 'pinia';
import {
  depositSecuritiesCash,
  getMySecuritiesAccount,
  getMySecuritiesCash,
} from '@/api/securitiesApi';
import type { ApiErrorResponse } from '@/api/types';
import type {
  SecuritiesAccount,
  SecuritiesCashAccount,
  SecuritiesDepositResponse,
} from '@/types/securities';

function asApiError(error: unknown): Partial<ApiErrorResponse> {
  return error && typeof error === 'object' ? error as Partial<ApiErrorResponse> : {};
}

function createIdempotencyKey(): string {
  const uuid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `dep-${uuid}`.slice(0, 56);
}

const clearPendingDepositCodes = new Set([
  'BAD_REQUEST',
  'INVALID_ACCOUNT_PASSWORD',
  'INSUFFICIENT_BALANCE',
  'ACCOUNT_NOT_FOUND',
  'SECURITIES_CASH_ACCOUNT_NOT_FOUND',
  'IDEMPOTENCY_KEY_CONFLICT',
]);

const errorMessages: Record<string, string> = {
  UNAUTHORIZED: '로그인이 필요합니다.',
  BAD_REQUEST: '입력값을 확인해주세요.',
  ACCOUNT_NOT_FOUND: '대표계좌를 먼저 개설해주세요.',
  ACCOUNT_NOT_ACTIVE: '이용할 수 없는 대표계좌입니다.',
  INVALID_ACCOUNT_PASSWORD: '계좌 비밀번호가 일치하지 않습니다.',
  INSUFFICIENT_BALANCE: '대표계좌 잔액이 부족합니다.',
  SECURITIES_CASH_ACCOUNT_NOT_FOUND: '증권계좌 개설 후 예수금 충전을 이용할 수 있습니다.',
  IDEMPOTENCY_KEY_CONFLICT: '이미 다른 요청으로 처리된 충전 요청입니다. 다시 시도해주세요.',
  FUND_TRANSFER_IN_PROGRESS: '동일한 충전 요청이 처리 중입니다. 잠시 후 다시 확인해주세요.',
};

export const useSecuritiesStore = defineStore('securities', {
  state: () => ({
    securitiesAccount: null as SecuritiesAccount | null,
    securitiesCash: null as SecuritiesCashAccount | null,
    loading: false,
    loaded: false,
    depositLoading: false,
    errorMessage: null as string | null,
    depositErrorMessage: null as string | null,
    lastDeposit: null as SecuritiesDepositResponse | null,
    pendingDepositKey: null as string | null,
    pendingDepositRequest: null as { amount: number; accountPassword: string } | null,
  }),

  actions: {
    getErrorMessage(error: unknown, fallback: string): string {
      const apiError = asApiError(error);
      if (apiError.code && errorMessages[apiError.code]) return errorMessages[apiError.code];
      return apiError.message || fallback;
    },

    getPendingDepositKey(amount: number, accountPassword: string): string {
      if (
        this.pendingDepositKey &&
        this.pendingDepositRequest?.amount === amount &&
        this.pendingDepositRequest.accountPassword === accountPassword
      ) {
        return this.pendingDepositKey;
      }

      this.pendingDepositKey = createIdempotencyKey();
      this.pendingDepositRequest = { amount, accountPassword };
      return this.pendingDepositKey;
    },

    clearPendingDepositKey(): void {
      this.pendingDepositKey = null;
      this.pendingDepositRequest = null;
    },

    async fetchSecuritiesAccount(): Promise<SecuritiesAccount | null> {
      try {
        const response = await getMySecuritiesAccount();
        this.securitiesAccount = response.data.data;
        return this.securitiesAccount;
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.httpStatus === 404 || apiError.code === 'SECURITIES_ACCOUNT_NOT_FOUND') {
          this.securitiesAccount = null;
          return null;
        }
        throw error;
      }
    },

    async fetchSecuritiesCash(): Promise<SecuritiesCashAccount | null> {
      try {
        const response = await getMySecuritiesCash();
        this.securitiesCash = response.data.data;
        return this.securitiesCash;
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.code === 'SECURITIES_CASH_ACCOUNT_NOT_FOUND' || apiError.httpStatus === 404) {
          this.securitiesCash = null;
          this.errorMessage = errorMessages.SECURITIES_CASH_ACCOUNT_NOT_FOUND;
          return null;
        }
        throw error;
      }
    },

    async fetchOverview(): Promise<void> {
      this.loading = true;
      this.errorMessage = null;
      try {
        const account = await this.fetchSecuritiesAccount();
        if (account) {
          await this.fetchSecuritiesCash();
        } else {
          this.securitiesCash = null;
        }
        this.loaded = true;
      } catch (error) {
        this.errorMessage = this.getErrorMessage(error, '증권 정보를 불러오지 못했습니다.');
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async depositCash(amount: number, accountPassword: string): Promise<SecuritiesDepositResponse> {
      if (this.depositLoading) {
        throw new Error('충전 요청을 처리 중입니다.');
      }

      this.depositLoading = true;
      this.depositErrorMessage = null;
      this.lastDeposit = null;
      const depositKey = this.getPendingDepositKey(amount, accountPassword);
      try {
        const response = await depositSecuritiesCash({ amount, accountPassword }, depositKey);
        const result = response.data.data;
        this.clearPendingDepositKey();
        this.lastDeposit = result;
        this.securitiesCash = {
          securitiesCashAccountId: result.securitiesCashAccountId,
          memberId: result.memberId,
          cashBalance: result.cashBalance,
          reservedCash: result.reservedCash,
          availableCash: result.availableCash,
          status: 'ACTIVE',
        };
        await this.fetchSecuritiesCash();
        return result;
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.code && clearPendingDepositCodes.has(apiError.code)) {
          this.clearPendingDepositKey();
        }
        this.depositErrorMessage = this.getErrorMessage(error, '예수금 충전에 실패했습니다.');
        throw error;
      } finally {
        this.depositLoading = false;
      }
    },

    clearSecurities() {
      this.securitiesAccount = null;
      this.securitiesCash = null;
      this.loading = false;
      this.loaded = false;
      this.depositLoading = false;
      this.errorMessage = null;
      this.depositErrorMessage = null;
      this.lastDeposit = null;
      this.clearPendingDepositKey();
    },
  },
});
