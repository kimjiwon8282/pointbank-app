import http from './http';
import type { ApiResponse } from './types';
import type { components } from './generated/auth';
import type {
  LoginResponse,
  MeResponse,
  PhoneVerificationConfirmResponse,
  PhoneVerificationResponse,
  SignupResponse,
  SimplePasswordSetupResponse,
  TokenPair,
} from '@/types/auth';

type AuthSchemas = components['schemas'];

export type PhoneVerificationRequest = AuthSchemas['PhoneVerificationRequest'];
export type PhoneVerificationConfirmRequest = AuthSchemas['PhoneVerificationConfirmRequest'];
export type SignupRequest = AuthSchemas['SignupRequest'];
export type LoginRequest = AuthSchemas['LoginRequest'];
export type SimplePasswordRequest = AuthSchemas['SimplePasswordSetupRequest'];
export type SimpleLoginRequest = AuthSchemas['SimpleLoginRequest'];
export type RefreshTokenRequest = AuthSchemas['TokenRefreshRequest'];
export type LogoutRequest = AuthSchemas['LogoutRequest'];

export const requestPhoneVerification = (phoneNumber: string) =>
  http.post<ApiResponse<PhoneVerificationResponse>>('/auth/phone-verifications', { phoneNumber });

export const confirmPhoneVerification = (phoneNumber: string, verificationCode: string) =>
  http.post<ApiResponse<PhoneVerificationConfirmResponse>>('/auth/phone-verifications/confirm', {
    phoneNumber,
    verificationCode,
  });

export const signup = (body: SignupRequest) =>
  http.post<ApiResponse<SignupResponse>>('/auth/signup', body);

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
