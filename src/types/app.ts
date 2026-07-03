export interface UserState {
  name: string;
  phoneNumber: string;
}

export interface SignupDraft {
  name: string;
  phoneNumber: string;
  phoneVerified: boolean;
}

export interface AccountState {
  name: string;
  number: string;
  balance: number;
}

export interface TransferDraft {
  recipientName: string;
  maskedName: string;
  bankName: string;
  accountNumber: string;
  amount: number;
}

export type TransactionStatus = 'COMPLETED' | 'HELD';
export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL';

export interface TransactionState {
  id: number;
  type: TransactionType;
  counterpartyName: string;
  bankName: string;
  accountNumber: string;
  amount: number;
  status: TransactionStatus;
  description: string;
  date: string;
}

export interface AppState {
  user: UserState;
  signupDraft: SignupDraft;
  isSignedUp: boolean;
  isAuthenticated: boolean;
  isSimplePasswordSet: boolean;
  hasAccount: boolean;
  account: AccountState | null;
  transferDraft: TransferDraft;
  transactions: TransactionState[];
  deviceId: string;
}
