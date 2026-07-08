export type SecuritiesAccountStatus = 'ACTIVE' | string;
export type SecuritiesCashStatus = 'ACTIVE' | 'SUSPENDED' | string;
export type SecuritiesDepositStatus = 'COMPLETED' | string;

export interface SecuritiesAccount {
  accountId: number;
  accountNumber: string;
  status: SecuritiesAccountStatus;
}

export interface SecuritiesCashAccount {
  securitiesCashAccountId: number;
  memberId: number;
  cashBalance: number;
  reservedCash: number;
  availableCash: number;
  status: SecuritiesCashStatus;
}

export interface SecuritiesDepositRequest {
  amount: number;
  accountPassword: string;
}

export interface SecuritiesDepositResponse {
  fundTransferId: number;
  requestNo: string;
  memberId: number;
  bankingAccountId: number;
  securitiesCashAccountId: number;
  amount: number;
  bankingBalanceAfter: number;
  cashBalance: number;
  reservedCash: number;
  availableCash: number;
  status: SecuritiesDepositStatus;
  completedAt: string;
}
