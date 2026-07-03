import http from './http';
import type { ApiResponse } from './types';
import type { LoginResponse, MeResponse, TokenPair } from '@/types/auth';

export interface PhoneVerificationRequest {
  phoneNumber: string;
}

export interface PhoneVerificationConfirmRequest extends PhoneVerificationRequest {
  verificationCode: string;
}

export interface SignupRequest {
  name: string;
  phoneNumber: string;
  password: string;
}

export interface LoginRequest {
  phoneNumber: string;
  password: string;
  deviceId: string;
}

export interface SimplePasswordRequest {
  deviceId: string;
  simplePassword: string;
  confirmSimplePassword: string;
}

export interface SimpleLoginRequest {
  deviceId: string;
  simplePassword: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface LogoutRequest extends RefreshTokenRequest {}

export interface SimplePasswordSetupResponse {
  memberId: number;
  deviceId: string;
  simplePasswordSet: true;
}

export const requestPhoneVerification = (phoneNumber: string) =>
  http.post<ApiResponse<void>>('/auth/phone-verifications', { phoneNumber });

export const confirmPhoneVerification = (phoneNumber: string, verificationCode: string) =>
  http.post<ApiResponse<void>>('/auth/phone-verifications/confirm', {
    phoneNumber,
    verificationCode,
  });

export const signup = (body: SignupRequest) =>
  http.post<ApiResponse<LoginResponse>>('/auth/signup', body);

export const login = (body: LoginRequest) =>
  http.post<ApiResponse<LoginResponse>>('/auth/login', body);

export const getMe = () => http.get<ApiResponse<MeResponse>>('/auth/me');

export const setupSimplePassword = (body: SimplePasswordRequest) =>
  http.post<ApiResponse<SimplePasswordSetupResponse>>('/auth/simple-password', body);

export const simpleLogin = (body: SimpleLoginRequest) =>
  http.post<ApiResponse<LoginResponse>>('/auth/simple-login', body);

export const refreshToken = (body: RefreshTokenRequest) =>
  http.post<ApiResponse<TokenPair>>('/auth/token/refresh', body);

export const logout = (body: LogoutRequest) =>
  http.post<ApiResponse<null>>('/auth/logout', body);
