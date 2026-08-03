import http from './http';
import type { ApiResponse } from './types';
import type {
  AssessmentQuestions,
  AssessmentResult,
  AssessmentSubmitRequest,
  HoldingBriefing,
  HoldingChat,
  HoldingChatRequest,
  LatestAssessment,
} from '@/types/aiCoach';

export const getAssessmentQuestions = () =>
  http.get<ApiResponse<AssessmentQuestions>>('/ai-coach/assessments/questions');

export const submitAssessment = (request: AssessmentSubmitRequest) =>
  http.post<ApiResponse<AssessmentResult>>('/ai-coach/assessments', request);

export const getLatestAssessment = () =>
  http.get<ApiResponse<LatestAssessment>>('/ai-coach/assessments/me/latest');

export const getHoldingBriefing = (stockCode: string) =>
  http.get<ApiResponse<HoldingBriefing>>(`/ai-coach/briefings/holdings/${encodeURIComponent(stockCode)}`);

export const askHoldingCoach = (stockCode: string, request: HoldingChatRequest) =>
  http.post<ApiResponse<HoldingChat>>(`/ai-coach/chat/holdings/${encodeURIComponent(stockCode)}`, request);
