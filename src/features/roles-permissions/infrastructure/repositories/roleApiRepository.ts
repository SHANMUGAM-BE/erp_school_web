import { apiClient } from "../../../../services/apiClient";
import type { RoleRepository } from "../../domain/contracts/RoleRepository";
import type { RoleCreateData } from "../../domain/types/RoleCreateData";
import type { RoleApiDto } from "../api/RoleApiDto";
import { toDomainRole } from "../mappers/roleMapper";

export const roleApiRepository: RoleRepository = {
  async list() {
    const { data } = await apiClient.get<RoleApiDto[]>("/admin/roles");
    return data.map(toDomainRole);
  },

  async create(payload: RoleCreateData) {
    const { data } = await apiClient.post<RoleApiDto>(
      "/admin/roles",
      payload,
    );
    return toDomainRole(data);
  },

  async setPermissions(roleId: number, permissionIds: number[]) {
    const { data } = await apiClient.post<unknown>(
      `/admin/roles/permissions/${roleId}`,
      { permissionIds },
    );
    return data;
  },
};
