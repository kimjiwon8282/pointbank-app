import http from './http';
import type { ApiResponse } from './types';
import type {
  SecuritiesAccount,
  SecuritiesCashAccount,
  SecuritiesDepositRequest,
  SecuritiesDepositResponse,
} from '@/types/securities';

export const getMySecuritiesAccount = () =>
  http.get<ApiResponse<SecuritiesAccount>>('/securities/accounts/me');

export const getMySecuritiesCash = () =>
  http.get<ApiResponse<SecuritiesCashAccount>>('/banking/funds/securities/me');

export const depositSecuritiesCash = (request: SecuritiesDepositRequest, idempotencyKey: string) =>
  http.post<ApiResponse<SecuritiesDepositResponse>>('/banking/funds/securities/deposit', request, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
