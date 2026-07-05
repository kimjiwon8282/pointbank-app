<template>
  <IonModal :is-open="isOpen" @did-dismiss="close">
    <IonHeader>
      <IonToolbar>
        <IonTitle>포인트 송금</IonTitle>
        <IonButtons slot="end">
          <IonButton :disabled="accountStore.transferring" @click="close">취소</IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
    <IonContent class="ion-padding">
      <div class="transfer-modal-content">
        <div class="transfer-balance">
          <span>현재 잔액</span>
          <strong>{{ balance.toLocaleString() }} P</strong>
        </div>

        <div class="transfer-point-notice">
          <strong>PointBank 포인트 송금</strong>
          <p>다른 사용자 계좌로 프로젝트 포인트를 보냅니다. 실제 금융 거래가 아닙니다.</p>
        </div>

        <IonInput v-model="toAccountNumber" label="받는 계좌번호" label-placement="stacked" fill="outline"
          type="text" inputmode="numeric" :maxlength="12" placeholder="숫자 12자리" />
        <IonInput v-model="amountInput" label="송금 금액" label-placement="stacked" fill="outline"
          type="number" inputmode="numeric" min="1" max="1000000" placeholder="1~1,000,000" />
        <IonInput v-model="accountPassword" label="계좌 비밀번호" label-placement="stacked" fill="outline"
          type="password" inputmode="numeric" :maxlength="4" placeholder="숫자 4자리" />

        <p class="transfer-confirm-guide">계좌번호와 금액을 확인한 후 송금해주세요.</p>
        <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
        <button class="primary-button" type="button" :disabled="accountStore.transferring" @click="submit">
          {{ accountStore.transferring ? '송금 처리 중...' : '송금하기' }}
        </button>
      </div>
    </IonContent>
  </IonModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { IonButton, IonButtons, IonContent, IonHeader, IonInput, IonModal, IonTitle, IonToolbar } from '@ionic/vue';
import { useAccountStore } from '@/stores/accountStore';

const props = defineProps<{
  isOpen: boolean;
  accountNumber: string;
  balance: number;
}>();
const emit = defineEmits<{ close: []; transferred: [] }>();
const accountStore = useAccountStore();
const toAccountNumber = ref('');
const amountInput = ref('');
const accountPassword = ref('');
const errorMessage = ref('');

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    toAccountNumber.value = '';
    amountInput.value = '';
    accountPassword.value = '';
    errorMessage.value = '';
    accountStore.transferErrorMessage = null;
  }
});

function close() {
  if (!accountStore.transferring) emit('close');
}

async function submit() {
  if (accountStore.transferring) return;
  errorMessage.value = '';
  const receiver = String(toAccountNumber.value).trim();
  const rawAmount = String(amountInput.value).trim();
  const password = String(accountPassword.value);
  const amount = Number(rawAmount);

  if (!/^\d{12}$/.test(receiver)) {
    errorMessage.value = '받는 계좌번호를 숫자 12자리로 입력해주세요.';
    return;
  }
  if (receiver === props.accountNumber) {
    errorMessage.value = '내 계좌로는 송금할 수 없습니다.';
    return;
  }
  if (!/^\d+$/.test(rawAmount) || !Number.isInteger(amount) || amount < 1 || amount > 1_000_000) {
    errorMessage.value = '송금 금액은 1P 이상 1,000,000P 이하의 숫자로 입력해주세요.';
    return;
  }
  if (amount > props.balance) {
    errorMessage.value = '잔액이 부족합니다.';
    return;
  }
  if (!/^\d{4}$/.test(password)) {
    errorMessage.value = '계좌 비밀번호를 숫자 4자리로 입력해주세요.';
    return;
  }

  try {
    await accountStore.transferPoint({ toAccountNumber: receiver, amount, accountPassword: password });
    emit('transferred');
  } catch {
    errorMessage.value = accountStore.transferErrorMessage || '송금 중 오류가 발생했습니다.';
  }
}
</script>
