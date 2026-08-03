<template>
  <section class="screen">
    <TopBar title="투자 현황" back-to="/home" />
    <div class="screen-body">
      <h1 class="page-title">내 투자</h1>
      <div v-if="securitiesStore.portfolioLoading" class="info-card">투자 정보를 불러오고 있습니다.</div>
      <div v-if="securitiesStore.portfolioErrorMessage" class="toast">{{ securitiesStore.portfolioErrorMessage }}</div>

      <template v-if="securitiesStore.holdings">
        <h2 class="section-title">보유자산</h2>
        <div class="account-info-card">
          <div class="account-point">{{ money(securitiesStore.holdings.totalEvaluationAmount) }}</div>
          <p :class="profitClass(securitiesStore.holdings.totalUnrealizedProfit)">
            평가손익 {{ signedMoney(securitiesStore.holdings.totalUnrealizedProfit) }}
            ({{ rate(securitiesStore.holdings.totalUnrealizedReturnRate) }})
          </p>
        </div>
        <div v-if="securitiesStore.holdings.holdings.length" class="status-list">
          <div v-for="holding in securitiesStore.holdings.holdings" :key="holding.stockCode" class="status-item">
            <span><strong>{{ holding.stockName }}</strong><br />{{ holding.quantity }}주 · 매도 가능 {{ holding.availableQuantity }}주</span>
            <span class="product-quote"><strong>{{ money(holding.evaluationAmount) }}</strong><small :class="profitClass(holding.unrealizedProfit)">{{ signedMoney(holding.unrealizedProfit) }}</small></span>
          </div>
        </div>
        <p v-else class="page-subtitle">아직 보유 중인 종목이 없습니다.</p>
      </template>

      <template v-if="securitiesStore.realizedProfit">
        <h2 class="section-title">실현손익</h2>
        <div class="status-list">
          <div class="status-item"><span>조회 기간</span><strong>{{ securitiesStore.realizedProfit.from }} ~ {{ securitiesStore.realizedProfit.to }}</strong></div>
          <div class="status-item"><span>실현손익</span><strong :class="profitClass(securitiesStore.realizedProfit.realizedProfit)">{{ signedMoney(securitiesStore.realizedProfit.realizedProfit) }}</strong></div>
          <div class="status-item"><span>수익률</span><strong>{{ rate(securitiesStore.realizedProfit.realizedReturnRate) }}</strong></div>
          <div class="status-item"><span>매도 체결</span><strong>{{ securitiesStore.realizedProfit.sellCount }}건</strong></div>
        </div>
      </template>

      <h2 class="section-title">주문내역</h2>
      <div class="status-list">
        <button v-for="order in securitiesStore.orders" :key="order.orderNo" class="status-item product-row" type="button" @click="router.push(`/securities/orders/${order.orderNo}`)">
          <span><strong>{{ order.stockName }}</strong><br />{{ order.orderSide }} {{ order.quantity }}주</span>
          <span class="product-quote"><strong>{{ order.status }}</strong><small>{{ dateTime(order.createdAt) }}</small></span>
        </button>
      </div>
      <button v-if="securitiesStore.ordersHasNext" class="secondary-button" type="button" :disabled="securitiesStore.ordersLoading" @click="loadMoreOrders">주문 더보기</button>

      <h2 class="section-title">체결내역</h2>
      <div class="status-list">
        <div v-for="execution in securitiesStore.executions" :key="`${execution.orderNo}-${execution.executedAt}`" class="status-item">
          <span><strong>{{ execution.stockName }}</strong><br />{{ execution.executionSide }} {{ execution.quantity }}주</span>
          <span class="product-quote"><strong>{{ money(execution.executionAmount) }}</strong><small>{{ dateTime(execution.executedAt) }}</small></span>
        </div>
      </div>
      <button v-if="securitiesStore.executionsHasNext" class="secondary-button" type="button" :disabled="securitiesStore.executionsLoading" @click="loadMoreExecutions">체결 더보기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useSecuritiesStore } from '@/stores/securitiesStore';

const router = useRouter();
const securitiesStore = useSecuritiesStore();
onMounted(async () => { try { await securitiesStore.fetchPortfolio(); } catch { /* Store exposes the error. */ } });

function money(value: number | null) { return value == null ? '시세 없음' : `${value.toLocaleString()}원`; }
function signedMoney(value: number | null) { return value == null ? '-' : `${value > 0 ? '+' : ''}${value.toLocaleString()}원`; }
function rate(value: number | null) { return value == null ? '-' : `${value > 0 ? '+' : ''}${value.toFixed(2)}%`; }
function profitClass(value: number | null) { return value == null ? '' : value > 0 ? 'price-up' : value < 0 ? 'price-down' : ''; }
function dateTime(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ko-KR'); }
async function loadMoreOrders() { try { await securitiesStore.fetchOrders(true); } catch { /* Store exposes the error. */ } }
async function loadMoreExecutions() { try { await securitiesStore.fetchExecutions(true); } catch { /* Store exposes the error. */ } }
</script>
