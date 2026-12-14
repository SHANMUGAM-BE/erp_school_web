import type { Setting } from "../entities/Setting";
import type { SettingsWriteData } from "../types/SettingsWriteData";

export interface SettingsRepository {
  list(): Promise<Setting[]>;
  save(settings: SettingsWriteData[]): Promise<Setting[]>;
}
