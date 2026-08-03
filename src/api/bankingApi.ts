import http from './http';
import type { ApiResponse } from './types';
import type {
  Account,
  BankingMe,
  CreateAccountRequest,
  DepositAccountRequest,
  DepositAccountResponse,
  TransferCreateRequest,
  TransferResponse,
  TransactionHistoryQuery,
  TransactionHistorySliceResponse,
} from '@/types/banking';

export const getBankingMe = () =>
  http.get<ApiResponse<BankingMe>>('/banking/me');

export const getMyAccount = () =>
  http.get<ApiResponse<Account>>('/banking/accounts/me');

export const createAccount = (request: CreateAccountRequest) =>
  http.post<ApiResponse<Account>>('/banking/accounts', request);

export const depositAccount = (request: DepositAccountRequest, idempotencyKey: string) =>
  http.post<ApiResponse<DepositAccountResponse>>('/banking/accounts/deposit', request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

export const transferPoint = (request: TransferCreateRequest, idempotencyKey: string) =>
  http.post<ApiResponse<TransferResponse>>('/banking/transfers', request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

export const getTransactionHistories = (query: TransactionHistoryQuery) =>
  http.get<ApiResponse<TransactionHistorySliceResponse>>('/banking/transactions', { params: query });
