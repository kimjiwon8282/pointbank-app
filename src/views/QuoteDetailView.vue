<template>
  <section class="screen">
    <TopBar title="현재가" back-to="/securities/products" />
    <div class="screen-body">
      <div v-if="quoteStore.loading" class="info-card">최신 시세를 불러오고 있습니다.</div>
      <div v-else-if="quoteStore.errorMessage" class="toast">{{ quoteStore.errorMessage }}</div>

      <template v-else-if="quoteStore.selectedQuote">
        <span class="badge">{{ quoteStore.selectedQuote.stockCode }}</span>
        <h1 class="page-title">{{ quoteStore.selectedQuote.stockName }}</h1>
        <div class="account-info-card">
          <div class="account-point">{{ formatWon(quoteStore.selectedQuote.currentPrice) }}</div>
          <p :class="changeClass">
            {{ signedPrice(quoteStore.selectedQuote.changePrice) }}
            ({{ signedRate(quoteStore.selectedQuote.changeRate) }})
          </p>
        </div>
        <div class="status-list">
          <div class="status-item"><span>현재가</span><strong>{{ formatWon(quoteStore.selectedQuote.currentPrice) }}</strong></div>
          <div class="status-item"><span>전일 대비</span><strong :class="changeClass">{{ signedPrice(quoteStore.selectedQuote.changePrice) }}</strong></div>
          <div class="status-item"><span>등락률</span><strong :class="changeClass">{{ signedRate(quoteStore.selectedQuote.changeRate) }}</strong></div>
          <div class="status-item"><span>관측 시각</span><strong>{{ formatObservedAt(quoteStore.selectedQuote.observedAt) }}</strong></div>
          <div class="status-item"><span>경과 시간</span><strong>{{ quoteStore.selectedQuote.ageSeconds }}초</strong></div>
          <div class="status-item"><span>시세 상태</span><strong>{{ quoteStore.selectedQuote.stale ? '지연' : '정상' }}</strong></div>
        </div>
      </template>

      <div v-if="securitiesStore.lastOrder" class="success-toast">
        주문번호 {{ securitiesStore.lastOrder.orderNo }} · {{ securitiesStore.lastOrder.status }}
      </div>
    </div>

    <div class="screen-footer">
      <div v-if="quoteStore.selectedQuote && securitiesStore.securitiesAccount?.status === 'ACTIVE'" class="account-button-grid">
        <button class="primary-button" type="button" @click="openTrade('BUY')">매수</button>
        <button class="secondary-button" type="button" @click="openTrade('SELL')">매도</button>
      </div>
      <button class="secondary-button" type="button" :disabled="quoteStore.loading" @click="load">새로고침</button>
    </div>

    <SecuritiesTradeModal v-if="quoteStore.selectedQuote" :is-open="tradeModalOpen" :side="tradeSide"
      :stock-code="quoteStore.selectedQuote.stockCode" :stock-name="quoteStore.selectedQuote.stockName"
      :current-price="quoteStore.selectedQuote.currentPrice" @close="tradeModalOpen = false" @ordered="ordered" />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useQuoteStore } from '@/stores/quoteStore';
import { useSecuritiesStore } from '@/stores/securitiesStore';
import SecuritiesTradeModal from '@/components/SecuritiesTradeModal.vue';

const route = useRoute();
const quoteStore = useQuoteStore();
const securitiesStore = useSecuritiesStore();
const tradeModalOpen = ref(false);
const tradeSide = ref<'BUY' | 'SELL'>('BUY');
const stockCode = computed(() => String(route.params.stockCode || ''));
const changeClass = computed(() => {
  const change = quoteStore.selectedQuote?.changePrice || 0;
  return change > 0 ? 'price-up' : change < 0 ? 'price-down' : '';
});

onMounted(() => load());

function openTrade(side: 'BUY' | 'SELL') {
  tradeSide.value = side;
  tradeModalOpen.value = true;
}

function ordered() {
  tradeModalOpen.value = false;
}

async function load() {
  if (!/^\d{6}$/.test(stockCode.value)) return;
  try { await quoteStore.fetchQuote(stockCode.value); } catch { /* Store exposes the error. */ }
}

function formatWon(value: number) {
  return `${value.toLocaleString()}원`;
}

function signedPrice(value: number) {
  return `${value > 0 ? '+' : ''}${value.toLocaleString()}원`;
}

function signedRate(value: number) {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}

function formatObservedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ko-KR');
}
</script>
