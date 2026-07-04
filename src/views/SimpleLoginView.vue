<template>
  <section class="screen">
    <TopBar back-to="/login?mode=other" />
    <div class="screen-body pin-guide">
      <div class="user-chip">{{ authStore.member?.name || app.user.name || '사용자' }} · {{ maskedPhoneNumber }}</div>
      <h1 class="page-title">간편 비밀번호를<br />입력해주세요</h1>
      <p class="page-subtitle">등록된 기기에서 6자리 비밀번호로 로그인합니다.</p>
      <PinInput :disabled="loading" :submit-label="loading ? '로그인 중' : '로그인'" @complete="submitLogin" />
      <div v-if="successMessage" class="toast">{{ successMessage }}</div>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
    </div>
    <div class="screen-footer">
      <button class="ghost-button" type="button" :disabled="loading" @click="loginWithAnotherAccount">다른 계정으로 로그인</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import PinInput from '@/components/PinInput.vue';
import { useAppStore } from '@/stores/appStore';
import { useAuthStore } from '@/stores/authStore';
import { getApiErrorMessage } from '@/api/errors';

const router = useRouter();
const app = useAppStore();
const authStore = useAuthStore();
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

function loginWithAnotherAccount() {
  void router.push({ name: 'login', query: { mode: 'other' } });
}

const maskedPhoneNumber = computed(() => {
  const phoneNumber = authStore.member?.phoneNumber || app.user.phoneNumber;
  if (!phoneNumber) return '010****5678';
  const digits = phoneNumber.replace(/\D/g, '');
  if (digits.length < 7) return phoneNumber;
  return `${digits.slice(0, 3)}****${digits.slice(-4)}`;
});

async function submitLogin(pin: string) {
  errorMessage.value = '';
  successMessage.value = '';
  if (!/^\d{6}$/.test(pin)) {
    errorMessage.value = '간편 비밀번호는 6자리 숫자여야 합니다.';
    return;
  }

  loading.value = true;
  try {
    const member = await authStore.simpleLogin(pin);
    app.updateUser({ name: member.name, phoneNumber: member.phoneNumber });
    app.markLoggedIn();
    successMessage.value = '간편 로그인이 완료되었습니다.';
    await router.push('/home');
  } catch (error) {
    const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
    if (code === 'SIMPLE_PASSWORD_NOT_SET') {
      errorMessage.value = '간편 비밀번호가 설정되지 않았습니다. 일반 로그인을 이용해주세요.';
      authStore.disableSimpleLogin();
      await router.replace('/login');
    } else if (code === 'SIMPLE_PASSWORD_LOCKED') {
      errorMessage.value = '간편 비밀번호가 잠겼습니다. 일반 로그인으로 본인 확인을 진행해주세요.';
    } else {
      errorMessage.value = getApiErrorMessage(error, '간편 로그인에 실패했습니다.');
    }
  } finally {
    loading.value = false;
  }
}
</script>
