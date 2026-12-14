import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSettingsUseCases } from "./settingsUseCases";
import type { SettingsRepository } from "../../domain/contracts/SettingsRepository";
import type { Setting } from "../../domain/entities/Setting";
import type { SettingsWriteData } from "../../domain/types/SettingsWriteData";

const settingFixture: Setting = {
  id: 8,
  settingGroup: "General",
  settingKey: "timezone",
  settingValue: "Asia/Kolkata",
  modifiedAt: "2026-01-01T00:00:00Z",
};

const settingsInput: SettingsWriteData[] = [
  {
    settingGroup: "General",
    settingKey: "timezone",
    settingValue: "Asia/Kolkata",
  },
];

describe("settings use cases", () => {
  let repository: SettingsRepository;

  beforeEach(() => {
    repository = {
      list: vi.fn(async () => [settingFixture]),
      save: vi.fn(async () => [settingFixture]),
    };
  });

  it("gets settings through the repository", async () => {
    const useCases = createSettingsUseCases(repository);

    await expect(useCases.getSettings()).resolves.toEqual([settingFixture]);
    expect(repository.list).toHaveBeenCalledOnce();
  });

  it("propagates get-settings failures", async () => {
    vi.mocked(repository.list).mockRejectedValue(new Error("Load failed"));
    const useCases = createSettingsUseCases(repository);

    await expect(useCases.getSettings()).rejects.toThrow("Load failed");
  });

  it("updates settings through the repository", async () => {
    const useCases = createSettingsUseCases(repository);

    await expect(useCases.updateSettings(settingsInput)).resolves.toEqual([
      settingFixture,
    ]);
    expect(repository.save).toHaveBeenCalledWith(settingsInput);
  });

  it("propagates update-settings failures", async () => {
    vi.mocked(repository.save).mockRejectedValue(new Error("Save failed"));
    const useCases = createSettingsUseCases(repository);

    await expect(useCases.updateSettings(settingsInput)).rejects.toThrow(
      "Save failed",
    );
  });
});
