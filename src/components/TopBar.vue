<template>
  <div class="top-bar">
    <button class="back-button" type="button" aria-label="뒤로가기" @click="goBack">
      {{ showBack ? '‹' : '' }}
    </button>
    <strong class="top-bar-title">{{ title }}</strong>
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
.top-bar-title {
  font-size: 15px;
}
</style>
