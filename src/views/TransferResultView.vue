<template>
  <section class="screen">
    <div class="screen-body account-complete">
      <div :class="['success-check', { 'hold-check': isHeld }]">{{ isHeld ? '!' : '✓' }}</div>
      <h1 class="page-title">{{ isHeld ? '송금 보류' : '송금 완료' }}</h1>
      <p class="page-subtitle" v-html="subtitle" />

      <div class="account-card">
        <span class="badge">{{ transaction?.description }}</span>
        <h2>{{ app.transferDraft.maskedName }}</h2>
        <p>{{ app.transferDraft.bankName }} {{ app.transferDraft.accountNumber }}</p>
        <strong>{{ (transaction?.amount || 0).toLocaleString() }}P</strong>
      </div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" @click="complete">확인</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/appStore';
import type { TransactionState } from '@/types/app';

const router = useRouter();
const app = useAppStore();
const transaction = ref<TransactionState | null>(null);
const isHeld = computed(() => transaction.value?.status === 'HELD');
const subtitle = computed(() => {
  if (!transaction.value) return '';
  return isHeld.value
    ? '거래 안전 확인이 필요해요.<br />관리자 검토 후 처리됩니다.'
    : `${app.transferDraft.maskedName}님에게 ${transaction.value.amount.toLocaleString()}P를 보냈어요.`;
});

onMounted(() => {
  transaction.value = app.completeTransfer();
});

function complete() {
  app.resetTransferDraft();
  router.push('/home');
}
</script>
