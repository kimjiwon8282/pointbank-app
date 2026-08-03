import { defineStore } from 'pinia';
import {
  buySecurities,
  createSecuritiesAccount as createSecuritiesAccountApi,
  depositSecuritiesCash,
  getMySecuritiesAccount,
  getMySecuritiesCash,
  getSecuritiesProducts,
  getSecuritiesExecutions,
  getSecuritiesHoldings,
  getSecuritiesOrder,
  getSecuritiesOrders,
  getSecuritiesRealizedProfit,
  sellSecurities,
} from '@/api/securitiesApi';
import type { ApiErrorResponse } from '@/api/types';
import type {
  ExecutionHistory,
  HoldingsEvaluation,
  OrderDetail,
  OrderHistory,
  OrderResult,
  RealizedProfit,
  SecuritiesAccount,
  SecuritiesCashAccount,
  SecuritiesDepositResponse,
  SecuritiesProduct,
  SecuritiesProductQuery,
} from '@/types/securities';

function asApiError(error: unknown): Partial<ApiErrorResponse> {
  return error && typeof error === 'object' ? error as Partial<ApiErrorResponse> : {};
}

function createIdempotencyKey(): string {
  const uuid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `dep-${uuid}`.slice(0, 56);
}

function createOrderIdempotencyKey(side: 'BUY' | 'SELL'): string {
  const uuid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `${side.toLowerCase()}-${uuid}`.slice(0, 128);
}

const clearPendingDepositCodes = new Set([
  'BAD_REQUEST',
  'INVALID_ACCOUNT_PASSWORD',
  'INSUFFICIENT_BALANCE',
  'ACCOUNT_NOT_FOUND',
  'SECURITIES_CASH_ACCOUNT_NOT_FOUND',
  'IDEMPOTENCY_KEY_CONFLICT',
]);

const errorMessages: Record<string, string> = {
  UNAUTHORIZED: '로그인이 필요합니다.',
  BAD_REQUEST: '입력값을 확인해주세요.',
  ACCOUNT_NOT_FOUND: '대표계좌를 먼저 개설해주세요.',
  ACCOUNT_NOT_ACTIVE: '이용할 수 없는 대표계좌입니다.',
  INVALID_ACCOUNT_PASSWORD: '계좌 비밀번호가 일치하지 않습니다.',
  INSUFFICIENT_BALANCE: '대표계좌 잔액이 부족합니다.',
  SECURITIES_CASH_ACCOUNT_NOT_FOUND: '증권계좌 개설 후 예수금 충전을 이용할 수 있습니다.',
  SECURITIES_ACCOUNT_ALREADY_EXISTS: '이미 증권계좌가 존재합니다.',
  IDEMPOTENCY_KEY_CONFLICT: '이미 다른 요청으로 처리된 충전 요청입니다. 다시 시도해주세요.',
  FUND_TRANSFER_IN_PROGRESS: '동일한 충전 요청이 처리 중입니다. 잠시 후 다시 확인해주세요.',
  INVALID_SECURITIES_ACCOUNT_PASSWORD: '증권계좌 비밀번호가 일치하지 않습니다.',
  INSUFFICIENT_AVAILABLE_CASH: '주문 가능한 예수금이 부족합니다.',
  INSUFFICIENT_HOLDING_QUANTITY: '매도 가능한 수량이 부족합니다.',
  PRODUCT_NOT_FOUND: '거래할 종목을 찾을 수 없습니다.',
  PRODUCT_NOT_ACTIVE: '현재 거래할 수 없는 종목입니다.',
  QUOTE_NOT_FOUND: '주문에 사용할 최신 시세가 없습니다.',
  QUOTE_STALE: '시세가 오래되어 주문할 수 없습니다.',
};

export const useSecuritiesStore = defineStore('securities', {
  state: () => ({
    securitiesAccount: null as SecuritiesAccount | null,
    securitiesCash: null as SecuritiesCashAccount | null,
    loading: false,
    loaded: false,
    createLoading: false,
    depositLoading: false,
    errorMessage: null as string | null,
    depositErrorMessage: null as string | null,
    lastDeposit: null as SecuritiesDepositResponse | null,
    pendingDepositKey: null as string | null,
    pendingDepositRequest: null as { amount: number; accountPassword: string } | null,
    products: [] as SecuritiesProduct[],
    productsLoading: false,
    productsLoaded: false,
    productsErrorMessage: null as string | null,
    productPage: 0,
    productSize: 20,
    productTotalElements: 0,
    productTotalPages: 0,
    orderLoading: false,
    orderErrorMessage: null as string | null,
    lastOrder: null as OrderResult | null,
    pendingOrderKey: null as string | null,
    pendingOrderSignature: null as string | null,
    orders: [] as OrderHistory[],
    ordersLoading: false,
    ordersNextCursor: null as string | null,
    ordersHasNext: false,
    selectedOrder: null as OrderDetail | null,
    executions: [] as ExecutionHistory[],
    executionsLoading: false,
    executionsNextCursor: null as string | null,
    executionsHasNext: false,
    holdings: null as HoldingsEvaluation | null,
    realizedProfit: null as RealizedProfit | null,
    portfolioLoading: false,
    portfolioErrorMessage: null as string | null,
  }),

  actions: {
    getErrorMessage(error: unknown, fallback: string): string {
      const apiError = asApiError(error);
      if (apiError.code && errorMessages[apiError.code]) return errorMessages[apiError.code];
      return apiError.message || fallback;
    },

    getPendingDepositKey(amount: number, accountPassword: string): string {
      if (
        this.pendingDepositKey &&
        this.pendingDepositRequest?.amount === amount &&
        this.pendingDepositRequest.accountPassword === accountPassword
      ) {
        return this.pendingDepositKey;
      }

      this.pendingDepositKey = createIdempotencyKey();
      this.pendingDepositRequest = { amount, accountPassword };
      return this.pendingDepositKey;
    },

    clearPendingDepositKey(): void {
      this.pendingDepositKey = null;
      this.pendingDepositRequest = null;
    },

    async createSecuritiesAccount(accountPassword: string): Promise<SecuritiesAccount> {
      if (this.createLoading) throw new Error('증권계좌 개설 요청을 처리 중입니다.');
      this.createLoading = true;
      this.errorMessage = null;
      try {
        const response = await createSecuritiesAccountApi({ accountPassword });
        this.securitiesAccount = response.data.data;
        this.securitiesCash = null;
        this.loaded = true;
        return this.securitiesAccount;
      } catch (error) {
        this.errorMessage = this.getErrorMessage(error, '증권계좌 개설에 실패했습니다.');
        throw error;
      } finally {
        this.createLoading = false;
      }
    },

    async fetchProducts(query: SecuritiesProductQuery = {}): Promise<void> {
      this.productsLoading = true;
      this.productsErrorMessage = null;
      try {
        const response = await getSecuritiesProducts({
          keyword: query.keyword?.trim() || undefined,
          market: query.market || undefined,
          page: query.page ?? 0,
          size: query.size ?? this.productSize,
        });
        const result = response.data.data;
        this.products = result.products;
        this.productPage = result.page;
        this.productSize = result.size;
        this.productTotalElements = result.totalElements;
        this.productTotalPages = result.totalPages;
        this.productsLoaded = true;
      } catch (error) {
        this.productsErrorMessage = this.getErrorMessage(error, '증권상품을 불러오지 못했습니다.');
        throw error;
      } finally {
        this.productsLoading = false;
      }
    },

    async placeOrder(side: 'BUY' | 'SELL', stockCode: string, quantity: number, accountPassword: string): Promise<OrderResult> {
      if (this.orderLoading) throw new Error('주문 요청을 처리 중입니다.');
      const signature = `${side}:${stockCode}:${quantity}:${accountPassword}`;
      if (!this.pendingOrderKey || this.pendingOrderSignature !== signature) {
        this.pendingOrderKey = createOrderIdempotencyKey(side);
        this.pendingOrderSignature = signature;
      }

      this.orderLoading = true;
      this.orderErrorMessage = null;
      this.lastOrder = null;
      try {
        const request = { stockCode, quantity, accountPassword };
        const response = side === 'BUY'
          ? await buySecurities(request, this.pendingOrderKey)
          : await sellSecurities(request, this.pendingOrderKey);
        this.lastOrder = response.data.data;
        this.pendingOrderKey = null;
        this.pendingOrderSignature = null;
        await Promise.all([
          this.fetchSecuritiesCash().catch(() => null),
          this.fetchHoldings().catch(() => null),
        ]);
        return this.lastOrder;
      } catch (error) {
        const apiError = asApiError(error);
        const deterministicCodes = new Set([
          'BAD_REQUEST', 'INVALID_SECURITIES_ACCOUNT_PASSWORD', 'INSUFFICIENT_AVAILABLE_CASH',
          'INSUFFICIENT_HOLDING_QUANTITY', 'PRODUCT_NOT_FOUND', 'PRODUCT_NOT_ACTIVE',
          'QUOTE_NOT_FOUND', 'QUOTE_STALE', 'IDEMPOTENCY_KEY_CONFLICT',
        ]);
        if (apiError.code && deterministicCodes.has(apiError.code)) {
          this.pendingOrderKey = null;
          this.pendingOrderSignature = null;
        }
        this.orderErrorMessage = this.getErrorMessage(error, '주문 접수에 실패했습니다.');
        throw error;
      } finally {
        this.orderLoading = false;
      }
    },

    async fetchOrders(loadMore = false): Promise<void> {
      if (this.ordersLoading) return;
      this.ordersLoading = true;
      try {
        const response = await getSecuritiesOrders({ size: 20, cursor: loadMore ? this.ordersNextCursor || undefined : undefined });
        const result = response.data.data;
        this.orders = loadMore ? [...this.orders, ...result.items] : result.items;
        this.ordersNextCursor = result.nextCursor;
        this.ordersHasNext = result.hasNext;
      } finally {
        this.ordersLoading = false;
      }
    },

    async fetchOrder(orderNo: string): Promise<OrderDetail> {
      const response = await getSecuritiesOrder(orderNo);
      this.selectedOrder = response.data.data;
      return this.selectedOrder;
    },

    async fetchExecutions(loadMore = false): Promise<void> {
      if (this.executionsLoading) return;
      this.executionsLoading = true;
      try {
        const response = await getSecuritiesExecutions({ size: 20, cursor: loadMore ? this.executionsNextCursor || undefined : undefined });
        const result = response.data.data;
        this.executions = loadMore ? [...this.executions, ...result.items] : result.items;
        this.executionsNextCursor = result.nextCursor;
        this.executionsHasNext = result.hasNext;
      } finally {
        this.executionsLoading = false;
      }
    },

    async fetchHoldings(): Promise<HoldingsEvaluation> {
      const response = await getSecuritiesHoldings();
      this.holdings = response.data.data;
      return this.holdings;
    },

    async fetchRealizedProfit(): Promise<RealizedProfit> {
      const response = await getSecuritiesRealizedProfit();
      this.realizedProfit = response.data.data;
      return this.realizedProfit;
    },

    async fetchPortfolio(): Promise<void> {
      this.portfolioLoading = true;
      this.portfolioErrorMessage = null;
      try {
        await Promise.all([this.fetchHoldings(), this.fetchRealizedProfit(), this.fetchOrders(), this.fetchExecutions()]);
      } catch (error) {
        this.portfolioErrorMessage = this.getErrorMessage(error, '투자 현황을 불러오지 못했습니다.');
        throw error;
      } finally {
        this.portfolioLoading = false;
      }
    },

    async fetchSecuritiesAccount(): Promise<SecuritiesAccount | null> {
      try {
        const response = await getMySecuritiesAccount();
        this.securitiesAccount = response.data.data;
        return this.securitiesAccount;
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.httpStatus === 404 || apiError.code === 'SECURITIES_ACCOUNT_NOT_FOUND') {
          this.securitiesAccount = null;
          return null;
        }
        throw error;
      }
    },

    async fetchSecuritiesCash(): Promise<SecuritiesCashAccount | null> {
      try {
        const response = await getMySecuritiesCash();
        this.securitiesCash = response.data.data;
        return this.securitiesCash;
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.code === 'SECURITIES_CASH_ACCOUNT_NOT_FOUND' || apiError.httpStatus === 404) {
          this.securitiesCash = null;
          this.errorMessage = errorMessages.SECURITIES_CASH_ACCOUNT_NOT_FOUND;
          return null;
        }
        throw error;
      }
    },

    async fetchOverview(): Promise<void> {
      this.loading = true;
      this.errorMessage = null;
      try {
        const account = await this.fetchSecuritiesAccount();
        if (account) {
          await this.fetchSecuritiesCash();
        } else {
          this.securitiesCash = null;
        }
        this.loaded = true;
      } catch (error) {
        this.errorMessage = this.getErrorMessage(error, '증권 정보를 불러오지 못했습니다.');
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async depositCash(amount: number, accountPassword: string): Promise<SecuritiesDepositResponse> {
      if (this.depositLoading) {
        throw new Error('충전 요청을 처리 중입니다.');
      }

      this.depositLoading = true;
      this.depositErrorMessage = null;
      this.lastDeposit = null;
      const depositKey = this.getPendingDepositKey(amount, accountPassword);
      try {
        const response = await depositSecuritiesCash({ amount, accountPassword }, depositKey);
        const result = response.data.data;
        this.clearPendingDepositKey();
        this.lastDeposit = result;
        this.securitiesCash = {
          securitiesCashAccountId: result.securitiesCashAccountId,
          memberId: result.memberId,
          cashBalance: result.cashBalance,
          reservedCash: result.reservedCash,
          availableCash: result.availableCash,
          status: 'ACTIVE',
        };
        await this.fetchSecuritiesCash();
        return result;
      } catch (error) {
        const apiError = asApiError(error);
        if (apiError.code && clearPendingDepositCodes.has(apiError.code)) {
          this.clearPendingDepositKey();
        }
        this.depositErrorMessage = this.getErrorMessage(error, '예수금 충전에 실패했습니다.');
        throw error;
      } finally {
        this.depositLoading = false;
      }
    },

    clearSecurities() {
      this.securitiesAccount = null;
      this.securitiesCash = null;
      this.loading = false;
      this.loaded = false;
      this.createLoading = false;
      this.depositLoading = false;
      this.errorMessage = null;
      this.depositErrorMessage = null;
      this.lastDeposit = null;
      this.products = [];
      this.productsLoading = false;
      this.productsLoaded = false;
      this.productsErrorMessage = null;
      this.productPage = 0;
      this.productTotalElements = 0;
      this.productTotalPages = 0;
      this.orderLoading = false;
      this.orderErrorMessage = null;
      this.lastOrder = null;
      this.pendingOrderKey = null;
      this.pendingOrderSignature = null;
      this.orders = [];
      this.ordersLoading = false;
      this.ordersNextCursor = null;
      this.ordersHasNext = false;
      this.selectedOrder = null;
      this.executions = [];
      this.executionsLoading = false;
      this.executionsNextCursor = null;
      this.executionsHasNext = false;
      this.holdings = null;
      this.realizedProfit = null;
      this.portfolioLoading = false;
      this.portfolioErrorMessage = null;
      this.clearPendingDepositKey();
    },
  },
});
