import { apiClient } from "./apiClient";
import type { Role } from "../shared/types";

export const roleService = {
  list: async () => (await apiClient.get<Role[]>("/admin/roles")).data,
};
