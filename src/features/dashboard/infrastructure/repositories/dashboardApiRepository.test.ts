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
import { dashboardApiRepository } from "./dashboardApiRepository";

const summaryDto = {
  totalUsers: 1250,
  activeUsers: 1120,
  auditEventsLast30Days: 342,
  availableRoles: 8,
};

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

describe("dashboardApiRepository", () => {
  let originalAdapter: typeof apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("gets and maps the summary from the existing endpoint without params", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/dashboard/summary");
      expect(config.method).toBe("get");
      expect(config.params).toBeUndefined();
      return response(config, 200, envelope(summaryDto));
    });

    await expect(dashboardApiRepository.getSummary()).resolves.toEqual(
      summaryDto,
    );
  });

  it("propagates typed API errors", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) =>
      response(config, 200, {
        status: false,
        message: "Request failed",
        data: null,
        error: { code: "DASHBOARD_UNAVAILABLE", details: null },
      }),
    );

    await expect(dashboardApiRepository.getSummary()).rejects.toMatchObject({
      name: "ApiException",
      code: "DASHBOARD_UNAVAILABLE",
    } satisfies Partial<ApiException>);
  });
});
