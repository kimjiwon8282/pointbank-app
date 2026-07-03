<template>
  <section class="screen">
    <div class="screen-body login-hero">
      <div class="brand-mark">P</div>
      <h1 class="page-title">PointBank</h1>
      <p class="page-subtitle">휴대폰 번호와 비밀번호로 로그인해주세요.</p>

      <div class="input-group mt-32">
        <label class="input-box"><input v-model="phoneNumber" type="tel" placeholder="휴대폰 번호" /></label>
        <label class="input-box"><input v-model="password" type="password" placeholder="로그인 비밀번호" @keyup.enter="submitLogin" /></label>
      </div>
      <div class="info-card">
        <strong>일반 로그인</strong>
        <p>첫 로그인 후 간편 비밀번호가 설정되지 않았다면 설정 화면으로 이동합니다.</p>
      </div>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
    </div>

    <div class="screen-footer login-actions">
      <button class="primary-button" type="button" :disabled="loading" @click="submitLogin">
        {{ loading ? '로그인 중...' : '로그인' }}
      </button>
      <button v-if="authStore.simpleLoginEnabled" class="secondary-button" type="button" @click="router.push('/simple-login')">
        간편 비밀번호로 로그인
      </button>
      <div class="link-row">
        <span>처음이신가요?</span>
        <button class="text-button" type="button" :disabled="loading" @click="router.push('/signup')">회원가입</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/appStore';
import { useAuthStore } from '@/stores/authStore';
import { login as loginApi } from '@/api/authApi';
import { getApiErrorMessage } from '@/api/errors';

const router = useRouter();
const app = useAppStore();
const authStore = useAuthStore();
const phoneNumber = ref(authStore.member?.phoneNumber || app.user.phoneNumber || '');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');

async function submitLogin() {
  errorMessage.value = '';
  if (!phoneNumber.value || !password.value) {
    errorMessage.value = '휴대폰 번호와 비밀번호를 입력해주세요.';
    return;
  }

  loading.value = true;
  try {
    const deviceId = authStore.ensureDeviceId();
    const response = await loginApi({ phoneNumber: phoneNumber.value, password: password.value, deviceId });
    const loginResponse = response.data.data;
    authStore.setAuth(loginResponse);
    app.updateUser({ name: loginResponse.name, phoneNumber: loginResponse.phoneNumber });
    app.markLoggedIn();
    await router.push(loginResponse.simplePasswordSet ? '/home' : '/setup-pin');
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, '로그인에 실패했습니다.');
  } finally {
    loading.value = false;
  }
}
</script>
