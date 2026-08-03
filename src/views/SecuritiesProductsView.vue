<template>
  <section class="screen">
    <TopBar title="증권상품" back-to="/home" />
    <div class="screen-body">
      <h1 class="page-title">주식 종목 찾기</h1>
      <p class="page-subtitle">종목명이나 종목 코드, 시장으로 검색할 수 있습니다.</p>

      <div class="input-group mt-32">
        <label class="input-box">
          <input v-model="keyword" type="search" placeholder="종목명 또는 종목 코드" @keyup.enter="search" />
        </label>
        <label class="input-box">
          <select v-model="market" aria-label="시장 선택">
            <option value="">전체 시장</option>
            <option value="KOSPI">KOSPI</option>
            <option value="KOSDAQ">KOSDAQ</option>
          </select>
        </label>
        <button class="primary-button" type="button" :disabled="securitiesStore.productsLoading" @click="search">
          {{ securitiesStore.productsLoading ? '검색 중...' : '검색' }}
        </button>
      </div>

      <div v-if="securitiesStore.productsErrorMessage" class="toast">{{ securitiesStore.productsErrorMessage }}</div>
      <div v-else-if="securitiesStore.productsLoading && !securitiesStore.productsLoaded" class="info-card">상품을 불러오고 있습니다.</div>
      <div v-else-if="securitiesStore.productsLoaded && securitiesStore.products.length === 0" class="info-card">
        검색 조건에 맞는 상품이 없습니다.
      </div>

      <div v-else class="status-list">
        <button v-for="product in securitiesStore.products" :key="product.stockCode" class="status-item product-row" type="button"
          @click="router.push(`/securities/products/${product.stockCode}`)">
          <span>
            <strong>{{ product.stockName }}</strong><br />
            {{ product.stockCode }} · {{ product.sector || '업종 미분류' }}
          </span>
          <span class="product-quote">
            <strong v-if="quoteStore.quotes[product.stockCode]">{{ formatWon(quoteStore.quotes[product.stockCode].currentPrice) }}</strong>
            <small v-if="quoteStore.quotes[product.stockCode]" :class="changeClass(quoteStore.quotes[product.stockCode].changePrice)">
              {{ signedRate(quoteStore.quotes[product.stockCode].changeRate) }}
            </small>
            <small v-else>{{ quoteStatus(product.stockCode) }}</small>
          </span>
        </button>
      </div>

      <div v-if="securitiesStore.productTotalPages > 1" class="account-button-grid">
        <button class="secondary-button" type="button" :disabled="securitiesStore.productsLoading || securitiesStore.productPage === 0" @click="movePage(-1)">이전</button>
        <span>{{ securitiesStore.productPage + 1 }} / {{ securitiesStore.productTotalPages }}</span>
        <button class="secondary-button" type="button" :disabled="securitiesStore.productsLoading || securitiesStore.productPage + 1 >= securitiesStore.productTotalPages" @click="movePage(1)">다음</button>
      </div>
      <p v-if="securitiesStore.productsLoaded" class="page-subtitle">총 {{ securitiesStore.productTotalElements.toLocaleString() }}개 종목</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useSecuritiesStore } from '@/stores/securitiesStore';
import { useQuoteStore } from '@/stores/quoteStore';

const router = useRouter();
const securitiesStore = useSecuritiesStore();
const quoteStore = useQuoteStore();
const keyword = ref('');
const market = ref('');

onMounted(() => search());

async function load(page: number) {
  try {
    await securitiesStore.fetchProducts({ keyword: keyword.value, market: market.value, page, size: 20 });
    await quoteStore.fetchQuotes(securitiesStore.products.map((product) => product.stockCode)).catch(() => undefined);
  } catch {
    // The store exposes the error message.
  }
}

async function search() {
  await load(0);
}

async function movePage(offset: number) {
  await load(securitiesStore.productPage + offset);
}

function formatWon(value: number) {
  return `${value.toLocaleString()}원`;
}

function signedRate(value: number) {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}

function changeClass(value: number) {
  return value > 0 ? 'price-up' : value < 0 ? 'price-down' : '';
}

function quoteStatus(stockCode: string) {
  if (quoteStore.staleStockCodes.includes(stockCode)) return '지연 시세';
  if (quoteStore.missingStockCodes.includes(stockCode)) return '시세 없음';
  return quoteStore.loading ? '조회 중' : '시세 없음';
}
</script>
