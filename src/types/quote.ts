import type { components } from '@/api/generated/quote';

type QuoteSchemas = components['schemas'];

export type Quote = Required<QuoteSchemas['QuoteResponse']>;
export type QuoteBulkRequest = QuoteSchemas['QuoteBulkRequest'];
export type QuoteBulkResponse = {
  quotes: Record<string, Quote>;
  missingStockCodes: string[];
  staleStockCodes: string[];
};
