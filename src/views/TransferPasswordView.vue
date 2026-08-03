<template>
  <section class="screen">
    <TopBar back-to="/transfer/confirm" />
    <div class="screen-body">
      <h1 class="page-title">계좌 비밀번호 입력</h1>
      <p class="page-subtitle">송금을 완료하려면 계좌 비밀번호 4자리를 입력해주세요.</p>

      <label class="input-box mt-32">
        <input v-model="accountPassword" type="password" inputmode="numeric" maxlength="4" placeholder="계좌 비밀번호 4자리" />
      </label>

      <div class="info-card">
        <strong>로그인용 간편 비밀번호가 아닙니다</strong>
        <p>계좌 개설 단계에서 설정한 4자리 계좌 비밀번호를 입력하는 화면입니다.</p>
      </div>

      <div v-if="message" class="toast">{{ message }}</div>
    </div>

    <div class="screen-footer account-actions">
      <button class="primary-button" type="button" :disabled="accountStore.transferring" @click="confirm">
        {{ accountStore.transferring ? '송금 중...' : '확인' }}
      </button>
      <button class="ghost-button" type="button" :disabled="accountStore.transferring" @click="router.push('/transfer/confirm')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAccountStore } from '@/stores/accountStore';
import { useAppStore } from '@/stores/appStore';

const router = useRouter();
const accountStore = useAccountStore();
const app = useAppStore();
const accountPassword = ref('');
const message = ref('');

onMounted(async () => {
  if (!app.transferDraft.accountNumber || app.transferDraft.amount <= 0 || !accountStore.account) {
    await router.replace('/transfer/recipient');
  }
});

async function confirm() {
  if (accountStore.transferring) return;
  message.value = '';
  if (!/^\d{4}$/.test(accountPassword.value)) {
    message.value = '계좌 비밀번호 4자리를 숫자로 입력해주세요.';
    return;
  }

  try {
    await accountStore.transferPoint({
      toAccountNumber: app.transferDraft.accountNumber,
      amount: app.transferDraft.amount,
      accountPassword: accountPassword.value,
    });
    accountPassword.value = '';
    await router.push('/transfer/result');
  } catch {
    accountPassword.value = '';
    message.value = accountStore.transferErrorMessage || '송금에 실패했습니다.';
  }
}
</script>
