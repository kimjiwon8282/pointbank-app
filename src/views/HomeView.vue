<template>
  <section class="screen">
    <div class="screen-body">
      <button class="brand-mark brand-button" type="button" aria-label="홈으로 이동" @click="router.push('/home')">P</button>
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
        <div class="account-button-grid">
          <button class="secondary-button" type="button" :disabled="accountStore.loading"
            @click="depositModalOpen = true">포인트 충전</button>
          <button class="secondary-button" type="button"
            :disabled="accountStore.account.status !== 'ACTIVE' || accountStore.transferring"
            @click="router.push('/transfer/recipient')">포인트 송금</button>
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
        <button class="primary-button" type="button" @click="router.push('/account/intro')">대표계좌 개설하기</button>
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
          <button class="secondary-button" type="button" @click="router.push('/securities/products')">증권상품 보기</button>
          <button class="secondary-button" type="button" @click="router.push('/securities/portfolio')">투자 현황</button>
        </template>

        <template v-else>
          <h2>증권계좌가 없습니다.</h2>
          <p class="securities-guide">증권계좌 개설 후 예수금 충전을 이용할 수 있습니다.</p>
          <button class="primary-button" type="button" @click="securitiesAccountModalOpen = true">증권계좌 개설</button>
          <button class="secondary-button" type="button" @click="router.push('/securities/products')">증권상품 둘러보기</button>
        </template>
      </div>

      <div class="securities-card">
        <span class="badge">AI Coach</span>
        <h2>투자 이해도와 보유종목을 분석해보세요.</h2>
        <p class="securities-guide">진단 결과에 맞춘 보유종목 브리핑과 질의응답을 제공합니다.</p>
        <button class="secondary-button" type="button" @click="router.push('/ai-coach/assessment')">투자 이해도 진단</button>
        <button class="primary-button" type="button" @click="router.push('/ai-coach')">AI 코치 시작</button>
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

    </div>

    <div class="screen-footer home-actions">
      <button class="ghost-button" type="button" @click="restart">앱 다시 실행</button>
      <button class="ghost-button" type="button" :disabled="logoutLoading" @click="logout">
        {{ logoutLoading ? '로그아웃 중...' : '로그아웃' }}
      </button>
      <button class="text-button" type="button" @click="reset">저장된 상태 초기화</button>
    </div>

    <AccountDepositModal :is-open="depositModalOpen" @close="depositModalOpen = false" @deposited="accountDeposited" />
    <SecuritiesDepositModal :is-open="securitiesDepositModalOpen" @close="securitiesDepositModalOpen = false"
      @deposited="securitiesDeposited" />
    <SecuritiesAccountOpenModal :is-open="securitiesAccountModalOpen" @close="securitiesAccountModalOpen = false"
      @created="securitiesAccountCreated" />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AccountDepositModal from '@/components/AccountDepositModal.vue';
import SecuritiesDepositModal from '@/components/SecuritiesDepositModal.vue';
import SecuritiesAccountOpenModal from '@/components/SecuritiesAccountOpenModal.vue';
import { useAccountStore } from '@/stores/accountStore';
import { useAppStore } from '@/stores/appStore';
import { useAuthStore } from '@/stores/authStore';
import { useSecuritiesStore } from '@/stores/securitiesStore';
import { useTransactionStore } from '@/stores/transactionStore';
import { useQuoteStore } from '@/stores/quoteStore';
import { useAiCoachStore } from '@/stores/aiCoachStore';

const router = useRouter();
const app = useAppStore();
const authStore = useAuthStore();
const accountStore = useAccountStore();
const securitiesStore = useSecuritiesStore();
const transactionStore = useTransactionStore();
const quoteStore = useQuoteStore();
const aiCoachStore = useAiCoachStore();
const depositModalOpen = ref(false);
const securitiesDepositModalOpen = ref(false);
const securitiesAccountModalOpen = ref(false);
const successMessage = ref('');
const logoutLoading = ref(false);

const visibleErrorMessage = computed(() => {
  if (depositModalOpen.value || securitiesDepositModalOpen.value || securitiesAccountModalOpen.value) return '';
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

function accountDeposited() {
  depositModalOpen.value = false;
  showSuccess('포인트 충전이 완료되었습니다.');
}

async function securitiesDeposited() {
  securitiesDepositModalOpen.value = false;
  showSuccess('예수금 충전이 완료되었습니다.');
  await refreshAccount();
}

function securitiesAccountCreated() {
  securitiesAccountModalOpen.value = false;
  showSuccess('증권계좌 개설 요청이 완료되었습니다.');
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
    quoteStore.clearQuotes();
    aiCoachStore.clear();
    logoutLoading.value = false;
    await router.replace(authStore.deviceId && authStore.simpleLoginEnabled ? '/simple-login' : '/login');
  }
}

function reset() {
  authStore.clearAuth();
  accountStore.clearAccount();
  securitiesStore.clearSecurities();
  transactionStore.reset();
  quoteStore.clearQuotes();
  aiCoachStore.clear();
  app.resetAll();
  router.push('/login');
}
</script>
