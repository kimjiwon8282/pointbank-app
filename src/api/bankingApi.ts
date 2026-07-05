import http from './http';
import type { ApiResponse } from './types';
import type {
  Account,
  CreateAccountRequest,
  DepositAccountRequest,
  DepositAccountResponse,
} from '@/types/banking';

export const getMyAccount = () =>
  http.get<ApiResponse<Account>>('/banking/accounts/me');

export const createAccount = (request: CreateAccountRequest) =>
  http.post<ApiResponse<Account>>('/banking/accounts', request);

export const depositAccount = (request: DepositAccountRequest) =>
  http.post<ApiResponse<DepositAccountResponse>>('/banking/accounts/deposit', request);
