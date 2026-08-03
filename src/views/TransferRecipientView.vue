<template>
  <section class="screen">
    <TopBar back-to="/home" />
    <div class="screen-body">
      <h1 class="page-title">어디로 보낼까요?</h1>
      <p class="page-subtitle">받는 PointBank 계좌번호를 입력해주세요.</p>

      <h2 class="section-title">직접 입력</h2>
      <div class="input-group">
        <label class="input-box">
          <select v-model="bankName" aria-label="은행 선택" disabled>
            <option value="PointBank">PointBank</option>
          </select>
        </label>
        <label class="input-box">
          <input v-model="accountNumber" type="text" inputmode="numeric" placeholder="계좌번호 입력" />
        </label>
        <label class="input-box">
          <input v-model="recipientName" type="text" placeholder="받는 사람 이름" />
        </label>
      </div>
      <div v-if="message" class="toast">{{ message }}</div>
    </div>

    <div class="screen-footer account-actions">
      <button class="primary-button" type="button" @click="next">다음</button>
      <button class="ghost-button" type="button" @click="router.push('/home')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { maskName, useAppStore } from '@/stores/appStore';
import { useAccountStore } from '@/stores/accountStore';

const router = useRouter();
const app = useAppStore();
const accountStore = useAccountStore();
const bankName = ref('PointBank');
const accountNumber = ref('');
const recipientName = ref('');
const message = ref('');

onMounted(async () => {
  app.resetTransferDraft();
  if (!accountStore.loaded) {
    try { await accountStore.fetchMyAccount(); } catch { /* Store exposes the error. */ }
  }
  if (!accountStore.account) await router.replace('/home');
});

function next() {
  const normalizedAccountNumber = accountNumber.value.replace(/\D/g, '');
  if (!/^\d{12}$/.test(normalizedAccountNumber) || !recipientName.value.trim()) {
    message.value = '12자리 계좌번호와 받는 사람 이름을 입력해주세요.';
    return;
  }
  if (normalizedAccountNumber === accountStore.account?.accountNumber.replace(/\D/g, '')) {
    message.value = '내 계좌로는 송금할 수 없습니다.';
    return;
  }

  app.updateTransferDraft({
    recipientName: recipientName.value.trim(),
    maskedName: maskName(recipientName.value.trim()),
    bankName: bankName.value,
    accountNumber: normalizedAccountNumber,
  });
  router.push('/transfer/amount');
}
</script>
