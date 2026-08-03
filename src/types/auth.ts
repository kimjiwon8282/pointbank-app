import type { components } from '@/api/generated/auth';

type AuthSchemas = components['schemas'];
type RequiredSchema<Name extends keyof AuthSchemas> = Required<AuthSchemas[Name]>;

export type MemberRole = NonNullable<AuthSchemas['LoginResponse']['role']>;
export type MemberStatus = NonNullable<AuthSchemas['MemberMeResponse']['status']>;

export type TokenPair = RequiredSchema<'TokenRefreshResponse'>;
export type LoginResponse = RequiredSchema<'LoginResponse'>;
export type MeResponse = RequiredSchema<'MemberMeResponse'>;
export type SignupResponse = RequiredSchema<'SignupResponse'>;
export type PhoneVerificationResponse = RequiredSchema<'PhoneVerificationResponse'>;
export type PhoneVerificationConfirmResponse = RequiredSchema<'PhoneVerificationConfirmResponse'>;
export type SimplePasswordSetupResponse = RequiredSchema<'SimplePasswordSetupResponse'>;

export type AuthMember = Omit<LoginResponse, keyof TokenPair> & {
  status?: MemberStatus;
};
