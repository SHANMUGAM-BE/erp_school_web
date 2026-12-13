import { apiClient } from "./apiClient";
import type {
  AuditRecord,
  Role,
  School,
  Setting,
  UserRecord,
} from "../shared/types";
import type { SchoolForm, UserForm } from "../schemas/admin.schema";

export const schoolService = {
  list: async () => (await apiClient.get<School[]>("/admin/schools")).data,
  create: async (payload: SchoolForm) =>
    (await apiClient.post<School>("/admin/schools", payload)).data,
  update: async (id: number, payload: SchoolForm) =>
    (await apiClient.put<School>(`/admin/schools/${id}`, payload)).data,
};
export const settingsService = {
  list: async () => (await apiClient.get<Setting[]>("/admin/settings")).data,
  save: async (
    settings: Array<
      Pick<Setting, "settingGroup" | "settingKey" | "settingValue">
    >,
  ) => (await apiClient.put<Setting[]>("/admin/settings", { settings })).data,
};
export const roleService = {
  list: async () => (await apiClient.get<Role[]>("/admin/roles")).data,
  create: async (roleCode: string, roleName: string) =>
    (await apiClient.post<Role>("/admin/roles", { roleCode, roleName })).data,
  setPermissions: async (roleId: number, permissionIds: number[]) =>
    (
      await apiClient.post(`/admin/roles/permissions/${roleId}`, {
        permissionIds,
      })
    ).data,
};
export const userService = {
  list: async () => (await apiClient.get<UserRecord[]>("/admin/users")).data,
  create: async (payload: UserForm) =>
    (await apiClient.post<UserRecord>("/admin/users", payload)).data,
  setStatus: async (id: number, isActive: boolean) =>
    (await apiClient.patch(`/admin/users/status/${id}`, { isActive })).data,
};
export const auditService = {
  list: async (page = 1, pageSize = 25) =>
    (
      await apiClient.get<{
        items: AuditRecord[];
        page: number;
        pageSize: number;
      }>("/admin/audit-logs", { params: { page, pageSize } })
    ).data,
};
