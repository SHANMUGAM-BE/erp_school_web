export interface SessionUser {
  userId: string;
  schoolId: string;
  tenantId: string;
  roles: string[];
  permissions: string[];
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
}
