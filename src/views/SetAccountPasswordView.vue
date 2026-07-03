<template>
  <section class="screen">
    <TopBar back-to="/account/id-check" />
    <div class="screen-body">
      <h1 class="page-title">계좌 비밀번호 설정</h1>
      <p class="page-subtitle">송금이나 계좌 확인에 사용할 4자리 비밀번호를 설정해주세요.</p>

      <div class="input-group mt-32">
        <label class="input-box">
          <input v-model="password" type="password" inputmode="numeric" maxlength="4" placeholder="계좌 비밀번호 4자리" />
        </label>
        <label class="input-box">
          <input v-model="passwordConfirm" type="password" inputmode="numeric" maxlength="4" placeholder="계좌 비밀번호 재입력" />
        </label>
      </div>

      <div class="info-card">
        <strong>간편 비밀번호와 달라요</strong>
        <p>간편 비밀번호 6자리는 로그인용이고, 계좌 비밀번호 4자리는 계좌 확인이나 송금 단계에서 사용하는 값입니다.</p>
      </div>

      <div v-if="message" class="toast">{{ message }}</div>
    </div>

    <div class="screen-footer">
      <button class="primary-button" type="button" @click="complete">설정 완료</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';

const router = useRouter();
const password = ref('');
const passwordConfirm = ref('');
const message = ref('');

function complete() {
  if (!/^\d{4}$/.test(password.value)) {
    message.value = '계좌 비밀번호는 숫자 4자리로 입력해주세요.';
    return;
  }

  if (password.value !== passwordConfirm.value) {
    message.value = '계좌 비밀번호가 일치하지 않습니다.';
    return;
  }

  router.push('/account/complete');
}
</script>
