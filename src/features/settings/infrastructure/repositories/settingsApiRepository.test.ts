import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { ApiException } from "../../../../shared/api/ApiException";
import { apiClient } from "../../../../services/apiClient";
import type { SettingsWriteData } from "../../domain/types/SettingsWriteData";
import { settingsApiRepository } from "./settingsApiRepository";

const settingDto = {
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

function envelope(data: unknown) {
  return { status: true, message: "Success", data, error: null };
}

function response(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosResponse<unknown> {
  return {
    data,
    status,
    statusText: status === 200 ? "OK" : "Request failed",
    headers: new AxiosHeaders(),
    config,
  };
}

function installAdapter(
  handler: (
    config: InternalAxiosRequestConfig,
  ) => AxiosResponse<unknown> | Promise<AxiosResponse<unknown>>,
): void {
  const adapter: AxiosAdapter = async (config) => {
    const result = await handler(config);
    const validateStatus =
      config.validateStatus ??
      ((status: number) => status >= 200 && status < 300);
    if (!validateStatus(result.status)) {
      throw new AxiosError(
        "Request failed",
        AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        result,
      );
    }
    return result;
  };
  apiClient.defaults.adapter = adapter;
}

describe("settingsApiRepository", () => {
  let originalAdapter: typeof apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("gets and maps settings from the existing endpoint without query params", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/settings");
      expect(config.method).toBe("get");
      expect(config.params).toBeUndefined();
      return response(config, 200, envelope([settingDto]));
    });

    await expect(settingsApiRepository.list()).resolves.toEqual([settingDto]);
  });

  it("saves settings using the existing PUT endpoint and payload wrapper", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/settings");
      expect(config.method).toBe("put");
      expect(JSON.parse(String(config.data))).toEqual({
        settings: settingsInput,
      });
      return response(config, 200, envelope([settingDto]));
    });

    await expect(settingsApiRepository.save(settingsInput)).resolves.toEqual([
      settingDto,
    ]);
  });

  it("propagates typed API errors", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) =>
      response(config, 200, {
        status: false,
        message: "Request failed",
        data: null,
        error: { code: "SETTING_CONFLICT", details: null },
      }),
    );

    await expect(settingsApiRepository.save(settingsInput)).rejects
      .toMatchObject({
        name: "ApiException",
        code: "SETTING_CONFLICT",
      } satisfies Partial<ApiException>);
  });
});
