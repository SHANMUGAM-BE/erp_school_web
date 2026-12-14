export interface RoleApiDto {
  id: number;
  roleCode: string;
  roleName: string;
  isSystem: boolean;
  isActive: boolean;
  permissionsJson?: string;
}
