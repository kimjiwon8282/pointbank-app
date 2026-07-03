<template>
  <div>
    <div class="pin-dots">
      <span
        v-for="index in length"
        :key="index"
        :class="['pin-dot', { filled: index <= value.length }]"
      />
    </div>

    <div class="keypad">
      <button v-for="key in keys" :key="key" type="button" :disabled="disabled" @click="handleKey(key)">
        {{ key }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(defineProps<{
  length?: number;
  submitLabel?: string;
  disabled?: boolean;
}>(), {
  length: 6,
  submitLabel: '완료',
  disabled: false,
});

const emit = defineEmits<{ complete: [value: string] }>();
const value = ref('');

const keys = computed(() => ['1', '2', '3', '4', '5', '6', '7', '8', '9', '지움', '0', props.submitLabel]);

function handleKey(key: string) {
  if (/^\d$/.test(key)) {
    if (value.value.length < props.length) value.value += key;
    return;
  }

  if (key === '지움') {
    value.value = value.value.slice(0, -1);
    return;
  }

  emit('complete', value.value);
}
</script>
