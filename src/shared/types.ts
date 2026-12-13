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
export interface School {
  id: number;
  schoolCode: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  board: string;
  timezone: string;
  currency: string;
  isActive: boolean;
}
export interface Setting {
  id?: number;
  settingGroup: string;
  settingKey: string;
  settingValue: string | null;
  modifiedAt?: string;
}
export interface Role {
  id: number;
  roleCode: string;
  roleName: string;
  isSystem: boolean;
  isActive: boolean;
  permissionsJson?: string;
}
export interface UserRecord {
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
export interface AuditRecord {
  id: number;
  moduleName: string;
  entityName: string;
  entityId: number;
  actionType: string;
  oldValues: string | null;
  newValues: string | null;
  ipAddress: string | null;
  createdAt: string;
}
