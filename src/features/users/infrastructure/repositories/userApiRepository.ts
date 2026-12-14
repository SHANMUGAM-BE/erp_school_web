import { apiClient } from "../../../../services/apiClient";
import type { UserRepository } from "../../domain/contracts/UserRepository";
import type { UserCreateData } from "../../domain/types/UserCreateData";
import type { UserApiDto } from "../api/UserApiDto";
import { toDomainUser } from "../mappers/userMapper";

export const userApiRepository: UserRepository = {
  async list() {
    const { data } = await apiClient.get<UserApiDto[]>("/admin/users");
    return data.map(toDomainUser);
  },

  async create(payload: UserCreateData) {
    const { data } = await apiClient.post<UserApiDto>("/admin/users", payload);
    return toDomainUser(data);
  },

  async setStatus(id: number, isActive: boolean) {
    const { data } = await apiClient.patch<unknown>(
      `/admin/users/status/${id}`,
      { isActive },
    );
    return data;
  },
};
