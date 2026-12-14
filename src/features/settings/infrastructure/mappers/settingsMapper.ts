import type { Setting } from "../../domain/entities/Setting";
import type { SettingsApiDto } from "../api/SettingsApiDto";

export function toDomainSetting(dto: SettingsApiDto): Setting {
  return {
    id: dto.id,
    settingGroup: dto.settingGroup,
    settingKey: dto.settingKey,
    settingValue: dto.settingValue,
    modifiedAt: dto.modifiedAt,
  };
}
