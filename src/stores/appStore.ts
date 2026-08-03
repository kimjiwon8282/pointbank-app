import { defineStore } from 'pinia';
import type { AppState } from '@/types/app';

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
  transferDraft: {
    recipientName: '',
    maskedName: '',
    bankName: '',
    accountNumber: '',
    amount: 0,
  },
};

function cloneDefaultState(): AppState {
  return JSON.parse(JSON.stringify(defaultState));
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
      this.save();
    },

    resetAll() {
      this.$patch(cloneDefaultState());
      this.save();
    },
  },
});
