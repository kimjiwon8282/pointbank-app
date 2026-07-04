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
