import type { SettingsRepository } from "../../domain/contracts/SettingsRepository";
import type { SettingsWriteData } from "../../domain/types/SettingsWriteData";

export function createSettingsUseCases(repository: SettingsRepository) {
  return {
    getSettings: () => repository.list(),
    updateSettings: (settings: SettingsWriteData[]) =>
      repository.save(settings),
  };
}

export type SettingsUseCases = ReturnType<typeof createSettingsUseCases>;
