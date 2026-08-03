import http from './http';
import type { ApiResponse } from './types';
import type {
  BuyOrderRequest,
  BuyOrderResponse,
  CursorPage,
  ExecutionHistory,
  ExecutionHistoryQuery,
  HoldingsEvaluation,
  OrderDetail,
  OrderHistory,
  OrderHistoryQuery,
  RealizedProfit,
  SellOrderRequest,
  SellOrderResponse,
  SecuritiesAccount,
  SecuritiesAccountCreateRequest,
  SecuritiesCashAccount,
  SecuritiesDepositRequest,
  SecuritiesDepositResponse,
  SecuritiesProductList,
  SecuritiesProductQuery,
} from '@/types/securities';

export const buySecurities = (request: BuyOrderRequest, idempotencyKey: string) =>
  http.post<ApiResponse<BuyOrderResponse>>('/securities/orders/buy', request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

export const sellSecurities = (request: SellOrderRequest, idempotencyKey: string) =>
  http.post<ApiResponse<SellOrderResponse>>('/securities/orders/sell', request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

export const createSecuritiesAccount = (request: SecuritiesAccountCreateRequest) =>
  http.post<ApiResponse<SecuritiesAccount>>('/securities/accounts', request);

export const getMySecuritiesAccount = () =>
  http.get<ApiResponse<SecuritiesAccount>>('/securities/accounts/me');

export const getSecuritiesProducts = (query: SecuritiesProductQuery) =>
  http.get<ApiResponse<SecuritiesProductList>>('/securities/products', { params: query });

export const getSecuritiesOrders = (query: OrderHistoryQuery = {}) =>
  http.get<ApiResponse<CursorPage<OrderHistory>>>('/securities/orders', { params: query });

export const getSecuritiesOrder = (orderNo: string) =>
  http.get<ApiResponse<OrderDetail>>(`/securities/orders/${encodeURIComponent(orderNo)}`);

export const getSecuritiesExecutions = (query: ExecutionHistoryQuery = {}) =>
  http.get<ApiResponse<CursorPage<ExecutionHistory>>>('/securities/executions', { params: query });

export const getSecuritiesHoldings = () =>
  http.get<ApiResponse<HoldingsEvaluation>>('/securities/holdings');

export const getSecuritiesRealizedProfit = (from?: string, to?: string) =>
  http.get<ApiResponse<RealizedProfit>>('/securities/profits/realized', { params: { from, to } });

export const getMySecuritiesCash = () =>
  http.get<ApiResponse<SecuritiesCashAccount>>('/banking/funds/securities/me');

export const depositSecuritiesCash = (request: SecuritiesDepositRequest, idempotencyKey: string) =>
  http.post<ApiResponse<SecuritiesDepositResponse>>('/banking/funds/securities/deposit', request, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
