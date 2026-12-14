import type { Role } from "../../domain/entities/Role";
import type { RoleApiDto } from "../api/RoleApiDto";

export function toDomainRole(dto: RoleApiDto): Role {
  return {
    id: dto.id,
    roleCode: dto.roleCode,
    roleName: dto.roleName,
    isSystem: dto.isSystem,
    isActive: dto.isActive,
    permissionsJson: dto.permissionsJson,
  };
}
