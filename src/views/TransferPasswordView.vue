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
      <button class="primary-button" type="button" @click="confirm">확인</button>
      <button class="ghost-button" type="button" @click="router.push('/transfer/confirm')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';

const router = useRouter();
const accountPassword = ref('');
const message = ref('');

function confirm() {
  if (!/^\d{4}$/.test(accountPassword.value)) {
    message.value = '계좌 비밀번호 4자리를 숫자로 입력해주세요.';
    return;
  }

  router.push('/transfer/result');
}
</script>
