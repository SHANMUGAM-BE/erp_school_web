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
import type { SchoolWriteData } from "../../domain/types/SchoolWriteData";
import { schoolApiRepository } from "./schoolApiRepository";

const schoolDto = {
  id: 12,
  schoolCode: "NORTH",
  name: "North Academy",
  address: "1 School Road",
  phone: "123456789",
  email: "office@example.test",
  board: "State",
  timezone: "Asia/Kolkata",
  currency: "INR",
  isActive: true,
};

const schoolInput: SchoolWriteData = {
  schoolCode: "NORTH",
  name: "North Academy",
  address: "1 School Road",
  phone: "123456789",
  email: "office@example.test",
  board: "State",
  timezone: "Asia/Kolkata",
  currency: "INR",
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

describe("schoolApiRepository", () => {
  let originalAdapter: typeof apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("gets and maps the school list from the existing endpoint", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/schools");
      expect(config.method).toBe("get");
      expect(config.params).toBeUndefined();
      return response(config, 200, envelope([schoolDto]));
    });

    await expect(schoolApiRepository.list()).resolves.toEqual([schoolDto]);
  });

  it("creates a school with the existing POST payload", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/schools");
      expect(config.method).toBe("post");
      expect(JSON.parse(String(config.data))).toEqual(schoolInput);
      return response(config, 200, envelope(schoolDto));
    });

    await expect(schoolApiRepository.create(schoolInput)).resolves.toEqual(
      schoolDto,
    );
  });

  it("updates a school with the existing PUT path and payload", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) => {
      expect(config.url).toBe("/admin/schools/12");
      expect(config.method).toBe("put");
      expect(JSON.parse(String(config.data))).toEqual(schoolInput);
      return response(config, 200, envelope(schoolDto));
    });

    await expect(
      schoolApiRepository.update(12, schoolInput),
    ).resolves.toEqual(schoolDto);
  });

  it("propagates typed API errors", async () => {
    originalAdapter = apiClient.defaults.adapter;
    installAdapter((config) =>
      response(config, 200, {
        status: false,
        message: "Request failed",
        data: null,
        error: { code: "SCHOOL_CONFLICT", details: null },
      }),
    );

    await expect(schoolApiRepository.create(schoolInput)).rejects.toMatchObject({
      name: "ApiException",
      code: "SCHOOL_CONFLICT",
    } satisfies Partial<ApiException>);
  });
});
