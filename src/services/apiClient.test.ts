import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authRepository } from "../features/auth/infrastructure/authRepository";
import { ApiException } from "../shared/api/ApiException";
import { apiClient, configureAuthSessionHandlers } from "./apiClient";

type TestEnvelope = {
  status: boolean;
  message: string;
  data: unknown;
  error: { code: string; details: unknown } | null;
};

function success(data: unknown): TestEnvelope {
  return { status: true, message: "Success", data, error: null };
}

function failure(code: string): TestEnvelope {
  return {
    status: false,
    message: "Request failed",
    data: null,
    error: { code, details: null },
  };
}

const tokenPairFixture = {
  accessToken: "test-access-token",
  refreshToken: "test-refresh-token",
  user: {
    userId: "test-user",
    schoolId: "test-school",
    tenantId: "test-tenant",
    roles: ["SCHOOL_ADMIN"],
    permissions: ["dashboard.read"],
  },
};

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

describe("apiClient response handling", () => {
  let originalAdapter: typeof apiClient.defaults.adapter;
  let handlers: {
    getAccessToken: ReturnType<typeof vi.fn>;
    hasRefreshToken: ReturnType<typeof vi.fn>;
    refreshAccessToken: ReturnType<typeof vi.fn>;
    clearSession: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    originalAdapter = apiClient.defaults.adapter;
    handlers = {
      getAccessToken: vi.fn(() => "test-access-token"),
      hasRefreshToken: vi.fn(() => true),
      refreshAccessToken: vi.fn(async () => "refreshed-test-access-token"),
      clearSession: vi.fn(),
    };
    configureAuthSessionHandlers(handlers);
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { location: { assign: vi.fn() } },
    });
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("unwraps a valid success envelope for service consumers", async () => {
    installAdapter((config) => response(config, 200, success({ id: 4 })));

    await expect(apiClient.get("/sample")).resolves.toMatchObject({
      data: { id: 4 },
    });
  });

  it("rejects a 2xx error envelope as ApiException", async () => {
    installAdapter((config) => response(config, 200, failure("BUSINESS_ERROR")));

    await expect(apiClient.get("/sample")).rejects.toMatchObject({
      name: "ApiException",
      code: "BUSINESS_ERROR",
      message: "Request failed",
    });
  });

  it("maps an HTTP error envelope to ApiException", async () => {
    installAdapter((config) => response(config, 403, failure("FORBIDDEN")));

    await expect(apiClient.get("/sample")).rejects.toMatchObject({
      name: "ApiException",
      code: "FORBIDDEN",
      statusCode: 403,
    });
  });

  it("maps a successful login envelope and preserves its request payload", async () => {
    installAdapter((config) => {
      expect(config.url).toBe("/auth/login");
      expect(JSON.parse(String(config.data))).toEqual({
        username: "test-user",
        password: "test-password",
      });
      return response(config, 200, success(tokenPairFixture));
    });

    await expect(
      authRepository.login("test-user", "test-password"),
    ).resolves.toEqual(tokenPairFixture);
  });

  it("maps a successful refresh envelope", async () => {
    const refreshedPair = {
      ...tokenPairFixture,
      accessToken: "refreshed-test-access-token",
    };
    installAdapter((config) => {
      expect(config.url).toBe("/auth/refresh");
      expect(JSON.parse(String(config.data))).toEqual({
        refreshToken: "test-refresh-token",
      });
      return response(config, 200, success(refreshedPair));
    });

    await expect(
      authRepository.refresh("test-refresh-token"),
    ).resolves.toEqual(refreshedPair);
  });

  it("uses the standard envelope for logout", async () => {
    installAdapter((config) => {
      expect(config.url).toBe("/auth/logout");
      expect(JSON.parse(String(config.data))).toEqual({
        refreshToken: "test-refresh-token",
      });
      return response(config, 200, success(null));
    });

    await expect(
      authRepository.logout("test-refresh-token"),
    ).resolves.toBeUndefined();
  });

  it("rejects a token-pair payload that fails runtime validation", async () => {
    installAdapter((config) =>
      response(
        config,
        200,
        success({ ...tokenPairFixture, refreshToken: "" }),
      ),
    );

    await expect(authRepository.login("test-user", "test-password")).rejects
      .toMatchObject({ code: "INVALID_TOKEN_PAIR" });
  });

  it("rejects malformed successful responses", async () => {
    installAdapter((config) =>
      response(config, 200, { status: true, data: { id: 4 } }),
    );

    await expect(apiClient.get("/sample")).rejects.toMatchObject({
      code: "INVALID_API_RESPONSE",
    });
  });

  it("maps network and timeout failures to typed errors", async () => {
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError("Network Error", AxiosError.ERR_NETWORK, config);
    };
    await expect(apiClient.get("/network")).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });

    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError("Timed out", "ECONNABORTED", config);
    };
    await expect(apiClient.get("/timeout")).rejects.toMatchObject({
      code: "TIMEOUT",
    });
  });

  it("shares one refresh request across simultaneous 401 responses", async () => {
    const attempts = new Map<string, number>();
    let releaseRefresh: ((token: string) => void) | undefined;
    handlers.refreshAccessToken.mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          releaseRefresh = resolve;
        }),
    );
    installAdapter((config) => {
      const url = config.url ?? "";
      const attempt = (attempts.get(url) ?? 0) + 1;
      attempts.set(url, attempt);
      if (attempt === 1) return response(config, 401, failure("UNAUTHORIZED"));
      return response(config, 200, success({ url }));
    });

    const requests = Promise.all([
      apiClient.get("/first"),
      apiClient.get("/second"),
    ]);
    await vi.waitFor(() =>
      expect(handlers.refreshAccessToken).toHaveBeenCalledTimes(1),
    );
    releaseRefresh?.("refreshed-test-access-token");

    await expect(requests).resolves.toHaveLength(2);
    expect(handlers.refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(attempts.get("/first")).toBe(2);
    expect(attempts.get("/second")).toBe(2);
  });

  it("retries each original request at most once", async () => {
    let attempts = 0;
    installAdapter((config) => {
      attempts += 1;
      return response(config, 401, failure("UNAUTHORIZED"));
    });

    await expect(apiClient.get("/always-unauthorized")).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      statusCode: 401,
    });
    expect(attempts).toBe(2);
    expect(handlers.refreshAccessToken).toHaveBeenCalledTimes(1);
  });

  it("clears the session and redirects when refresh fails", async () => {
    handlers.refreshAccessToken.mockRejectedValue(
      new ApiException("Refresh expired", "REFRESH_EXPIRED", null, 401),
    );
    installAdapter((config) => response(config, 401, failure("UNAUTHORIZED")));

    await expect(apiClient.get("/protected")).rejects.toMatchObject({
      code: "REFRESH_EXPIRED",
    });
    expect(handlers.clearSession).toHaveBeenCalledTimes(1);
    expect(window.location.assign).toHaveBeenCalledWith("/login");
  });

  it("does not refresh recursively for the refresh endpoint", async () => {
    installAdapter((config) => response(config, 401, failure("REFRESH_EXPIRED")));

    await expect(
      apiClient.post("/auth/refresh", { refreshToken: "test-refresh-token" }),
    ).rejects.toMatchObject({ code: "REFRESH_EXPIRED" });
    expect(handlers.refreshAccessToken).not.toHaveBeenCalled();
    expect(handlers.clearSession).not.toHaveBeenCalled();
  });
});
