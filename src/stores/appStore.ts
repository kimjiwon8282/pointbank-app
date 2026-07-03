import { defineStore } from 'pinia';
import type { AppState, TransactionState } from '@/types/app';

const STORAGE_KEY = 'pointbank-app-wireframe-state';

const defaultState: AppState = {
  user: {
    name: '',
    phoneNumber: '',
  },
  signupDraft: {
    name: '',
    phoneNumber: '',
    phoneVerified: false,
  },
  isSignedUp: false,
  isAuthenticated: false,
  isSimplePasswordSet: false,
  hasAccount: false,
  account: null,
  transferDraft: {
    recipientName: '',
    maskedName: '',
    bankName: '',
    accountNumber: '',
    amount: 0,
  },
  transactions: [],
  deviceId: 'device-web-wireframe-001',
};

function cloneDefaultState(): AppState {
  return JSON.parse(JSON.stringify(defaultState));
}

function getTodayLabel(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${month}.${day}`;
}

export function maskName(name: string): string {
  if (!name) return '';
  if (name.includes('*')) return name;
  if (name.length <= 1) return name;
  return `${name[0]}*${name.slice(-1)}`;
}

function loadState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...cloneDefaultState(), ...JSON.parse(saved) } : cloneDefaultState();
  } catch {
    return cloneDefaultState();
  }
}

export const useAppStore = defineStore('app', {
  state: (): AppState => loadState(),

  getters: {
    displayName: (state) => state.user.name || '김지원',
  },

  actions: {
    save() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.$state));
    },

    updateUser(patch: Partial<AppState['user']>) {
      this.user = { ...this.user, ...patch };
      this.save();
    },

    updateSignupDraft(patch: Partial<AppState['signupDraft']>) {
      this.signupDraft = { ...this.signupDraft, ...patch };
      this.save();
    },

    updateTransferDraft(patch: Partial<AppState['transferDraft']>) {
      const recipientName = patch.recipientName ?? this.transferDraft.recipientName;
      this.transferDraft = {
        ...this.transferDraft,
        ...patch,
        maskedName: patch.maskedName || maskName(recipientName),
      };
      this.save();
    },

    resetTransferDraft() {
      this.transferDraft = { ...cloneDefaultState().transferDraft };
      this.save();
    },

    completeSignup() {
      this.user = {
        name: this.signupDraft.name,
        phoneNumber: this.signupDraft.phoneNumber,
      };
      this.isSignedUp = true;
      this.save();
    },

    markLoggedIn() {
      this.isAuthenticated = true;
      this.save();
    },

    markLoggedOut() {
      this.isAuthenticated = false;
      this.save();
    },

    completeSimplePasswordSetup() {
      this.isSimplePasswordSet = true;
      this.isAuthenticated = true;
      this.save();
    },

    completeAccountOpening() {
      this.hasAccount = true;
      this.account = {
        name: 'PointBank 입출금 계좌',
        number: '123-456-789012',
        balance: 100000,
      };
      this.save();
    },

    completeTransfer(): TransactionState {
      const amount = Number(this.transferDraft.amount) || 0;
      const isHeld = amount >= 300000;
      const transaction: TransactionState = {
        id: Date.now(),
        type: 'WITHDRAWAL',
        counterpartyName: this.transferDraft.maskedName,
        bankName: this.transferDraft.bankName,
        accountNumber: this.transferDraft.accountNumber,
        amount,
        status: isHeld ? 'HELD' : 'COMPLETED',
        description: isHeld ? '이상거래 보류' : '송금 완료',
        date: getTodayLabel(),
      };

      this.transactions = [transaction, ...this.transactions];

      if (!isHeld && this.account) {
        this.account = {
          ...this.account,
          balance: Math.max(0, this.account.balance - amount),
        };
      }

      this.save();
      return transaction;
    },

    resetAll() {
      this.$patch(cloneDefaultState());
      this.save();
    },
  },
});
