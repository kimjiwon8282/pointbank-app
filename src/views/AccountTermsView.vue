<template>
  <section class="screen">
    <TopBar back-to="/account/intro" />
    <div class="screen-body">
      <h1 class="page-title">약관에<br />동의해주세요</h1>
      <p class="page-subtitle">모의 계좌 개설을 위해 필요한 항목만 확인합니다.</p>

      <div class="terms-list">
        <label v-for="term in terms" :key="term.id" class="term-row">
          <input v-model="checked" class="term-checkbox" type="checkbox" :value="term.id" />
          <span>{{ term.label }}</span>
        </label>
      </div>
    </div>

    <div class="screen-footer account-actions">
      <button class="primary-button" type="button" :disabled="!allChecked" @click="router.push('/account/id-check')">다음</button>
      <button class="ghost-button" type="button" @click="router.push('/account/intro')">뒤로가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';

const router = useRouter();
const terms = [
  { id: 'service', label: '서비스 이용약관 동의' },
  { id: 'privacy', label: '개인정보 수집 및 이용 동의' },
  { id: 'account', label: '모의 계좌 서비스 안내 확인' },
];
const checked = ref<string[]>([]);
const allChecked = computed(() => checked.value.length === terms.length);
</script>
