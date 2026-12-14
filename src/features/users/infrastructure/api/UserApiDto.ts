export interface UserApiDto {
  id: number;
  userCode: string;
  username: string;
  displayName: string;
  email: string;
  mobile: string;
  userType: string;
  isActive: boolean;
  createdAt: string;
  rolesJson?: string;
}
