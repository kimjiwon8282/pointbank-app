<template>
  <IonModal :is-open="isOpen" @did-dismiss="close">
    <IonHeader>
      <IonToolbar>
        <IonTitle>개발용 포인트 충전</IonTitle>
        <IonButtons slot="end">
          <IonButton :disabled="accountStore.loading" @click="close">닫기</IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
    <IonContent class="ion-padding">
      <div class="deposit-content">
        <div class="dev-notice">
          <strong>개발용 · 송금 테스트 전용</strong>
          <p>실제 결제 또는 입금 기능이 아닙니다.</p>
        </div>

        <IonInput v-model="amountInput" label="충전 금액" label-placement="stacked" fill="outline"
          type="number" inputmode="numeric" min="1" max="1000000" placeholder="1~1,000,000" />

        <div class="deposit-presets">
          <button v-for="preset in presets" :key="preset" class="ghost-button" type="button"
            :disabled="accountStore.loading" @click="amountInput = String(preset)">
            {{ preset.toLocaleString() }}P
          </button>
        </div>

        <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
        <button class="secondary-button" type="button" :disabled="accountStore.loading" @click="submit">
          {{ accountStore.loading ? '충전 중...' : '개발용 포인트 충전' }}
        </button>
      </div>
    </IonContent>
  </IonModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { IonButton, IonButtons, IonContent, IonHeader, IonInput, IonModal, IonTitle, IonToolbar } from '@ionic/vue';
import { useAccountStore } from '@/stores/accountStore';

const props = defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ close: []; deposited: [amount: number] }>();
const accountStore = useAccountStore();
const presets = [10_000, 50_000, 100_000, 500_000];
const amountInput = ref('');
const errorMessage = ref('');

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    amountInput.value = '';
    errorMessage.value = '';
    accountStore.errorMessage = null;
  }
});

function close() {
  if (!accountStore.loading) emit('close');
}

async function submit() {
  errorMessage.value = '';
  const rawAmount = String(amountInput.value).trim();
  const amount = Number(rawAmount);
  if (!/^\d+$/.test(rawAmount) || !Number.isInteger(amount) || amount < 1 || amount > 1_000_000) {
    errorMessage.value = '1P 이상 1,000,000P 이하의 숫자를 입력해주세요.';
    return;
  }
  try {
    await accountStore.deposit(amount);
    emit('deposited', amount);
  } catch {
    errorMessage.value = accountStore.errorMessage || '개발용 포인트 충전에 실패했습니다.';
  }
}
</script>
