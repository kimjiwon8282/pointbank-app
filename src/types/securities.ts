import type { components } from '@/api/generated/securities';

type SecuritiesSchemas = components['schemas'];
type RequiredSchema<Name extends keyof SecuritiesSchemas> = Required<SecuritiesSchemas[Name]>;

export type SecuritiesAccountStatus = NonNullable<SecuritiesSchemas['SecuritiesAccountResponse']['status']>;
export type SecuritiesCashStatus = 'ACTIVE' | 'SUSPENDED' | string;
export type SecuritiesDepositStatus = 'COMPLETED' | string;

export type SecuritiesAccountCreateRequest = SecuritiesSchemas['SecuritiesAccountCreateRequest'];
export type SecuritiesAccount = RequiredSchema<'SecuritiesAccountResponse'>;
export type SecuritiesProduct = RequiredSchema<'SecuritiesProductResponse'>;
export type SecuritiesProductList = Omit<RequiredSchema<'SecuritiesProductListResponse'>, 'products'> & {
  products: SecuritiesProduct[];
};

export interface SecuritiesProductQuery {
  keyword?: string;
  market?: string;
  page?: number;
  size?: number;
}

export type BuyOrderRequest = SecuritiesSchemas['BuyOrderRequest'];
export type SellOrderRequest = SecuritiesSchemas['SellOrderRequest'];
export type BuyOrderResponse = RequiredSchema<'BuyOrderResponse'>;
export type SellOrderResponse = RequiredSchema<'SellOrderResponse'>;
export type OrderResult = BuyOrderResponse | SellOrderResponse;
export type OrderHistory = RequiredSchema<'OrderHistoryResponse'>;
export type OrderDetail = RequiredSchema<'OrderDetailResponse'>;
export type ExecutionHistory = RequiredSchema<'ExecutionHistoryResponse'>;
export type HoldingEvaluation = RequiredSchema<'HoldingEvaluationResponse'>;
export type HoldingsEvaluation = Omit<RequiredSchema<'HoldingsEvaluationResponse'>, 'holdings'> & {
  holdings: HoldingEvaluation[];
};
export type RealizedProfit = RequiredSchema<'RealizedProfitResponse'>;

export interface OrderHistoryQuery {
  from?: string;
  to?: string;
  side?: 'BUY' | 'SELL';
  status?: 'REQUESTED' | 'FUNDS_COMPLETED' | 'COMPLETED' | 'FAILED' | 'MANUAL_REVIEW' | 'CANCELED' | 'REVERSED';
  size?: number;
  cursor?: string;
}

export interface ExecutionHistoryQuery {
  from?: string;
  to?: string;
  side?: 'BUY' | 'SELL';
  size?: number;
  cursor?: string;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasNext: boolean;
  size: number;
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
