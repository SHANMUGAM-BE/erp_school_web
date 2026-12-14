import type { SettingsWriteData } from "../domain/types/SettingsWriteData";

export function createNewSettingDraft(): SettingsWriteData {
  return {
    settingGroup: "General",
    settingKey: "",
    settingValue: "",
  };
}
