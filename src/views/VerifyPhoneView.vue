<template>
  <section class="screen">
    <TopBar back-to="/signup" />
    <div class="screen-body">
      <h1 class="page-title">휴대폰 본인확인</h1>
      <p class="page-subtitle">{{ app.signupDraft.phoneNumber }} 번호로 전송된 인증번호를 입력해주세요.</p>

      <div class="verify-code-box">Mock 인증번호<br /><strong>123456</strong></div>
      <div class="input-group mt-24">
        <label class="input-box"><input v-model="code" type="tel" maxlength="6" placeholder="인증번호 6자리" /></label>
      </div>
      <div v-if="successMessage" class="toast">{{ successMessage }}</div>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" :disabled="loading" @click="verify">
        {{ loading ? '확인 중...' : '인증 확인' }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAppStore } from '@/stores/appStore';
import { confirmPhoneVerification } from '@/api/authApi';
import { getApiErrorMessage } from '@/api/errors';

const router = useRouter();
const app = useAppStore();
const code = ref('');
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('인증번호가 전송되었습니다.');

async function verify() {
  errorMessage.value = '';
  if (!/^\d{6}$/.test(code.value)) {
    errorMessage.value = '인증번호 6자리를 입력해주세요.';
    return;
  }

  loading.value = true;
  try {
    await confirmPhoneVerification(app.signupDraft.phoneNumber, code.value);
    app.updateSignupDraft({ phoneVerified: true });
    await router.push('/set-password');
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, '인증번호 확인에 실패했습니다.');
  } finally {
    loading.value = false;
  }
}
</script>
