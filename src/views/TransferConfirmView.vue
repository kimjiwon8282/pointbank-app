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
        <div class="status-item"><span>출금 계좌</span><strong>{{ app.account?.number || '-' }}</strong></div>
        <div class="status-item"><span>송금 후 예상 잔액</span><strong>{{ expectedBalance.toLocaleString() }}P</strong></div>
      </div>

      <div v-if="isHeld" class="info-card">
        <strong>안전 확인 대상 거래</strong>
        <p>300,000P 이상 송금은 관리자 검토 후 처리되는 보류 상태로 기록됩니다.</p>
      </div>
    </div>

    <div class="screen-footer account-actions">
      <button class="primary-button" type="button" @click="router.push('/transfer/password')">보내기</button>
      <button class="ghost-button" type="button" @click="router.push('/transfer/amount')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAppStore } from '@/stores/appStore';

const router = useRouter();
const app = useAppStore();
const amount = computed(() => Number(app.transferDraft.amount) || 0);
const isHeld = computed(() => amount.value >= 300000);
const expectedBalance = computed(() => (isHeld.value ? app.account?.balance || 0 : Math.max(0, (app.account?.balance || 0) - amount.value)));
</script>
