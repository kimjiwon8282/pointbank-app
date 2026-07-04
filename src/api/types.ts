export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  httpStatus?: number;
  validationErrors?: Record<string, string> | null;
}
