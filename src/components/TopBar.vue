<template>
  <div class="top-bar">
    <button class="back-button" type="button" aria-label="뒤로가기" @click="goBack">
      {{ showBack ? '‹' : '' }}
    </button>
    <button class="top-bar-home" type="button" aria-label="PointBank 홈으로 이동" @click="router.push('/home')">
      <span class="top-bar-logo">P</span>
      <strong v-if="title" class="top-bar-title">{{ title }}</strong>
    </button>
    <button class="text-button" type="button" @click="$emit('right')">
      {{ rightLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const props = withDefaults(defineProps<{
  title?: string;
  backTo?: string;
  rightLabel?: string;
}>(), {
  title: '',
  backTo: '',
  rightLabel: '',
});

defineEmits<{ right: [] }>();

const router = useRouter();
const showBack = !!props.backTo;

function goBack() {
  if (props.backTo) router.push(props.backTo);
}
</script>

<style scoped>
.top-bar-home {
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  background: transparent;
  color: var(--text);
}

.top-bar-logo {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #69a7ff, #2f74ed);
  color: #fff;
  font-size: 15px;
  font-weight: 900;
}

.top-bar-title {
  font-size: 15px;
}
</style>
