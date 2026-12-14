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
import type { UserCreateData } from "../../domain/types/UserCreateData";
import { userApiRepository } from "./userApiRepository";

const userDto = {
  id: 11,
  userCode: "USR-11",
  username: "teacher.one",
  displayName: "Teacher One",
  email: "teacher@example.test",
  mobile: "15551234567",
  userType: "STAFF",
  isActive: true,
  createdAt: "2026-01-01T00:00:00Z",
  rolesJson: "[]",
};

const userInput: UserCreateData = {
  username: "teacher.one",
  displayName: "Teacher One",
  email: "teacher@example.test",
  mobile: "15551234567",
  password: "A".repeat(12),
  userType: "STAFF",
  roleId: 7,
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

describe("userApiRepository", () => {
  let originalAdapter: typeof apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("gets and maps users from the existing endpoint without query params", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/users");
      expect(config.method).toBe("get");
      expect(config.params).toBeUndefined();
      return response(config, 200, envelope([userDto]));
    });

    await expect(userApiRepository.list()).resolves.toEqual([userDto]);
  });

  it("creates users using the existing endpoint and request fields", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/users");
      expect(config.method).toBe("post");
      expect(JSON.parse(String(config.data))).toEqual(userInput);
      return response(config, 200, envelope(userDto));
    });

    await expect(userApiRepository.create(userInput)).resolves.toEqual(userDto);
  });

  it("updates status using the existing PATCH endpoint and payload", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/users/status/11");
      expect(config.method).toBe("patch");
      expect(JSON.parse(String(config.data))).toEqual({ isActive: false });
      return response(config, 200, envelope({ updated: true }));
    });

    await expect(userApiRepository.setStatus(11, false)).resolves.toEqual({
      updated: true,
    });
  });

  it("propagates typed API errors", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) =>
      response(config, 200, {
        status: false,
        message: "Request failed",
        data: null,
        error: { code: "USER_CONFLICT", details: null },
      }),
    );

    await expect(userApiRepository.create(userInput)).rejects.toMatchObject({
      name: "ApiException",
      code: "USER_CONFLICT",
    } satisfies Partial<ApiException>);
  });
});
