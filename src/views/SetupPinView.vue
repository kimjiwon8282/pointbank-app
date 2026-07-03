<template>
  <section class="screen">
    <TopBar back-to="/login" />
    <div class="screen-body pin-guide">
      <span class="badge">첫 로그인 완료</span>
      <h1 class="page-title">간편 비밀번호를<br />{{ firstPin ? '한 번 더 입력해주세요' : '설정해주세요' }}</h1>
      <p class="page-subtitle">6자리 숫자를 입력하고 같은 번호를 한 번 더 확인합니다.</p>
      <PinInput :key="inputKey" :disabled="loading" :submit-label="loading ? '처리 중' : '설정'" @complete="complete" />
      <div v-if="successMessage" class="toast">{{ successMessage }}</div>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import PinInput from '@/components/PinInput.vue';
import { useAppStore } from '@/stores/appStore';
import { useAuthStore } from '@/stores/authStore';
import { getApiErrorMessage } from '@/api/errors';

const router = useRouter();
const app = useAppStore();
const authStore = useAuthStore();
const firstPin = ref('');
const inputKey = ref(0);
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

async function complete(pin: string) {
  errorMessage.value = '';
  successMessage.value = '';
  if (!/^\d{6}$/.test(pin)) {
    errorMessage.value = '간편 비밀번호는 6자리 숫자여야 합니다.';
    return;
  }
  if (!firstPin.value) {
    firstPin.value = pin;
    successMessage.value = '확인을 위해 같은 번호를 다시 입력해주세요.';
    inputKey.value += 1;
    return;
  }
  if (firstPin.value !== pin) {
    errorMessage.value = '간편 비밀번호가 일치하지 않습니다. 처음부터 다시 입력해주세요.';
    firstPin.value = '';
    inputKey.value += 1;
    return;
  }

  loading.value = true;
  try {
    await authStore.setupSimplePassword(firstPin.value, pin);
    app.completeSimplePasswordSetup();
    successMessage.value = '간편 비밀번호가 설정되었습니다.';
    await router.push('/home');
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, '간편 비밀번호 설정에 실패했습니다.');
  } finally {
    loading.value = false;
  }
}
</script>
