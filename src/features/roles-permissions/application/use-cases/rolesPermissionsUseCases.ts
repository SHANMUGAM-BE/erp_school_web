import type { RoleRepository } from "../../domain/contracts/RoleRepository";
import type { RoleCreateData } from "../../domain/types/RoleCreateData";

export function createRolesPermissionsUseCases(repository: RoleRepository) {
  return {
    getRoles: () => repository.list(),
    createRole: (data: RoleCreateData) => repository.create(data),
    setRolePermissions: (roleId: number, permissionIds: number[]) =>
      repository.setPermissions(roleId, permissionIds),
  };
}

export type RolesPermissionsUseCases = ReturnType<
  typeof createRolesPermissionsUseCases
>;
