<template>
  <section class="screen">
    <div class="screen-body">
      <div class="brand-mark">P</div>
      <h1 class="page-title">{{ authStore.member?.name || app.displayName }}님<br />PointBank 홈</h1>
      <p class="page-subtitle">대표 계좌와 PointBank 서비스를 확인하세요.</p>

      <div v-if="accountStore.loading && !accountStore.loaded" class="empty-account-card">
        <h2>계좌 정보를 불러오는 중</h2>
        <p>잠시만 기다려주세요.</p>
      </div>

      <div v-else-if="accountStore.account" class="account-card">
        <span class="badge">PointBank 대표계좌</span>
        <h2>잔액 {{ accountStore.account.balance.toLocaleString() }} P</h2>
        <p>계좌번호: {{ accountStore.account.accountNumber }}</p>
        <p>상태: {{ accountStore.account.status }}</p>
        <div v-if="devDepositEnabled" class="dev-deposit-panel">
          <span class="dev-badge">개발용</span>
          <p>송금 테스트를 위한 기능이며 실제 결제/입금이 아닙니다.</p>
          <button class="secondary-button" type="button" :disabled="accountStore.loading"
            @click="depositModalOpen = true">테스트 포인트 충전</button>
        </div>
        <div class="account-button-grid">
          <button class="secondary-button" type="button" disabled>송금 · 준비 중</button>
          <button class="secondary-button" type="button" disabled>거래내역 · 준비 중</button>
          <button class="ghost-button" type="button" :disabled="accountStore.loading" @click="refreshAccount">
            계좌 정보 새로고침
          </button>
        </div>
      </div>

      <div v-else-if="accountStore.loaded" class="empty-account-card">
        <span class="badge">계좌 없음</span>
        <h2>아직 대표 계좌가 없습니다.</h2>
        <p>대표 계좌를 개설하면 송금 기능을 사용할 수 있습니다.</p>
        <button class="primary-button" type="button" @click="accountModalOpen = true">대표 계좌 개설하기</button>
      </div>

      <div v-if="accountStore.errorMessage && !accountModalOpen && !depositModalOpen" class="toast">
        {{ accountStore.errorMessage }}
      </div>

      <div v-if="successMessage" class="success-toast">{{ successMessage }}</div>

      <div class="status-list">
        <div class="status-item"><span>로그인 상태</span><strong>{{ authStore.isAuthenticated ? '로그인 완료' : '로그아웃' }}</strong></div>
        <div class="status-item"><span>간편 비밀번호</span><strong>{{ authStore.member?.simplePasswordSet ? '설정 완료' : '미설정' }}</strong></div>
        <div class="status-item"><span>기기 식별값</span><strong>{{ authStore.deviceId }}</strong></div>
      </div>
    </div>

    <div class="screen-footer home-actions">
      <button class="ghost-button" type="button" @click="restart">앱 다시 실행</button>
      <button class="ghost-button" type="button" :disabled="logoutLoading" @click="logout">
        {{ logoutLoading ? '로그아웃 중...' : '로그아웃' }}
      </button>
      <button class="text-button" type="button" @click="reset">와이어프레임 상태 초기화</button>
    </div>

    <AccountOpenModal :is-open="accountModalOpen" @close="accountModalOpen = false" @created="accountCreated" />
    <AccountDepositModal :is-open="depositModalOpen" @close="depositModalOpen = false" @deposited="accountDeposited" />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AccountOpenModal from '@/components/AccountOpenModal.vue';
import AccountDepositModal from '@/components/AccountDepositModal.vue';
import { useAccountStore } from '@/stores/accountStore';
import { useAppStore } from '@/stores/appStore';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter();
const app = useAppStore();
const authStore = useAuthStore();
const accountStore = useAccountStore();
const accountModalOpen = ref(false);
const depositModalOpen = ref(false);
const successMessage = ref('');
const logoutLoading = ref(false);
const devDepositEnabled = import.meta.env.VITE_ENABLE_DEV_DEPOSIT !== 'false';

onMounted(async () => {
  if (!authStore.accessToken) return;
  try {
    const member = await authStore.fetchMe();
    app.updateUser({ name: member.name, phoneNumber: member.phoneNumber });
    if (!member.simplePasswordSet) {
      await router.replace('/setup-pin');
      return;
    }
    await accountStore.fetchMyAccount();
  } catch {
    if (!authStore.isAuthenticated) {
      app.markLoggedOut();
      accountStore.clearAccount();
      await router.replace(authStore.deviceId && authStore.simpleLoginEnabled ? '/simple-login' : '/login');
    }
  }
});

async function refreshAccount() {
  try { await accountStore.fetchMyAccount(); } catch { /* Store exposes the error message. */ }
}

function accountCreated() {
  accountModalOpen.value = false;
}

function accountDeposited() {
  depositModalOpen.value = false;
  successMessage.value = '개발용 포인트 충전이 완료되었습니다.';
  window.setTimeout(() => { successMessage.value = ''; }, 3000);
}

function restart() { window.location.reload(); }

async function logout() {
  if (logoutLoading.value) return;
  logoutLoading.value = true;
  try { await authStore.logout(); } catch { /* Local auth is always cleared. */ }
  finally {
    accountStore.clearAccount();
    app.markLoggedOut();
    logoutLoading.value = false;
    await router.replace(authStore.deviceId && authStore.simpleLoginEnabled ? '/simple-login' : '/login');
  }
}

function reset() {
  authStore.clearAuth();
  accountStore.clearAccount();
  app.resetAll();
  router.push('/login');
}
</script>
