<template>
  <section class="screen">
    <TopBar title="투자 이해도 진단" back-to="/home" />
    <div class="screen-body">
      <template v-if="aiCoachStore.assessmentResult">
        <span class="badge">{{ levelLabel(aiCoachStore.assessmentResult.investmentLevel) }}</span>
        <h1 class="page-title">{{ aiCoachStore.assessmentResult.totalScore }}점</h1>
        <p class="page-subtitle">총 {{ aiCoachStore.assessmentResult.totalQuestions }}문항 진단을 완료했습니다.</p>
        <div class="status-list">
          <div class="status-item"><span>금융 기초</span><strong>{{ aiCoachStore.assessmentResult.categoryScores.financialBasics }}점</strong></div>
          <div class="status-item"><span>주식 거래</span><strong>{{ aiCoachStore.assessmentResult.categoryScores.stockTrading }}점</strong></div>
          <div class="status-item"><span>기업 분석</span><strong>{{ aiCoachStore.assessmentResult.categoryScores.companyAnalysis }}점</strong></div>
        </div>
        <button class="secondary-button mt-32" type="button" @click="restart">다시 진단하기</button>
      </template>

      <template v-else-if="aiCoachStore.questions">
        <h1 class="page-title">{{ aiCoachStore.questions.title }}</h1>
        <p v-if="aiCoachStore.latestAssessment" class="page-subtitle">
          최근 결과: {{ levelLabel(aiCoachStore.latestAssessment.investmentLevel) }} · {{ aiCoachStore.latestAssessment.totalScore }}점
        </p>
        <div v-for="(question, index) in aiCoachStore.questions.questions" :key="question.questionId" class="info-card assessment-question">
          <strong>{{ index + 1 }}. {{ question.text }}</strong>
          <label v-for="option in question.options" :key="option.optionId" class="term-row">
            <input v-model="answers[question.questionId]" type="radio" :name="`question-${question.questionId}`" :value="option.optionId" />
            <span>{{ option.text }}</span>
          </label>
        </div>
        <div v-if="aiCoachStore.errorMessage" class="toast">{{ aiCoachStore.errorMessage }}</div>
        <button class="primary-button mt-32" type="button" :disabled="aiCoachStore.submitting" @click="submit">
          {{ aiCoachStore.submitting ? '채점 중...' : '진단 제출' }}
        </button>
      </template>
      <div v-else-if="aiCoachStore.loading" class="info-card">진단 문항을 불러오고 있습니다.</div>
      <div v-else-if="aiCoachStore.errorMessage" class="toast">{{ aiCoachStore.errorMessage }}</div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import TopBar from '@/components/TopBar.vue';
import { useAiCoachStore } from '@/stores/aiCoachStore';
import type { InvestmentLevel } from '@/types/aiCoach';

const aiCoachStore = useAiCoachStore();
const answers = reactive<Record<number, number>>({});
onMounted(async () => {
  aiCoachStore.assessmentResult = null;
  await Promise.all([aiCoachStore.fetchLatestAssessment().catch(() => null), aiCoachStore.fetchQuestions().catch(() => null)]);
});

async function submit() {
  if (!aiCoachStore.questions) return;
  if (Object.keys(answers).length !== aiCoachStore.questions.totalQuestions) {
    aiCoachStore.errorMessage = '모든 진단 문항에 답해주세요.';
    return;
  }
  try { await aiCoachStore.submit(aiCoachStore.questions.version, answers); } catch { /* Store exposes the error. */ }
}

function restart() {
  aiCoachStore.assessmentResult = null;
  Object.keys(answers).forEach((key) => delete answers[Number(key)]);
}

function levelLabel(level: InvestmentLevel) {
  return { BEGINNER: '초급', INTERMEDIATE: '중급', ADVANCED: '고급' }[level];
}
</script>
