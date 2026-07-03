<template>
  <section class="screen">
    <TopBar back-to="/home" />
    <div class="screen-body">
      <span class="badge">계좌 개설</span>
      <h1 class="page-title">PointBank<br />입출금 계좌</h1>
      <p class="page-subtitle">포인트 송금과 잔액 조회에 사용할 수 있는 모의 계좌입니다.</p>

      <div class="account-info-card">
        <div class="account-point">100,000P</div>
        <p>계좌 개설 완료 시 초기 포인트가 지급됩니다.</p>
      </div>

      <div class="status-list">
        <div class="status-item"><span>초기 포인트</span><strong>100,000P</strong></div>
        <div class="status-item"><span>개설 가능 수</span><strong>1인 1계좌</strong></div>
        <div class="status-item"><span>서비스 유형</span><strong>토이프로젝트용 모의 계좌</strong></div>
      </div>

      <div class="info-card">
        <strong>실제 금융 계좌가 아닙니다</strong>
        <p>PointBank 와이어프레임에서만 사용하는 모의 계좌이며 실제 금융 거래는 발생하지 않습니다.</p>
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
