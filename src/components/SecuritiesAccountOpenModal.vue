<template>
  <IonModal css-class="app-sheet" :is-open="isOpen" @did-dismiss="close">
    <IonHeader>
      <IonToolbar>
        <IonTitle>증권계좌 개설</IonTitle>
        <IonButtons slot="end"><IonButton :disabled="securitiesStore.createLoading" @click="close">닫기</IonButton></IonButtons>
      </IonToolbar>
    </IonHeader>
    <IonContent class="ion-padding">
      <p>주문에 사용할 숫자 4자리 증권계좌 비밀번호를 설정해주세요.</p>
      <div class="input-group mt-32">
        <label class="input-box">
          <input v-model="password" type="password" inputmode="numeric" maxlength="4" placeholder="증권계좌 비밀번호 4자리" />
        </label>
        <label class="input-box">
          <input v-model="passwordConfirm" type="password" inputmode="numeric" maxlength="4" placeholder="비밀번호 재입력" />
        </label>
      </div>
      <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
      <button class="primary-button mt-32" type="button" :disabled="securitiesStore.createLoading" @click="submit">
        {{ securitiesStore.createLoading ? '개설 중...' : '증권계좌 개설' }}
      </button>
    </IonContent>
  </IonModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { IonButton, IonButtons, IonContent, IonHeader, IonModal, IonTitle, IonToolbar } from '@ionic/vue';
import { useSecuritiesStore } from '@/stores/securitiesStore';

const props = defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ close: []; created: [] }>();
const securitiesStore = useSecuritiesStore();
const password = ref('');
const passwordConfirm = ref('');
const errorMessage = ref('');

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    password.value = '';
    passwordConfirm.value = '';
    errorMessage.value = '';
    securitiesStore.errorMessage = null;
  }
});

function close() {
  if (!securitiesStore.createLoading) emit('close');
}

async function submit() {
  errorMessage.value = '';
  if (!/^\d{4}$/.test(password.value)) {
    errorMessage.value = '증권계좌 비밀번호는 숫자 4자리로 입력해주세요.';
    return;
  }
  if (password.value !== passwordConfirm.value) {
    errorMessage.value = '증권계좌 비밀번호가 일치하지 않습니다.';
    return;
  }
  try {
    await securitiesStore.createSecuritiesAccount(password.value);
    password.value = '';
    passwordConfirm.value = '';
    emit('created');
  } catch {
    password.value = '';
    passwordConfirm.value = '';
    errorMessage.value = securitiesStore.errorMessage || '증권계좌 개설에 실패했습니다.';
  }
}
</script>
