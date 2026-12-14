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
import { roleApiRepository } from "./roleApiRepository";

const roleDto = {
  id: 5,
  roleCode: "TEACHER",
  roleName: "Teacher",
  isSystem: false,
  isActive: true,
  permissionsJson: '[{"id":2,"permissionCode":"schools.read","permissionName":"View schools"}]',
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

describe("roleApiRepository", () => {
  let originalAdapter: typeof apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("gets and maps roles from the existing endpoint without query params", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/roles");
      expect(config.method).toBe("get");
      expect(config.params).toBeUndefined();
      return response(config, 200, envelope([roleDto]));
    });

    await expect(roleApiRepository.list()).resolves.toEqual([roleDto]);
  });

  it("creates a role with the existing POST payload", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/roles");
      expect(config.method).toBe("post");
      expect(JSON.parse(String(config.data))).toEqual({
        roleCode: "TEACHER",
        roleName: "Teacher",
      });
      return response(config, 200, envelope(roleDto));
    });

    await expect(
      roleApiRepository.create({
        roleCode: "TEACHER",
        roleName: "Teacher",
      }),
    ).resolves.toEqual(roleDto);
  });

  it("sets role permissions using the existing endpoint and request body", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/roles/permissions/5");
      expect(config.method).toBe("post");
      expect(JSON.parse(String(config.data))).toEqual({
        permissionIds: [2, 8],
      });
      return response(config, 200, envelope({ updated: true }));
    });

    await expect(roleApiRepository.setPermissions(5, [2, 8])).resolves.toEqual({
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
        error: { code: "ROLE_CONFLICT", details: null },
      }),
    );

    await expect(
      roleApiRepository.create({
        roleCode: "TEACHER",
        roleName: "Teacher",
      }),
    ).rejects.toMatchObject({
      name: "ApiException",
      code: "ROLE_CONFLICT",
    } satisfies Partial<ApiException>);
  });
});
