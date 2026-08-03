<template>
  <IonModal css-class="app-sheet" :is-open="isOpen" @did-dismiss="close">
    <IonHeader>
      <IonToolbar>
        <IonTitle>예수금 충전</IonTitle>
        <IonButtons slot="end">
          <IonButton :disabled="securitiesStore.depositLoading" @click="close">닫기</IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
    <IonContent class="ion-padding">
      <div class="deposit-content">
        <IonInput v-model="amountInput" label="충전 금액" label-placement="stacked" fill="outline"
          type="number" inputmode="numeric" min="1" placeholder="충전할 금액" />
        <IonInput v-model="accountPassword" label="대표계좌 비밀번호" label-placement="stacked" fill="outline"
          type="password" inputmode="numeric" :maxlength="4" placeholder="숫자 4자리" />

        <div class="deposit-presets">
          <button v-for="preset in presets" :key="preset" class="ghost-button" type="button"
            :disabled="securitiesStore.depositLoading" @click="amountInput = String(preset)">
            {{ formatPoint(preset) }}
          </button>
        </div>

        <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
        <button class="primary-button" type="button" :disabled="securitiesStore.depositLoading" @click="submit">
          {{ securitiesStore.depositLoading ? '충전 중...' : '예수금 충전' }}
        </button>
      </div>
    </IonContent>
  </IonModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { IonButton, IonButtons, IonContent, IonHeader, IonInput, IonModal, IonTitle, IonToolbar } from '@ionic/vue';
import { useSecuritiesStore } from '@/stores/securitiesStore';

const props = defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ close: []; deposited: [amount: number] }>();
const securitiesStore = useSecuritiesStore();
const presets = [10_000, 30_000, 50_000, 100_000];
const amountInput = ref('');
const accountPassword = ref('');
const errorMessage = ref('');

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    amountInput.value = '';
    accountPassword.value = '';
    errorMessage.value = '';
    securitiesStore.depositErrorMessage = null;
  }
});

function formatPoint(amount: number) {
  return `${amount.toLocaleString()}P`;
}

function close() {
  if (!securitiesStore.depositLoading) emit('close');
}

async function submit() {
  if (securitiesStore.depositLoading) return;
  errorMessage.value = '';
  const rawAmount = String(amountInput.value).trim();
  const amount = Number(rawAmount);
  const password = String(accountPassword.value);

  if (!rawAmount) {
    errorMessage.value = '충전 금액을 입력해주세요.';
    return;
  }
  if (!/^\d+$/.test(rawAmount) || !Number.isInteger(amount) || amount < 1) {
    errorMessage.value = '충전 금액은 1P 이상 숫자로 입력해주세요.';
    return;
  }
  if (!password) {
    errorMessage.value = '대표계좌 비밀번호를 입력해주세요.';
    return;
  }
  if (!/^\d{4}$/.test(password)) {
    errorMessage.value = '대표계좌 비밀번호는 숫자 4자리로 입력해주세요.';
    return;
  }

  try {
    await securitiesStore.depositCash(amount, password);
    accountPassword.value = '';
    amountInput.value = '';
    emit('deposited', amount);
  } catch {
    accountPassword.value = '';
    errorMessage.value = securitiesStore.depositErrorMessage || '예수금 충전에 실패했습니다.';
  }
}
</script>
