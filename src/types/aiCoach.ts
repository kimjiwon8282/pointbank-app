import type { components } from '@/api/generated/aiCoach';

type AiSchemas = components['schemas'];
type RequiredSchema<Name extends keyof AiSchemas> = Required<AiSchemas[Name]>;

export type InvestmentLevel = NonNullable<AiSchemas['LatestAssessmentResponse']['investmentLevel']>;
export type AssessmentAnswerRequest = AiSchemas['AssessmentAnswerRequest'];
export type AssessmentSubmitRequest = AiSchemas['AssessmentSubmitRequest'];
export type AssessmentOption = RequiredSchema<'AssessmentOptionResponse'>;
export type AssessmentQuestion = Omit<RequiredSchema<'AssessmentQuestionResponse'>, 'options'> & { options: AssessmentOption[] };
export type AssessmentQuestions = Omit<RequiredSchema<'AssessmentQuestionsResponse'>, 'questions'> & { questions: AssessmentQuestion[] };
export type AssessmentAnswerResult = RequiredSchema<'AssessmentAnswerResultResponse'>;
export type AssessmentResult = Omit<RequiredSchema<'AssessmentResultResponse'>, 'answers' | 'categoryScores'> & {
  answers: AssessmentAnswerResult[];
  categoryScores: RequiredSchema<'CategoryScoresResponse'>;
};
export type LatestAssessment = Omit<RequiredSchema<'LatestAssessmentResponse'>, 'categoryScores'> & {
  categoryScores: RequiredSchema<'CategoryScoresResponse'>;
};
export type HoldingChatRequest = AiSchemas['HoldingChatRequest'];
export type HoldingChat = Omit<RequiredSchema<'HoldingChatResponse'>, 'sources'> & {
  sources: RequiredSchema<'ChatSourceResponse'>[];
};
export type HoldingBriefing = Omit<RequiredSchema<'HoldingBriefingResponse'>, 'holding' | 'briefing' | 'source'> & {
  holding: RequiredSchema<'HoldingSummaryResponse'>;
  briefing: RequiredSchema<'GeneratedBriefing'>;
  source: RequiredSchema<'BriefingSourceResponse'>;
};
