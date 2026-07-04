import http from './http';
import type { ApiResponse } from './types';
import type { Account, CreateAccountRequest } from '@/types/banking';

export const getMyAccount = () =>
  http.get<ApiResponse<Account>>('/banking/accounts/me');

export const createAccount = (request: CreateAccountRequest) =>
  http.post<ApiResponse<Account>>('/banking/accounts', request);
