import { MutationObserver, QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { SettingsUseCases } from "../../application/use-cases/settingsUseCases";
import type { Setting } from "../../domain/entities/Setting";
import type { SettingsWriteData } from "../../domain/types/SettingsWriteData";
import {
  createSettingsQueryOptions,
  createUpdateSettingsMutationOptions,
  settingsQueryKeys,
} from "./useSettings";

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

describe("Settings React Query options", () => {
  it("keeps the existing settings query key", () => {
    const useCases: SettingsUseCases = {
      getSettings: vi.fn(async () => [settingFixture]),
      updateSettings: vi.fn(async () => [settingFixture]),
    };

    const options = createSettingsQueryOptions(useCases);

    expect(settingsQueryKeys.list()).toEqual(["settings"]);
    expect(options.queryKey).toEqual(["settings"]);
    expect(options.queryFn).toBe(useCases.getSettings);
  });

  it("returns settings through the query options", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: SettingsUseCases = {
      getSettings: vi.fn(async () => [settingFixture]),
      updateSettings: vi.fn(async () => [settingFixture]),
    };

    await expect(
      queryClient.fetchQuery(createSettingsQueryOptions(useCases)),
    ).resolves.toEqual([settingFixture]);
  });

  it("propagates settings query failures", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: SettingsUseCases = {
      getSettings: vi.fn(async () => {
        throw new Error("Settings unavailable");
      }),
      updateSettings: vi.fn(async () => [settingFixture]),
    };

    await expect(
      queryClient.fetchQuery(createSettingsQueryOptions(useCases)),
    ).rejects.toThrow("Settings unavailable");
  });

  it("runs the update mutation and invalidates settings after success", async () => {
    const queryClient = new QueryClient();
    const invalidate = vi
      .spyOn(queryClient, "invalidateQueries")
      .mockResolvedValue();
    const mutationFn = vi.fn(async (_settings: SettingsWriteData[]) => [
      settingFixture,
    ]);
    const options = createUpdateSettingsMutationOptions(
      queryClient,
      mutationFn,
    );
    const mutation = new MutationObserver(queryClient, options);

    await expect(mutation.mutate(settingsInput)).resolves.toEqual([
      settingFixture,
    ]);

    expect(mutationFn.mock.calls[0]?.[0]).toEqual(settingsInput);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: settingsQueryKeys.all,
    });
  });
});
