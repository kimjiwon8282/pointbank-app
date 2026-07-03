export type MemberRole = 'USER' | 'ADMIN';
export type MemberStatus = 'ACTIVE' | 'SUSPENDED' | 'WITHDRAWN' | 'LOCKED';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse extends TokenPair {
  memberId: number;
  name: string;
  phoneNumber: string;
  role: MemberRole;
  simplePasswordSet: boolean;
}

export interface MeResponse {
  memberId: number;
  name: string;
  phoneNumber: string;
  role: MemberRole;
  status: MemberStatus;
  simplePasswordSet: boolean;
}

export type AuthMember = Omit<LoginResponse, keyof TokenPair> & {
  status?: MemberStatus;
};
