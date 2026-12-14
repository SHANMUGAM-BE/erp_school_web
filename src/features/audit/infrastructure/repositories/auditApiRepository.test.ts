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
import { auditApiRepository } from "./auditApiRepository";

const auditRecordDto = {
  id: 21,
  moduleName: "Users",
  entityName: "User",
  entityId: 11,
  actionType: "UPDATE",
  oldValues: '{"isActive":true}',
  newValues: '{"isActive":false}',
  ipAddress: "203.0.113.5",
  createdAt: "2026-01-01T10:15:00+00:00",
};

const auditPageDto = {
  items: [auditRecordDto],
  page: 1,
  pageSize: 50,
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

describe("auditApiRepository", () => {
  let originalAdapter: typeof apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("preserves the audit endpoint, pagination params, and record values", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/audit-logs");
      expect(config.method).toBe("get");
      expect(config.params).toEqual({ page: 1, pageSize: 50 });
      return response(config, 200, envelope(auditPageDto));
    });

    await expect(auditApiRepository.list(1, 50)).resolves.toEqual(
      auditPageDto,
    );
  });

  it("preserves the existing default pagination parameters", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.params).toEqual({ page: 1, pageSize: 25 });
      return response(
        config,
        200,
        envelope({ ...auditPageDto, pageSize: 25 }),
      );
    });

    await auditApiRepository.list();
  });

  it("propagates typed API errors", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) =>
      response(config, 200, {
        status: false,
        message: "Request failed",
        data: null,
        error: { code: "AUDIT_UNAVAILABLE", details: null },
      }),
    );

    await expect(auditApiRepository.list(1, 50)).rejects.toMatchObject({
      name: "ApiException",
      code: "AUDIT_UNAVAILABLE",
    } satisfies Partial<ApiException>);
  });
});
