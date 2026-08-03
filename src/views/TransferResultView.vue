<template>
  <section class="screen">
    <div class="screen-body account-complete">
      <div class="success-check">✓</div>
      <h1 class="page-title">송금 완료</h1>
      <p class="page-subtitle">{{ subtitle }}</p>

      <div v-if="transfer" class="account-card">
        <span class="badge">{{ transfer.status }}</span>
        <h2>{{ app.transferDraft.maskedName }}</h2>
        <p>{{ app.transferDraft.bankName }} {{ app.transferDraft.accountNumber }}</p>
        <strong>{{ transfer.amount.toLocaleString() }}P</strong>
        <p>송금번호: {{ transfer.transferNo }}</p>
        <p>송금 후 잔액: {{ transfer.fromBalanceAfter.toLocaleString() }}P</p>
      </div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" @click="complete">확인</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/appStore';
import { useAccountStore } from '@/stores/accountStore';

const router = useRouter();
const app = useAppStore();
const accountStore = useAccountStore();
const transfer = computed(() => accountStore.lastTransfer);
const subtitle = computed(() => {
  if (!transfer.value) return '';
  return `${app.transferDraft.maskedName}님에게 ${transfer.value.amount.toLocaleString()}P를 보냈어요.`;
});

onMounted(async () => {
  if (!accountStore.lastTransfer) await router.replace('/home');
});

function complete() {
  app.resetTransferDraft();
  router.push('/home');
}
</script>
