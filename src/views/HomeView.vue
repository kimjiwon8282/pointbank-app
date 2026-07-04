<template>
  <section class="screen">
    <div class="screen-body">
      <div class="brand-mark">P</div>
      <h1 class="page-title">{{ authStore.member?.name || app.displayName }}님<br />PointBank 홈</h1>
      <p class="page-subtitle">간편 비밀번호 설정 완료 후 바로 도착하는 홈 화면입니다.</p>

      <div v-if="!app.hasAccount || !app.account" class="empty-account-card">
        <span class="badge">계좌 없음</span>
        <h2>아직 연결된 계좌가 없어요</h2>
        <p>포인트 계좌를 개설하고 송금 기능을 시작해보세요.</p>
        <button class="primary-button" type="button" @click="router.push('/account/intro')">계좌 개설하기</button>
      </div>

      <div v-else class="account-card">
        <span class="badge">내 계좌</span>
        <h2>{{ app.account.name }}</h2>
        <p>계좌번호 {{ app.account.number }}</p>
        <strong>{{ app.account.balance.toLocaleString() }}P</strong>
        <div class="account-button-grid">
          <button class="secondary-button" type="button" @click="router.push('/transfer/recipient')">송금</button>
          <button class="secondary-button" type="button" @click="router.push('/transactions')">거래내역</button>
          <button class="ghost-button" type="button" @click="showRefreshToast = true">잔액 새로고침</button>
        </div>
        <div v-if="showRefreshToast" class="toast">잔액 새로고침은 추후 Banking Service API 연동 시 구현합니다.</div>
      </div>

      <div class="status-list">
        <div class="status-item">
          <span>로그인 상태</span>
          <strong>{{ authStore.isAuthenticated ? '로그인 완료' : '로그아웃' }}</strong>
        </div>
        <div class="status-item">
          <span>간편 비밀번호</span>
          <strong>{{ authStore.member?.simplePasswordSet ? '설정 완료' : '미설정' }}</strong>
        </div>
        <div class="status-item">
          <span>기기 식별값</span>
          <strong>{{ authStore.deviceId }}</strong>
        </div>
      </div>
    </div>

    <div class="screen-footer home-actions">
      <button class="ghost-button" type="button" @click="restart">앱 다시 실행</button>
      <button class="ghost-button" type="button" :disabled="logoutLoading" @click="logout">
        {{ logoutLoading ? '로그아웃 중...' : '로그아웃' }}
      </button>
      <button class="text-button" type="button" @click="reset">와이어프레임 상태 초기화</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/appStore';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter();
const app = useAppStore();
const authStore = useAuthStore();
const showRefreshToast = ref(false);
const logoutLoading = ref(false);

onMounted(async () => {
  if (!authStore.accessToken) return;
  try {
    const member = await authStore.fetchMe();
    app.updateUser({ name: member.name, phoneNumber: member.phoneNumber });
    if (!member.simplePasswordSet) {
      await router.replace('/setup-pin');
    }
  } catch {
    app.markLoggedOut();
    await router.replace(authStore.deviceId && authStore.simpleLoginEnabled ? '/simple-login' : '/login');
  }
});

function restart() {
  window.location.reload();
}

async function logout() {
  if (logoutLoading.value) return;
  logoutLoading.value = true;
  try {
    await authStore.logout();
  } catch {
    // Local authentication state is cleared by the store even if the server request fails.
  } finally {
    app.markLoggedOut();
    logoutLoading.value = false;
    await router.replace(authStore.deviceId && authStore.simpleLoginEnabled ? '/simple-login' : '/login');
  }
}

function reset() {
  authStore.clearAuth();
  app.resetAll();
  router.push('/login');
}
</script>
