<template>
  <section class="screen">
    <TopBar title="AI 투자 코치" back-to="/home" />
    <div class="screen-body">
      <h1 class="page-title">보유종목 AI 코치</h1>
      <p class="page-subtitle">보유종목의 공시와 재무정보를 이해하기 쉽게 설명합니다.</p>

      <label class="input-box mt-32">
        <select v-model="stockCode" aria-label="보유종목 선택" @change="loadBriefing">
          <option value="">보유종목 선택</option>
          <option v-for="holding in securitiesStore.holdings?.holdings || []" :key="holding.stockCode" :value="holding.stockCode">
            {{ holding.stockName }} ({{ holding.stockCode }})
          </option>
        </select>
      </label>

      <div v-if="aiCoachStore.loading" class="info-card">AI 브리핑을 만들고 있습니다.</div>
      <div v-if="aiCoachStore.errorMessage" class="toast">{{ aiCoachStore.errorMessage }}</div>

      <template v-if="aiCoachStore.briefing">
        <span class="badge">{{ aiCoachStore.briefing.investmentLevel }}</span>
        <h2 class="section-title">{{ aiCoachStore.briefing.stockName }} 브리핑</h2>
        <div class="info-card"><strong>요약</strong><p>{{ aiCoachStore.briefing.briefing.summary }}</p></div>
        <div class="info-card"><strong>재무 설명</strong><p>{{ aiCoachStore.briefing.briefing.financialExplanation }}</p></div>
        <div class="status-list">
          <div v-for="point in aiCoachStore.briefing.briefing.keyPoints" :key="point" class="status-item"><span>핵심</span><strong>{{ point }}</strong></div>
          <div v-for="caution in aiCoachStore.briefing.briefing.cautions" :key="caution" class="status-item"><span>주의</span><strong>{{ caution }}</strong></div>
        </div>

        <h2 class="section-title">AI에게 질문하기</h2>
        <div v-for="chat in aiCoachStore.chatHistory" :key="`${chat.question}-${chat.response.resetsAt}`" class="info-card">
          <strong>Q. {{ chat.question }}</strong><p>{{ chat.response.answer }}</p>
          <small>오늘 남은 질문 {{ chat.response.remainingQuestions }} / {{ chat.response.dailyLimit }}</small>
        </div>
        <label class="input-box"><textarea v-model="question" rows="4" placeholder="보유종목에 관해 궁금한 내용을 입력하세요."></textarea></label>
        <button class="primary-button" type="button" :disabled="aiCoachStore.submitting" @click="ask">
          {{ aiCoachStore.submitting ? '답변 생성 중...' : '질문하기' }}
        </button>
      </template>
      <div v-else-if="securitiesStore.holdings && securitiesStore.holdings.holdings.length === 0" class="info-card">AI 코치는 현재 보유 중인 종목에 사용할 수 있습니다.</div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import TopBar from '@/components/TopBar.vue';
import { useAiCoachStore } from '@/stores/aiCoachStore';
import { useSecuritiesStore } from '@/stores/securitiesStore';

const aiCoachStore = useAiCoachStore();
const securitiesStore = useSecuritiesStore();
const stockCode = ref('');
const question = ref('');

onMounted(async () => {
  await aiCoachStore.fetchLatestAssessment().catch(() => null);
  if (!aiCoachStore.latestAssessment) {
    aiCoachStore.errorMessage = 'AI 코치를 사용하려면 투자 이해도 진단을 먼저 완료해주세요.';
    return;
  }
  try { await securitiesStore.fetchHoldings(); } catch (error) { aiCoachStore.errorMessage = securitiesStore.getErrorMessage(error, '보유종목을 불러오지 못했습니다.'); }
});

async function loadBriefing() {
  if (!stockCode.value) return;
  try { await aiCoachStore.fetchBriefing(stockCode.value); } catch { /* Store exposes the error. */ }
}

async function ask() {
  const value = question.value.trim();
  if (!stockCode.value || !value) { aiCoachStore.errorMessage = '질문을 입력해주세요.'; return; }
  try { await aiCoachStore.ask(stockCode.value, value); question.value = ''; } catch { /* Store exposes the error. */ }
}
</script>
