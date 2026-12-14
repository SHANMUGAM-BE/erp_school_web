import type { Role } from "../entities/Role";
import type { RoleCreateData } from "../types/RoleCreateData";

export interface RoleRepository {
  list(): Promise<Role[]>;
  create(data: RoleCreateData): Promise<Role>;
  setPermissions(roleId: number, permissionIds: number[]): Promise<unknown>;
}
