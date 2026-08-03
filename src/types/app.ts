export interface UserState {
  name: string;
  phoneNumber: string;
}

export interface SignupDraft {
  name: string;
  phoneNumber: string;
  phoneVerified: boolean;
}

export interface TransferDraft {
  recipientName: string;
  maskedName: string;
  bankName: string;
  accountNumber: string;
  amount: number;
}

export interface AppState {
  user: UserState;
  signupDraft: SignupDraft;
  transferDraft: TransferDraft;
}
