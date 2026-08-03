import type { components } from '@/api/generated/banking';

export type BankingMe = Required<components['schemas']['BankingMeResponse']>;

export type AccountStatus = 'ACTIVE';

export interface Account {
  accountId: number;
  accountNumber: string;
  balance: number;
  status: AccountStatus;
}

export interface CreateAccountRequest {
  accountPassword: string;
}

export interface DepositAccountRequest {
  amount: number;
}

export interface DepositAccountResponse {
  accountId: number;
  accountNumber: string;
  amount: number;
  balanceAfter: number;
  transactionType: 'DEPOSIT';
}

export type TransferStatus = 'REQUESTED' | 'COMPLETED' | 'FAILED';

export interface TransferCreateRequest {
  toAccountNumber: string;
  amount: number;
  accountPassword: string;
}

export interface TransferResponse {
  transferNo: string;
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  fromBalanceAfter: number;
  status: TransferStatus;
  completedAt: string;
}

export type TransactionType = 'DEPOSIT' | 'TRANSFER_OUT' | 'TRANSFER_IN';
export type TransactionDirection = 'IN' | 'OUT';
export type TransactionQueryType = 'ALL' | 'IN' | 'OUT';
export type TransactionRangeType = '1M' | '3M' | '6M' | 'CUSTOM';

export interface TransactionHistoryItem {
  transactionId: number;
  transactionType: TransactionType;
  direction: TransactionDirection;
  title: string;
  amount: number;
  signedAmount: number;
  balanceAfter: number;
  counterpartyAccountNumber: string | null;
  transferNo: string | null;
  createdAt: string;
}

export interface TransactionHistorySliceResponse {
  items: TransactionHistoryItem[];
  hasNext: boolean;
  nextCursorCreatedAt: string | null;
  nextCursorId: number | null;
}

export interface TransactionHistoryQuery {
  type?: TransactionQueryType;
  from?: string;
  to?: string;
  cursorCreatedAt?: string;
  cursorId?: number;
  size?: number;
}
