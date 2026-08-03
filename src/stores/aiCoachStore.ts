import { defineStore } from 'pinia';
import {
  askHoldingCoach,
  getAssessmentQuestions,
  getHoldingBriefing,
  getLatestAssessment,
  submitAssessment,
} from '@/api/aiCoachApi';
import type { ApiErrorResponse } from '@/api/types';
import type { AssessmentQuestions, AssessmentResult, HoldingBriefing, HoldingChat, LatestAssessment } from '@/types/aiCoach';

function asApiError(error: unknown): Partial<ApiErrorResponse> {
  return error && typeof error === 'object' ? error as Partial<ApiErrorResponse> : {};
}

const errorMessages: Record<string, string> = {
  ASSESSMENT_ANSWERS_INCOMPLETE: '모든 진단 문항에 답해주세요.',
  ASSESSMENT_ANSWER_INVALID: '선택한 답안을 다시 확인해주세요.',
  ASSESSMENT_RESULT_NOT_FOUND: '아직 완료한 투자 이해도 진단이 없습니다.',
  ASSESSMENT_REQUIRED: 'AI 코치를 사용하려면 투자 이해도 진단을 먼저 완료해주세요.',
  HOLDING_NOT_FOUND: '현재 보유 중인 종목이 아닙니다.',
  BRIEFING_PRODUCT_NOT_SUPPORTED: '이 종목은 아직 AI 브리핑을 지원하지 않습니다.',
  OPEN_DART_DATA_NOT_FOUND: '브리핑에 필요한 공시 자료가 없습니다.',
  GEMINI_SERVICE_UNAVAILABLE: 'AI 서비스가 일시적으로 응답하지 않습니다.',
  DAILY_CHAT_LIMIT_EXCEEDED: '오늘 사용할 수 있는 AI 질문 횟수를 모두 사용했습니다.',
  CHAT_QUESTION_TOO_LONG: '질문이 너무 깁니다. 조금 짧게 입력해주세요.',
};

export const useAiCoachStore = defineStore('aiCoach', {
  state: () => ({
    questions: null as AssessmentQuestions | null,
    latestAssessment: null as LatestAssessment | null,
    assessmentResult: null as AssessmentResult | null,
    briefing: null as HoldingBriefing | null,
    chatHistory: [] as { question: string; response: HoldingChat }[],
    loading: false,
    submitting: false,
    errorMessage: null as string | null,
  }),

  actions: {
    getErrorMessage(error: unknown, fallback: string): string {
      const apiError = asApiError(error);
      if (apiError.code && errorMessages[apiError.code]) return errorMessages[apiError.code];
      return apiError.message || fallback;
    },
    async fetchQuestions() {
      this.loading = true; this.errorMessage = null;
      try { const response = await getAssessmentQuestions(); this.questions = response.data.data; return this.questions; }
      catch (error) { this.errorMessage = this.getErrorMessage(error, '진단 문항을 불러오지 못했습니다.'); throw error; }
      finally { this.loading = false; }
    },
    async fetchLatestAssessment() {
      try { const response = await getLatestAssessment(); this.latestAssessment = response.data.data; return this.latestAssessment; }
      catch (error) {
        if (asApiError(error).code === 'ASSESSMENT_RESULT_NOT_FOUND' || asApiError(error).httpStatus === 404) return null;
        throw error;
      }
    },
    async submit(version: string, answers: Record<number, number>) {
      this.submitting = true; this.errorMessage = null;
      try {
        const response = await submitAssessment({ version, answers: Object.entries(answers).map(([questionId, selectedOptionId]) => ({ questionId: Number(questionId), selectedOptionId })) });
        this.assessmentResult = response.data.data;
        this.latestAssessment = {
          attemptId: response.data.data.attemptId, version: response.data.data.version,
          totalScore: response.data.data.totalScore, categoryScores: response.data.data.categoryScores,
          investmentLevel: response.data.data.investmentLevel, diagnosedAt: response.data.data.completedAt,
        };
        return this.assessmentResult;
      } catch (error) { this.errorMessage = this.getErrorMessage(error, '진단 제출에 실패했습니다.'); throw error; }
      finally { this.submitting = false; }
    },
    async fetchBriefing(stockCode: string) {
      this.loading = true; this.errorMessage = null; this.briefing = null; this.chatHistory = [];
      try { const response = await getHoldingBriefing(stockCode); this.briefing = response.data.data; return this.briefing; }
      catch (error) { this.errorMessage = this.getErrorMessage(error, 'AI 브리핑을 불러오지 못했습니다.'); throw error; }
      finally { this.loading = false; }
    },
    async ask(stockCode: string, question: string) {
      this.submitting = true; this.errorMessage = null;
      try { const response = await askHoldingCoach(stockCode, { question }); this.chatHistory.push({ question, response: response.data.data }); return response.data.data; }
      catch (error) { this.errorMessage = this.getErrorMessage(error, 'AI 답변을 받지 못했습니다.'); throw error; }
      finally { this.submitting = false; }
    },
    clear() {
      this.questions = null; this.latestAssessment = null; this.assessmentResult = null;
      this.briefing = null; this.chatHistory = []; this.loading = false; this.submitting = false; this.errorMessage = null;
    },
  },
});
