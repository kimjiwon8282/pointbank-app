import { defineStore } from 'pinia';
import { createAccount as createAccountApi, depositAccount, getMyAccount, transferPoint as transferPointApi } from '@/api/bankingApi';
import type { ApiErrorResponse } from '@/api/types';
import type { Account, TransferCreateRequest, TransferResponse } from '@/types/banking';

function asApiError(error: unknown): Partial<ApiErrorResponse> {
  return error && typeof error === 'object' ? error as Partial<ApiErrorResponse> : {};
}

function matchesError(error: unknown, status: number, codes: string[]): boolean {
  const apiError = asApiError(error);
  return apiError.httpStatus === status || Boolean(apiError.code && codes.includes(apiError.code));
}

function createIdempotencyKey(prefix: 'deposit' | 'transfer'): string {
  const uuid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}-${uuid}`.slice(0, 56);
}

const deterministicRequestErrorCodes = new Set([
  'BAD_REQUEST',
  'ACCOUNT_NOT_FOUND',
  'ACCOUNT_NOT_ACTIVE',
  'INVALID_ACCOUNT_PASSWORD',
  'INSUFFICIENT_BALANCE',
  'RECEIVER_ACCOUNT_NOT_FOUND',
  'CANNOT_TRANSFER_TO_SELF',
  'IDEMPOTENCY_KEY_CONFLICT',
]);

export const useAccountStore = defineStore('account', {
  state: () => ({
    account: null as Account | null,
    loading: false,
    loaded: false,
    errorMessage: null as string | null,
    transferring: false,
    transferErrorMessage: null as string | null,
    lastTransfer: null as TransferResponse | null,
    pendingDepositKey: null as string | null,
    pendingDepositAmount: null as number | null,
    pendingTransferKey: null as string | null,
    pendingTransferSignature: null as string | null,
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

    async deposit(amount: number): Promise<void> {
      this.errorMessage = null;
      if (!Number.isInteger(amount) || amount < 1 || amount > 1_000_000) {
        this.errorMessage = '충전 금액은 1P 이상 1,000,000P 이하의 정수로 입력해주세요.';
        throw new Error(this.errorMessage);
      }

      this.loading = true;
      try {
        if (!this.pendingDepositKey || this.pendingDepositAmount !== amount) {
          this.pendingDepositKey = createIdempotencyKey('deposit');
          this.pendingDepositAmount = amount;
        }
        const response = await depositAccount({ amount }, this.pendingDepositKey);
        const result = response.data.data;
        this.pendingDepositKey = null;
        this.pendingDepositAmount = null;
        if (this.account) {
          this.account = {
            ...this.account,
            accountId: result.accountId,
            accountNumber: result.accountNumber,
            balance: result.balanceAfter,
          };
        }
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.code && deterministicRequestErrorCodes.has(apiError.code)) {
          this.pendingDepositKey = null;
          this.pendingDepositAmount = null;
        }
        if (matchesError(error, 404, ['ACCOUNT_NOT_FOUND', 'ACCOUNT_DOES_NOT_EXIST'])) {
          this.account = null;
          this.loaded = true;
          this.errorMessage = apiError.message || '계좌가 없습니다. 먼저 계좌를 개설해주세요.';
        } else if (apiError.httpStatus === 400) {
          this.errorMessage = apiError.message || '충전 금액을 확인해주세요.';
        } else if (apiError.httpStatus === 409) {
          this.errorMessage = apiError.message || '현재 계좌 상태에서는 충전할 수 없습니다.';
        } else {
          this.errorMessage = apiError.message || '포인트 충전에 실패했습니다.';
        }
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async transferPoint(request: TransferCreateRequest): Promise<TransferResponse> {
      if (this.transferring) {
        throw new Error('송금 요청이 처리 중입니다.');
      }

      this.transferring = true;
      this.transferErrorMessage = null;
      this.lastTransfer = null;
      try {
        const signature = `${request.toAccountNumber}:${request.amount}:${request.accountPassword}`;
        if (!this.pendingTransferKey || this.pendingTransferSignature !== signature) {
          this.pendingTransferKey = createIdempotencyKey('transfer');
          this.pendingTransferSignature = signature;
        }
        const response = await transferPointApi(request, this.pendingTransferKey);
        const transfer = response.data.data;
        this.pendingTransferKey = null;
        this.pendingTransferSignature = null;
        if (this.account) {
          this.account = { ...this.account, balance: transfer.fromBalanceAfter };
        }
        this.lastTransfer = transfer;
        return transfer;
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.code && deterministicRequestErrorCodes.has(apiError.code)) {
          this.pendingTransferKey = null;
          this.pendingTransferSignature = null;
        }
        const messages: Record<string, string> = {
          RECEIVER_ACCOUNT_NOT_FOUND: '받는 계좌를 찾을 수 없습니다.',
          CANNOT_TRANSFER_TO_SELF: '내 계좌로는 송금할 수 없습니다.',
          INVALID_ACCOUNT_PASSWORD: '계좌 비밀번호가 일치하지 않습니다.',
          INSUFFICIENT_BALANCE: '잔액이 부족합니다.',
          ACCOUNT_NOT_ACTIVE: '현재 계좌 상태에서는 송금할 수 없습니다.',
          ACCOUNT_NOT_FOUND: '내 계좌를 찾을 수 없습니다.',
          BAD_REQUEST: '송금 정보를 다시 확인해주세요.',
        };
        this.transferErrorMessage = apiError.code && messages[apiError.code]
          ? messages[apiError.code]
          : apiError.message || '송금 중 오류가 발생했습니다.';
        throw error;
      } finally {
        this.transferring = false;
      }
    },

    clearAccount() {
      this.account = null;
      this.loading = false;
      this.loaded = false;
      this.errorMessage = null;
      this.transferring = false;
      this.transferErrorMessage = null;
      this.lastTransfer = null;
      this.pendingDepositKey = null;
      this.pendingDepositAmount = null;
      this.pendingTransferKey = null;
      this.pendingTransferSignature = null;
    },
  },
});
