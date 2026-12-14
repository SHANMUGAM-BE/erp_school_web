import { apiClient } from "../../../../services/apiClient";
import type { SchoolRepository } from "../../domain/contracts/SchoolRepository";
import type { SchoolWriteData } from "../../domain/types/SchoolWriteData";
import type { SchoolApiDto } from "../api/SchoolApiDto";
import { toDomainSchool } from "../mappers/schoolMapper";

export const schoolApiRepository: SchoolRepository = {
  async list() {
    const { data } = await apiClient.get<SchoolApiDto[]>("/admin/schools");
    return data.map(toDomainSchool);
  },

  async create(payload: SchoolWriteData) {
    const { data } = await apiClient.post<SchoolApiDto>(
      "/admin/schools",
      payload,
    );
    return toDomainSchool(data);
  },

  async update(id: number, payload: SchoolWriteData) {
    const { data } = await apiClient.put<SchoolApiDto>(
      `/admin/schools/${id}`,
      payload,
    );
    return toDomainSchool(data);
  },
};
