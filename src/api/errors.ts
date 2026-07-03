import type { ApiErrorResponse } from './types';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object') {
    const apiError = error as Partial<ApiErrorResponse>;
    return apiError.message || apiError.code || fallback;
  }
  return fallback;
}
