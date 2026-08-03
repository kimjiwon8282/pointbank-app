<template>
  <IonModal css-class="app-sheet" :is-open="isOpen" @did-dismiss="close">
    <IonHeader>
      <IonToolbar>
        <IonTitle>{{ side === 'BUY' ? '주식 매수' : '주식 매도' }}</IonTitle>
        <IonButtons slot="end"><IonButton :disabled="securitiesStore.orderLoading" @click="close">닫기</IonButton></IonButtons>
      </IonToolbar>
    </IonHeader>
    <IonContent class="ion-padding">
      <div class="account-card">
        <span class="badge">{{ stockCode }}</span>
        <h2>{{ stockName }}</h2>
        <strong>{{ currentPrice.toLocaleString() }}원</strong>
      </div>
      <div class="input-group mt-32">
        <label class="input-box"><input v-model="quantityInput" type="text" inputmode="numeric" placeholder="주문 수량" /></label>
        <label class="input-box"><input v-model="password" type="password" inputmode="numeric" maxlength="4" placeholder="증권계좌 비밀번호 4자리" /></label>
      </div>
      <div class="status-list">
        <div class="status-item"><span>예상 주문금액</span><strong>{{ expectedAmount.toLocaleString() }}원</strong></div>
      </div>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
      <button class="primary-button mt-32" type="button" :disabled="securitiesStore.orderLoading" @click="submit">
        {{ securitiesStore.orderLoading ? '주문 접수 중...' : `${side === 'BUY' ? '매수' : '매도'} 주문` }}
      </button>
    </IonContent>
  </IonModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { IonButton, IonButtons, IonContent, IonHeader, IonModal, IonTitle, IonToolbar } from '@ionic/vue';
import { useSecuritiesStore } from '@/stores/securitiesStore';

const props = defineProps<{ isOpen: boolean; side: 'BUY' | 'SELL'; stockCode: string; stockName: string; currentPrice: number }>();
const emit = defineEmits<{ close: []; ordered: [] }>();
const securitiesStore = useSecuritiesStore();
const quantityInput = ref('');
const password = ref('');
const errorMessage = ref('');
const expectedAmount = computed(() => (Number(quantityInput.value) || 0) * props.currentPrice);

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    quantityInput.value = '';
    password.value = '';
    errorMessage.value = '';
    securitiesStore.orderErrorMessage = null;
  }
});

function close() {
  if (!securitiesStore.orderLoading) emit('close');
}

async function submit() {
  errorMessage.value = '';
  const quantity = Number(quantityInput.value);
  if (!/^\d+$/.test(quantityInput.value) || !Number.isSafeInteger(quantity) || quantity < 1) {
    errorMessage.value = '주문 수량은 1주 이상의 정수로 입력해주세요.';
    return;
  }
  if (!/^\d{4}$/.test(password.value)) {
    errorMessage.value = '증권계좌 비밀번호를 숫자 4자리로 입력해주세요.';
    return;
  }
  try {
    await securitiesStore.placeOrder(props.side, props.stockCode, quantity, password.value);
    password.value = '';
    emit('ordered');
  } catch {
    password.value = '';
    errorMessage.value = securitiesStore.orderErrorMessage || '주문 접수에 실패했습니다.';
  }
}
</script>
