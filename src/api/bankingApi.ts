import http from './http';
import type { ApiResponse } from './types';
import type {
  Account,
  CreateAccountRequest,
  DepositAccountRequest,
  DepositAccountResponse,
  TransferCreateRequest,
  TransferResponse,
  TransactionHistoryQuery,
  TransactionHistorySliceResponse,
} from '@/types/banking';

export const getMyAccount = () =>
  http.get<ApiResponse<Account>>('/banking/accounts/me');

export const createAccount = (request: CreateAccountRequest) =>
  http.post<ApiResponse<Account>>('/banking/accounts', request);

export const depositAccount = (request: DepositAccountRequest) =>
  http.post<ApiResponse<DepositAccountResponse>>('/banking/accounts/deposit', request);

export const transferPoint = (request: TransferCreateRequest) =>
  http.post<ApiResponse<TransferResponse>>('/banking/transfers', request);

export const getTransactionHistories = (query: TransactionHistoryQuery) =>
  http.get<ApiResponse<TransactionHistorySliceResponse>>('/banking/transactions', { params: query });
