<template>
  <section class="screen">
    <TopBar back-to="/home" />
    <div class="screen-body">
      <h1 class="page-title">어디로 보낼까요?</h1>
      <p class="page-subtitle">최근 보낸 계좌를 선택하거나 직접 입력해주세요.</p>

      <h2 class="section-title">최근 보낸 계좌</h2>
      <div class="recipient-list">
        <button
          v-for="recipient in recentRecipients"
          :key="recipient.accountNumber"
          class="recipient-card"
          type="button"
          @click="selectRecipient(recipient)"
        >
          <strong>{{ recipient.maskedName }}</strong>
          <span>{{ recipient.bankName }} {{ recipient.accountNumber }}</span>
        </button>
      </div>

      <h2 class="section-title">직접 입력</h2>
      <div class="input-group">
        <label class="input-box">
          <select v-model="bankName" aria-label="은행 선택">
            <option value="PointBank">PointBank</option>
            <option value="국민은행">국민은행</option>
            <option value="신한은행">신한은행</option>
            <option value="하나은행">하나은행</option>
            <option value="우리은행">우리은행</option>
            <option value="농협은행">농협은행</option>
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

interface Recipient {
  recipientName: string;
  maskedName: string;
  bankName: string;
  accountNumber: string;
}

const recentRecipients: Recipient[] = [
  { recipientName: '김지원', maskedName: '김*원', bankName: 'PointBank', accountNumber: '123-***-789012' },
  { recipientName: '박서현', maskedName: '박*현', bankName: 'PointBank', accountNumber: '456-***-123456' },
];

const router = useRouter();
const app = useAppStore();
const bankName = ref('PointBank');
const accountNumber = ref('');
const recipientName = ref('');
const message = ref('');

onMounted(() => app.resetTransferDraft());

function selectRecipient(recipient: Recipient) {
  app.updateTransferDraft(recipient);
  router.push('/transfer/amount');
}

function next() {
  if (!accountNumber.value || !recipientName.value) {
    message.value = '계좌번호와 받는 사람 이름을 입력해주세요.';
    return;
  }

  app.updateTransferDraft({
    recipientName: recipientName.value,
    maskedName: maskName(recipientName.value),
    bankName: bankName.value,
    accountNumber: accountNumber.value,
  });
  router.push('/transfer/amount');
}
</script>
