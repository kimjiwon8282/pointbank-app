<template>
  <section class="screen">
    <TopBar back-to="/transfer/recipient" />
    <div class="screen-body">
      <h1 class="page-title">얼마를 보낼까요?</h1>

      <div class="transfer-summary-card">
        <strong>{{ app.transferDraft.maskedName }}</strong>
        <span>{{ app.transferDraft.bankName }} {{ app.transferDraft.accountNumber }}</span>
      </div>

      <label class="amount-input-box">
        <input v-model="amount" type="text" inputmode="numeric" placeholder="0" />
        <span>P</span>
      </label>

      <div class="balance-line">
        <span>출금 가능 잔액</span>
        <strong>{{ (accountStore.account?.balance || 0).toLocaleString() }}P</strong>
      </div>

      <div v-if="message" class="toast">{{ message }}</div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" @click="next">다음</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAppStore } from '@/stores/appStore';
import { useAccountStore } from '@/stores/accountStore';

const router = useRouter();
const app = useAppStore();
const accountStore = useAccountStore();
const amount = ref('');
const message = ref('');

onMounted(async () => {
  if (!app.transferDraft.accountNumber) {
    await router.replace('/transfer/recipient');
    return;
  }
  if (!accountStore.loaded) {
    try { await accountStore.fetchMyAccount(); } catch { /* Store exposes the error. */ }
  }
  if (!accountStore.account) await router.replace('/home');
});

function parseAmount(value: string): number {
  return Number(value.replace(/[^\d]/g, ''));
}

function next() {
  const parsedAmount = parseAmount(amount.value);
  const balance = accountStore.account?.balance || 0;

  if (!parsedAmount || parsedAmount <= 0) {
    message.value = '보낼 금액을 숫자로 입력해주세요.';
    return;
  }

  if (parsedAmount > balance) {
    message.value = '출금 가능 잔액을 초과했습니다.';
    return;
  }

  app.updateTransferDraft({ amount: parsedAmount });
  router.push('/transfer/confirm');
}
</script>
