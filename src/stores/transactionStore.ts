import { defineStore } from 'pinia';
import { getTransactionHistories } from '@/api/bankingApi';
import type { ApiErrorResponse } from '@/api/types';
import type {
  TransactionHistoryItem,
  TransactionHistoryQuery,
  TransactionQueryType,
  TransactionRangeType,
} from '@/types/banking';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function subtractMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const originalDay = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() - months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(originalDay, lastDay));
  return result;
}

function rangeForMonths(months: number) {
  const today = new Date();
  return { from: formatDate(subtractMonths(today, months)), to: formatDate(today) };
}

function apiErrorMessage(error: unknown): string {
  const apiError = error && typeof error === 'object' ? error as Partial<ApiErrorResponse> : {};
  const messages: Record<string, string> = {
    ACCOUNT_NOT_FOUND: '계좌를 찾을 수 없습니다.',
    BAD_REQUEST: '조회 조건을 다시 확인해주세요.',
    INTERNAL_SERVER_ERROR: '거래내역을 불러오는 중 오류가 발생했습니다.',
  };
  return apiError.code && messages[apiError.code]
    ? messages[apiError.code]
    : apiError.message || '거래내역을 불러오는 중 오류가 발생했습니다.';
}

const initialRange = rangeForMonths(1);

export const useTransactionStore = defineStore('transaction', {
  state: () => ({
    items: [] as TransactionHistoryItem[],
    loading: false,
    loadingMore: false,
    errorMessage: null as string | null,
    type: 'ALL' as TransactionQueryType,
    rangeType: '1M' as TransactionRangeType,
    from: initialRange.from,
    to: initialRange.to,
    hasNext: false,
    nextCursorCreatedAt: null as string | null,
    nextCursorId: null as number | null,
    size: 20,
  }),

  actions: {
    query(cursor?: { createdAt: string; id: number }): TransactionHistoryQuery {
      return {
        type: this.type,
        from: this.from,
        to: this.to,
        size: this.size,
        cursorCreatedAt: cursor?.createdAt,
        cursorId: cursor?.id,
      };
    },

    applySlice(data: {
      hasNext: boolean;
      nextCursorCreatedAt: string | null;
      nextCursorId: number | null;
    }) {
      this.hasNext = data.hasNext;
      this.nextCursorCreatedAt = data.nextCursorCreatedAt;
      this.nextCursorId = data.nextCursorId;
    },

    async fetchFirstPage() {
      if (this.loading) return;
      this.loading = true;
      this.errorMessage = null;
      this.items = [];
      this.hasNext = false;
      this.nextCursorCreatedAt = null;
      this.nextCursorId = null;
      try {
        const response = await getTransactionHistories(this.query());
        const data = response.data.data;
        this.items = data.items;
        this.applySlice(data);
      } catch (error) {
        this.errorMessage = apiErrorMessage(error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async fetchNextPage() {
      if (this.loading || this.loadingMore || !this.hasNext
        || !this.nextCursorCreatedAt || this.nextCursorId === null) return;
      this.loadingMore = true;
      this.errorMessage = null;
      try {
        const response = await getTransactionHistories(this.query({
          createdAt: this.nextCursorCreatedAt,
          id: this.nextCursorId,
        }));
        const data = response.data.data;
        const existingIds = new Set(this.items.map((item) => item.transactionId));
        this.items.push(...data.items.filter((item) => !existingIds.has(item.transactionId)));
        this.applySlice(data);
      } catch (error) {
        this.errorMessage = apiErrorMessage(error);
        throw error;
      } finally {
        this.loadingMore = false;
      }
    },

    async setType(type: TransactionQueryType) {
      if (this.type === type) return;
      this.type = type;
      await this.fetchFirstPage();
    },

    async setRangeType(rangeType: Exclude<TransactionRangeType, 'CUSTOM'>) {
      const months = rangeType === '1M' ? 1 : rangeType === '3M' ? 3 : 6;
      const range = rangeForMonths(months);
      this.rangeType = rangeType;
      this.from = range.from;
      this.to = range.to;
      await this.fetchFirstPage();
    },

    async setCustomRange(from: string, to: string): Promise<boolean> {
      if (!from || !to) {
        this.errorMessage = '조회 시작일과 종료일을 모두 선택해주세요.';
        return false;
      }
      if (from > to) {
        this.errorMessage = '조회 시작일은 종료일보다 늦을 수 없습니다.';
        return false;
      }
      this.rangeType = 'CUSTOM';
      this.from = from;
      this.to = to;
      await this.fetchFirstPage();
      return true;
    },

    clearError() {
      this.errorMessage = null;
    },

    reset() {
      const range = rangeForMonths(1);
      this.items = [];
      this.loading = false;
      this.loadingMore = false;
      this.errorMessage = null;
      this.type = 'ALL';
      this.rangeType = '1M';
      this.from = range.from;
      this.to = range.to;
      this.hasNext = false;
      this.nextCursorCreatedAt = null;
      this.nextCursorId = null;
      this.size = 20;
    },
  },
});
