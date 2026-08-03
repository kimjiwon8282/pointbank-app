<template>
  <section class="screen">
    <div class="screen-body account-complete">
      <div class="success-check">✓</div>
      <h1 class="page-title">계좌 개설 완료</h1>
      <p class="page-subtitle">포인트 송금과 잔액 조회를 시작할 수 있습니다.</p>

      <div v-if="accountStore.account" class="account-card">
        <span class="badge">PointBank</span>
        <h2>PointBank 입출금 계좌</h2>
        <p>계좌번호: {{ formatAccountNumber(accountStore.account.accountNumber) }}</p>
        <strong>현재 잔액: {{ accountStore.account.balance.toLocaleString() }}P</strong>
      </div>

      <div v-else-if="accountStore.loading" class="info-card">계좌 정보를 확인하고 있습니다.</div>
      <div v-else-if="accountStore.errorMessage" class="toast">{{ accountStore.errorMessage }}</div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" @click="router.push('/home')">홈으로 가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAccountStore } from '@/stores/accountStore';

const router = useRouter();
const accountStore = useAccountStore();

onMounted(async () => {
  if (accountStore.account) return;
  try {
    const account = await accountStore.fetchMyAccount();
    if (!account) await router.replace('/home');
  } catch {
    // The store exposes the error and the user can return home.
  }
});

function formatAccountNumber(accountNumber: string) {
  const digits = accountNumber.replace(/\D/g, '');
  if (digits.length === 12) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
  }
  return accountNumber;
}
</script>
