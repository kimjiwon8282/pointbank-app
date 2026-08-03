<template>
  <section class="screen">
    <TopBar title="주문 상세" back-to="/securities/portfolio" />
    <div class="screen-body">
      <div v-if="loading" class="info-card">주문 정보를 불러오고 있습니다.</div>
      <div v-else-if="errorMessage" class="toast">{{ errorMessage }}</div>
      <template v-else-if="securitiesStore.selectedOrder">
        <span class="badge">{{ securitiesStore.selectedOrder.status }}</span>
        <h1 class="page-title">{{ securitiesStore.selectedOrder.stockName }}</h1>
        <p class="page-subtitle">{{ securitiesStore.selectedOrder.stockCode }} · {{ securitiesStore.selectedOrder.orderNo }}</p>
        <div class="status-list">
          <div class="status-item"><span>주문 수량</span><strong>{{ securitiesStore.selectedOrder.quantity }}주</strong></div>
          <div class="status-item"><span>주문 단가</span><strong>{{ money(securitiesStore.selectedOrder.orderPrice) }}</strong></div>
          <div class="status-item"><span>주문 금액</span><strong>{{ money(securitiesStore.selectedOrder.orderAmount) }}</strong></div>
          <div class="status-item"><span>수수료</span><strong>{{ money(securitiesStore.selectedOrder.fee) }}</strong></div>
          <div class="status-item"><span>세금</span><strong>{{ money(securitiesStore.selectedOrder.tax) }}</strong></div>
          <div class="status-item"><span>총 금액</span><strong>{{ money(securitiesStore.selectedOrder.totalAmount) }}</strong></div>
          <div v-if="securitiesStore.selectedOrder.executionPrice" class="status-item"><span>체결 단가</span><strong>{{ money(securitiesStore.selectedOrder.executionPrice) }}</strong></div>
          <div class="status-item"><span>주문 시각</span><strong>{{ dateTime(securitiesStore.selectedOrder.createdAt) }}</strong></div>
        </div>
        <div v-if="securitiesStore.selectedOrder.failureReason" class="toast">{{ securitiesStore.selectedOrder.failureReason }}</div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useSecuritiesStore } from '@/stores/securitiesStore';

const route = useRoute();
const securitiesStore = useSecuritiesStore();
const loading = ref(false);
const errorMessage = ref('');
onMounted(async () => {
  loading.value = true;
  try { await securitiesStore.fetchOrder(String(route.params.orderNo || '')); }
  catch (error) { errorMessage.value = securitiesStore.getErrorMessage(error, '주문 정보를 불러오지 못했습니다.'); }
  finally { loading.value = false; }
});
function money(value: number) { return `${value.toLocaleString()}원`; }
function dateTime(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ko-KR'); }
</script>
