<template>
  <section class="screen">
    <TopBar back-to="/home" />
    <div class="screen-body">
      <span class="badge">계좌 개설</span>
      <h1 class="page-title">PointBank<br />입출금 계좌</h1>
      <p class="page-subtitle">포인트 송금과 잔액 조회를 위한 대표계좌입니다.</p>

      <div class="account-info-card">
        <div class="account-point">0P</div>
        <p>계좌 개설 후 포인트를 충전하고 간편하게 송금할 수 있습니다.</p>
      </div>

      <div class="status-list">
        <div class="status-item"><span>초기 잔액</span><strong>0P</strong></div>
        <div class="status-item"><span>개설 가능 수</span><strong>1인 1계좌</strong></div>
        <div class="status-item"><span>서비스 유형</span><strong>PointBank 대표계좌</strong></div>
      </div>

      <div class="info-card">
        <strong>안전한 포인트 거래</strong>
        <p>계좌 비밀번호로 송금과 증권 예수금 충전을 안전하게 보호합니다.</p>
      </div>
    </div>

    <div class="screen-footer account-actions">
      <button class="primary-button" type="button" @click="router.push('/account/terms')">시작하기</button>
      <button class="ghost-button" type="button" @click="router.push('/home')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';

const router = useRouter();
</script>
