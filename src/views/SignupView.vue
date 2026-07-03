<template>
  <section class="screen">
    <TopBar back-to="/login" />
    <div class="screen-body">
      <h1 class="page-title">회원가입</h1>
      <p class="page-subtitle">본인 확인을 위해 이름과 휴대폰 번호를 입력해주세요.</p>

      <div class="input-group mt-32">
        <label class="input-box"><input v-model="name" type="text" placeholder="이름" /></label>
        <label class="input-box"><input v-model="phoneNumber" type="tel" placeholder="휴대폰 번호" /></label>
      </div>

      <div class="info-card">
        <strong>간편 비밀번호는 아직 설정하지 않습니다</strong>
        <p>회원가입 후 첫 로그인에 성공하면 간편 비밀번호 설정 화면으로 이동합니다.</p>
      </div>
      <div v-if="successMessage" class="toast">{{ successMessage }}</div>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" :disabled="loading" @click="next">
        {{ loading ? '요청 중...' : '다음' }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAppStore } from '@/stores/appStore';
import { requestPhoneVerification } from '@/api/authApi';
import { getApiErrorMessage } from '@/api/errors';

const router = useRouter();
const app = useAppStore();
const name = ref(app.signupDraft.name || '');
const phoneNumber = ref(app.signupDraft.phoneNumber || '');
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

async function next() {
  errorMessage.value = '';
  successMessage.value = '';
  if (!name.value.trim() || !/^01\d{8,9}$/.test(phoneNumber.value)) {
    errorMessage.value = '이름과 휴대폰 번호를 정확히 입력해주세요.';
    return;
  }

  loading.value = true;
  try {
    const response = await requestPhoneVerification(phoneNumber.value);
    app.updateSignupDraft({ name: name.value.trim(), phoneNumber: phoneNumber.value, phoneVerified: false });
    successMessage.value = response.data.message || '인증번호가 전송되었습니다.';
    await router.push('/verify-phone');
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, '휴대폰 인증 요청에 실패했습니다.');
  } finally {
    loading.value = false;
  }
}
</script>
