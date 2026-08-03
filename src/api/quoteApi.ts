import http from './http';
import type { ApiResponse } from './types';
import type { Quote, QuoteBulkRequest, QuoteBulkResponse } from '@/types/quote';

export const getLatestQuote = (stockCode: string) =>
  http.get<ApiResponse<Quote>>(`/quotes/stocks/${encodeURIComponent(stockCode)}/latest`);

export const getLatestQuotes = (request: QuoteBulkRequest) =>
  http.post<ApiResponse<QuoteBulkResponse>>('/quotes/stocks/latest/bulk', request);
