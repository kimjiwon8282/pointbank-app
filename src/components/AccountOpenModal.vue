<template>
  <IonModal :is-open="isOpen" @did-dismiss="close">
    <IonHeader>
      <IonToolbar>
        <IonTitle>대표 계좌 개설</IonTitle>
        <IonButtons slot="end">
          <IonButton :disabled="accountStore.loading" @click="close">닫기</IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
    <IonContent class="ion-padding">
      <div class="account-open-content">
        <p class="page-subtitle">계좌에서 사용할 숫자 4자리 비밀번호를 설정해주세요.</p>
        <IonInput v-model="accountPassword" label="계좌 비밀번호" label-placement="stacked" fill="outline"
          type="password" inputmode="numeric" :maxlength="4" placeholder="숫자 4자리" />
        <IonInput v-model="accountPasswordConfirm" label="계좌 비밀번호 확인" label-placement="stacked" fill="outline"
          type="password" inputmode="numeric" :maxlength="4" placeholder="비밀번호 다시 입력" />
        <div v-if="errorMessage" class="toast">{{ errorMessage }}</div>
        <button class="primary-button" type="button" :disabled="accountStore.loading" @click="submit">
          {{ accountStore.loading ? '계좌 개설 중...' : '대표 계좌 개설하기' }}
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
const emit = defineEmits<{ close: []; created: [] }>();
const accountStore = useAccountStore();
const accountPassword = ref('');
const accountPasswordConfirm = ref('');
const errorMessage = ref('');

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    accountPassword.value = '';
    accountPasswordConfirm.value = '';
    errorMessage.value = '';
  }
});

function close() {
  if (!accountStore.loading) emit('close');
}

async function submit() {
  errorMessage.value = '';
  if (!/^\d{4}$/.test(accountPassword.value)) {
    errorMessage.value = '계좌 비밀번호는 숫자 4자리로 입력해주세요.';
    return;
  }
  if (accountPassword.value !== accountPasswordConfirm.value) {
    errorMessage.value = '계좌 비밀번호가 일치하지 않습니다.';
    return;
  }
  try {
    await accountStore.createAccount(accountPassword.value);
    emit('created');
  } catch {
    errorMessage.value = accountStore.errorMessage || '계좌 개설에 실패했습니다.';
  }
}
</script>
