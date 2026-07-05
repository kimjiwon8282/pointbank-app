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
