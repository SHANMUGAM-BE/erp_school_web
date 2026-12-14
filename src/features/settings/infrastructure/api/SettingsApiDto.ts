export interface SettingsApiDto {
  id?: number;
  settingGroup: string;
  settingKey: string;
  settingValue: string | null;
  modifiedAt?: string;
}
