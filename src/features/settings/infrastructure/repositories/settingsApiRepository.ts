import { apiClient } from "../../../../services/apiClient";
import type { SettingsRepository } from "../../domain/contracts/SettingsRepository";
import type { SettingsWriteData } from "../../domain/types/SettingsWriteData";
import type { SettingsApiDto } from "../api/SettingsApiDto";
import { toDomainSetting } from "../mappers/settingsMapper";

export const settingsApiRepository: SettingsRepository = {
  async list() {
    const { data } = await apiClient.get<SettingsApiDto[]>("/admin/settings");
    return data.map(toDomainSetting);
  },

  async save(settings: SettingsWriteData[]) {
    const { data } = await apiClient.put<SettingsApiDto[]>(
      "/admin/settings",
      { settings },
    );
    return data.map(toDomainSetting);
  },
};
