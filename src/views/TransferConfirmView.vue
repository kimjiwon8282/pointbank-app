<template>
  <section class="screen">
    <TopBar back-to="/transfer/amount" />
    <div class="screen-body">
      <h1 class="page-title">송금 확인</h1>

      <div class="confirm-amount-card">
        <p>{{ app.transferDraft.maskedName }}님에게</p>
        <strong>{{ amount.toLocaleString() }}P</strong>
        <p>를 보낼까요?</p>
      </div>

      <div class="status-list">
        <div class="status-item"><span>받는 계좌</span><strong>{{ app.transferDraft.bankName }} {{ app.transferDraft.accountNumber }}</strong></div>
        <div class="status-item"><span>출금 계좌</span><strong>{{ accountStore.account?.accountNumber || '-' }}</strong></div>
        <div class="status-item"><span>송금 후 예상 잔액</span><strong>{{ expectedBalance.toLocaleString() }}P</strong></div>
      </div>
    </div>

    <div class="screen-footer account-actions">
      <button class="primary-button" type="button" @click="router.push('/transfer/password')">보내기</button>
      <button class="ghost-button" type="button" @click="router.push('/transfer/amount')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAppStore } from '@/stores/appStore';
import { useAccountStore } from '@/stores/accountStore';

const router = useRouter();
const app = useAppStore();
const accountStore = useAccountStore();
const amount = computed(() => Number(app.transferDraft.amount) || 0);
const expectedBalance = computed(() => Math.max(0, (accountStore.account?.balance || 0) - amount.value));

onMounted(async () => {
  if (!app.transferDraft.accountNumber || amount.value <= 0) {
    await router.replace('/transfer/recipient');
    return;
  }
  if (!accountStore.account) await router.replace('/home');
});
</script>
