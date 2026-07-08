<template>
  <section class="screen">
    <div class="screen-body">
      <div class="brand-mark">P</div>
      <h1 class="page-title">{{ authStore.member?.name || app.displayName }}님<br />PointBank</h1>
      <p class="page-subtitle">대표계좌와 증권 예수금을 확인하세요.</p>

      <div v-if="accountStore.loading && !accountStore.loaded" class="empty-account-card">
        <h2>계좌 정보를 불러오는 중</h2>
        <p>잠시만 기다려주세요.</p>
      </div>

      <div v-else-if="accountStore.account" class="account-card">
        <span class="badge">PointBank 대표계좌</span>
        <h2>잔액 {{ formatPoint(accountStore.account.balance) }}</h2>
        <p>계좌번호: {{ accountStore.account.accountNumber }}</p>
        <p>상태: {{ accountStore.account.status }}</p>
        <div v-if="devDepositEnabled" class="dev-deposit-panel">
          <span class="dev-badge">개발용</span>
          <p>송금 테스트를 위한 기능이며 실제 결제/입금이 아닙니다.</p>
          <button class="secondary-button" type="button" :disabled="accountStore.loading"
            @click="depositModalOpen = true">테스트 포인트 충전</button>
        </div>
        <div class="account-button-grid">
          <button class="secondary-button" type="button"
            :disabled="accountStore.account.status !== 'ACTIVE' || accountStore.transferring"
            @click="transferModalOpen = true">포인트 송금</button>
          <button class="secondary-button" type="button" @click="router.push('/transactions')">거래내역</button>
          <button class="ghost-button" type="button" :disabled="accountStore.loading || securitiesStore.loading"
            @click="refreshAll">
            정보 새로고침
          </button>
        </div>
      </div>

      <div v-else-if="accountStore.loaded" class="empty-account-card">
        <span class="badge">계좌 없음</span>
        <h2>아직 대표계좌가 없습니다.</h2>
        <p>대표계좌를 개설하면 송금과 예수금 충전을 이용할 수 있습니다.</p>
        <button class="primary-button" type="button" @click="accountModalOpen = true">대표계좌 개설하기</button>
      </div>

      <div class="securities-card">
        <div class="securities-card-header">
          <span class="badge">증권</span>
          <button class="text-button" type="button" :disabled="securitiesStore.loading" @click="refreshSecurities">
            새로고침
          </button>
        </div>

        <div v-if="securitiesStore.loading && !securitiesStore.loaded" class="securities-loading">
          증권 정보를 불러오는 중입니다.
        </div>

        <template v-else-if="securitiesStore.securitiesAccount">
          <h2>증권계좌 {{ formatAccountNumber(securitiesStore.securitiesAccount.accountNumber) }}</h2>
          <dl class="securities-balance-list">
            <div>
              <dt>총 예수금</dt>
              <dd>{{ formatPoint(securitiesStore.securitiesCash?.cashBalance ?? 0) }}</dd>
            </div>
            <div>
              <dt>예약 예수금</dt>
              <dd>{{ formatPoint(securitiesStore.securitiesCash?.reservedCash ?? 0) }}</dd>
            </div>
            <div>
              <dt>주문 가능 금액</dt>
              <dd>{{ formatPoint(securitiesStore.securitiesCash?.availableCash ?? 0) }}</dd>
            </div>
            <div>
              <dt>상태</dt>
              <dd>{{ securitiesStore.securitiesCash?.status || securitiesStore.securitiesAccount.status }}</dd>
            </div>
          </dl>
          <p v-if="!securitiesStore.securitiesCash" class="securities-guide">
            증권계좌 개설 후 예수금 충전을 이용할 수 있습니다.
          </p>
          <button class="primary-button" type="button"
            :disabled="securitiesStore.depositLoading || !securitiesStore.securitiesCash"
            @click="securitiesDepositModalOpen = true">
            예수금 충전
          </button>
        </template>

        <template v-else>
          <h2>증권계좌가 없습니다.</h2>
          <p class="securities-guide">증권계좌 개설 후 예수금 충전을 이용할 수 있습니다.</p>
        </template>
      </div>

      <div v-if="visibleErrorMessage" class="toast">
        {{ visibleErrorMessage }}
      </div>

      <div v-if="successMessage" class="success-toast">{{ successMessage }}</div>

      <div v-if="accountStore.lastTransfer" class="transfer-success-card">
        <strong>송금 완료</strong>
        <dl>
          <div><dt>송금번호</dt><dd>{{ accountStore.lastTransfer.transferNo }}</dd></div>
          <div><dt>보낸 계좌</dt><dd>{{ accountStore.lastTransfer.fromAccountNumber }}</dd></div>
          <div><dt>받는 계좌</dt><dd>{{ accountStore.lastTransfer.toAccountNumber }}</dd></div>
          <div><dt>송금액</dt><dd>{{ formatPoint(accountStore.lastTransfer.amount) }}</dd></div>
          <div><dt>송금 후 잔액</dt><dd>{{ formatPoint(accountStore.lastTransfer.fromBalanceAfter) }}</dd></div>
          <div><dt>완료 시각</dt><dd>{{ formatCompletedAt(accountStore.lastTransfer.completedAt) }}</dd></div>
        </dl>
      </div>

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
      <button class="text-button" type="button" @click="reset">저장된 상태 초기화</button>
    </div>

    <AccountOpenModal :is-open="accountModalOpen" @close="accountModalOpen = false" @created="accountCreated" />
    <AccountDepositModal :is-open="depositModalOpen" @close="depositModalOpen = false" @deposited="accountDeposited" />
    <SecuritiesDepositModal :is-open="securitiesDepositModalOpen" @close="securitiesDepositModalOpen = false"
      @deposited="securitiesDeposited" />
    <PointTransferModal v-if="accountStore.account" :is-open="transferModalOpen"
      :account-number="accountStore.account.accountNumber" :balance="accountStore.account.balance"
      @close="transferModalOpen = false" @transferred="pointTransferred" />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AccountOpenModal from '@/components/AccountOpenModal.vue';
import AccountDepositModal from '@/components/AccountDepositModal.vue';
import PointTransferModal from '@/components/PointTransferModal.vue';
import SecuritiesDepositModal from '@/components/SecuritiesDepositModal.vue';
import { useAccountStore } from '@/stores/accountStore';
import { useAppStore } from '@/stores/appStore';
import { useAuthStore } from '@/stores/authStore';
import { useSecuritiesStore } from '@/stores/securitiesStore';
import { useTransactionStore } from '@/stores/transactionStore';

const router = useRouter();
const app = useAppStore();
const authStore = useAuthStore();
const accountStore = useAccountStore();
const securitiesStore = useSecuritiesStore();
const transactionStore = useTransactionStore();
const accountModalOpen = ref(false);
const depositModalOpen = ref(false);
const transferModalOpen = ref(false);
const securitiesDepositModalOpen = ref(false);
const successMessage = ref('');
const logoutLoading = ref(false);
const devDepositEnabled = import.meta.env.VITE_ENABLE_DEV_DEPOSIT !== 'false';

const visibleErrorMessage = computed(() => {
  if (accountModalOpen.value || depositModalOpen.value || securitiesDepositModalOpen.value) return '';
  return accountStore.errorMessage || securitiesStore.errorMessage || '';
});

onMounted(async () => {
  if (!authStore.accessToken) return;
  try {
    const member = await authStore.fetchMe();
    app.updateUser({ name: member.name, phoneNumber: member.phoneNumber });
    if (!member.simplePasswordSet) {
      await router.replace('/setup-pin');
      return;
    }
    await Promise.all([
      accountStore.fetchMyAccount(),
      securitiesStore.fetchOverview().catch(() => undefined),
    ]);
  } catch {
    if (!authStore.isAuthenticated) {
      app.markLoggedOut();
      accountStore.clearAccount();
      securitiesStore.clearSecurities();
      await router.replace(authStore.deviceId && authStore.simpleLoginEnabled ? '/simple-login' : '/login');
    }
  }
});

function formatPoint(amount: number) {
  return `${amount.toLocaleString()}P`;
}

function formatAccountNumber(accountNumber: string) {
  const digits = accountNumber.replace(/\D/g, '');
  if (digits.length === 12) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
  }
  return accountNumber;
}

async function refreshAccount() {
  try { await accountStore.fetchMyAccount(); } catch { /* Store exposes the error message. */ }
}

async function refreshSecurities() {
  try { await securitiesStore.fetchOverview(); } catch { /* Store exposes the error message. */ }
}

async function refreshAll() {
  await Promise.all([refreshAccount(), refreshSecurities()]);
}

function showSuccess(message: string) {
  successMessage.value = message;
  window.setTimeout(() => { successMessage.value = ''; }, 3000);
}

function accountCreated() {
  accountModalOpen.value = false;
}

function accountDeposited() {
  depositModalOpen.value = false;
  showSuccess('개발용 포인트 충전이 완료되었습니다.');
}

async function securitiesDeposited() {
  securitiesDepositModalOpen.value = false;
  showSuccess('예수금 충전이 완료되었습니다.');
  await refreshAccount();
}

function pointTransferred() {
  transferModalOpen.value = false;
  showSuccess('송금이 완료되었습니다.');
}

function formatCompletedAt(completedAt: string) {
  const date = new Date(completedAt);
  return Number.isNaN(date.getTime()) ? completedAt : date.toLocaleString('ko-KR');
}

function restart() { window.location.reload(); }

async function logout() {
  if (logoutLoading.value) return;
  logoutLoading.value = true;
  try { await authStore.logout(); } catch { /* Local auth is always cleared. */ }
  finally {
    accountStore.clearAccount();
    securitiesStore.clearSecurities();
    transactionStore.reset();
    app.markLoggedOut();
    logoutLoading.value = false;
    await router.replace(authStore.deviceId && authStore.simpleLoginEnabled ? '/simple-login' : '/login');
  }
}

function reset() {
  authStore.clearAuth();
  accountStore.clearAccount();
  securitiesStore.clearSecurities();
  transactionStore.reset();
  app.resetAll();
  router.push('/login');
}
</script>
