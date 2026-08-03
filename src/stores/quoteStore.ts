import { defineStore } from 'pinia';
import { getLatestQuote, getLatestQuotes } from '@/api/quoteApi';
import type { ApiErrorResponse } from '@/api/types';
import type { Quote } from '@/types/quote';

function asApiError(error: unknown): Partial<ApiErrorResponse> {
  return error && typeof error === 'object' ? error as Partial<ApiErrorResponse> : {};
}

const errorMessages: Record<string, string> = {
  INVALID_STOCK_CODE: '올바르지 않은 종목 코드입니다.',
  QUOTE_NOT_FOUND: '아직 제공되는 시세가 없습니다.',
  QUOTE_STALE: '현재 시세가 오래되어 새 시세를 기다리고 있습니다.',
};

export const useQuoteStore = defineStore('quote', {
  state: () => ({
    quotes: {} as Record<string, Quote>,
    selectedQuote: null as Quote | null,
    missingStockCodes: [] as string[],
    staleStockCodes: [] as string[],
    loading: false,
    errorMessage: null as string | null,
  }),

  actions: {
    getErrorMessage(error: unknown): string {
      const apiError = asApiError(error);
      if (apiError.code && errorMessages[apiError.code]) return errorMessages[apiError.code];
      return apiError.message || '시세를 불러오지 못했습니다.';
    },

    async fetchQuotes(stockCodes: string[]): Promise<void> {
      const uniqueStockCodes = [...new Set(stockCodes.filter(Boolean))].slice(0, 100);
      if (uniqueStockCodes.length === 0) {
        this.quotes = {};
        this.missingStockCodes = [];
        this.staleStockCodes = [];
        return;
      }

      this.loading = true;
      this.errorMessage = null;
      try {
        const response = await getLatestQuotes({ stockCodes: uniqueStockCodes });
        const result = response.data.data;
        this.quotes = result.quotes;
        this.missingStockCodes = result.missingStockCodes;
        this.staleStockCodes = result.staleStockCodes;
      } catch (error) {
        this.errorMessage = this.getErrorMessage(error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async fetchQuote(stockCode: string): Promise<Quote> {
      this.loading = true;
      this.errorMessage = null;
      this.selectedQuote = null;
      try {
        const response = await getLatestQuote(stockCode);
        this.selectedQuote = response.data.data;
        this.quotes[stockCode] = this.selectedQuote;
        return this.selectedQuote;
      } catch (error) {
        this.errorMessage = this.getErrorMessage(error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    clearQuotes() {
      this.quotes = {};
      this.selectedQuote = null;
      this.missingStockCodes = [];
      this.staleStockCodes = [];
      this.loading = false;
      this.errorMessage = null;
    },
  },
});
