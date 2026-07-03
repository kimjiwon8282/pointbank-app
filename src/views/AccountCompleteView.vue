<template>
  <section class="screen">
    <div class="screen-body account-complete">
      <div class="success-check">✓</div>
      <h1 class="page-title">계좌 개설 완료</h1>
      <p class="page-subtitle">포인트 송금과 잔액 조회를 시작할 수 있습니다.</p>

      <div v-if="app.account" class="account-card">
        <span class="badge">PointBank</span>
        <h2>{{ app.account.name }}</h2>
        <p>계좌번호: {{ app.account.number }}</p>
        <strong>초기 잔액: {{ app.account.balance.toLocaleString() }}P</strong>
      </div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" @click="router.push('/home')">홈으로 가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/appStore';

const router = useRouter();
const app = useAppStore();

onMounted(() => {
  app.completeAccountOpening();
});
</script>
