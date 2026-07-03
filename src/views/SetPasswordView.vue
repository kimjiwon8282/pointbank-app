<template>
  <section class="screen">
    <TopBar back-to="/verify-phone" />
    <div class="screen-body">
      <h1 class="page-title">로그인 비밀번호 설정</h1>
      <p class="page-subtitle">로그인에 사용할 비밀번호를 설정합니다.</p>

      <div class="input-group mt-32">
        <label class="input-box"><input v-model="password" type="password" placeholder="로그인 비밀번호" /></label>
        <label class="input-box"><input v-model="passwordConfirm" type="password" placeholder="로그인 비밀번호 재입력" /></label>
      </div>

      <ul class="password-rule">
        <li>8자 이상</li>
        <li>영문 대문자, 소문자, 숫자, 특수문자 포함</li>
      </ul>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" :disabled="loading" @click="complete">
        {{ loading ? '가입 중...' : '가입 완료' }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAppStore } from '@/stores/appStore';
import { signup } from '@/api/authApi';
import { getApiErrorMessage } from '@/api/errors';

const router = useRouter();
const app = useAppStore();
const password = ref('');
const passwordConfirm = ref('');
const loading = ref(false);
const errorMessage = ref('');

async function complete() {
  errorMessage.value = '';
  const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
  if (!passwordPattern.test(password.value)) {
    errorMessage.value = '비밀번호는 대문자, 소문자, 숫자, 특수문자를 포함해 8자 이상이어야 합니다.';
    return;
  }
  if (password.value !== passwordConfirm.value) {
    errorMessage.value = '비밀번호가 일치하지 않습니다.';
    return;
  }
  if (!app.signupDraft.phoneVerified) {
    errorMessage.value = '휴대폰 인증을 먼저 완료해주세요.';
    return;
  }

  loading.value = true;
  try {
    await signup({ name: app.signupDraft.name, phoneNumber: app.signupDraft.phoneNumber, password: password.value });
    app.completeSignup();
    app.markLoggedOut();
    await router.push('/login');
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, '회원가입에 실패했습니다.');
  } finally {
    loading.value = false;
  }
}
</script>
