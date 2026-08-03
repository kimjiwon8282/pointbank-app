<template>
  <section class="screen">
    <TopBar back-to="/account/terms" />
    <div class="screen-body">
      <h1 class="page-title">신분증 확인</h1>
      <p class="page-subtitle">
        실제 신분증 촬영은 진행하지 않습니다.<br />와이어프레임에서는 Mock 인증으로 처리됩니다.
      </p>

      <div class="mock-id-card">
        <div class="mock-id-icon">ID</div>
        <strong>Mock 신분증 확인</strong>
        <p>카메라, OCR, 이미지 업로드 없이 확인 결과만 표시합니다.</p>
      </div>

      <div v-if="checked" class="status-list">
        <div class="status-item"><span>이름</span><strong>{{ authStore.member?.name || '회원' }}</strong></div>
        <div class="status-item"><span>생년월일</span><strong>199*-**-**</strong></div>
        <div class="status-item"><span>확인 상태</span><strong>완료</strong></div>
      </div>
    </div>

    <div class="screen-footer account-actions">
      <button v-if="!checked" class="primary-button" type="button" @click="checked = true">신분증 확인하기</button>
      <button v-else class="primary-button" type="button" @click="router.push('/account/password')">다음</button>
      <button class="ghost-button" type="button" @click="router.push('/account/terms')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter();
const authStore = useAuthStore();
const checked = ref(false);
</script>
