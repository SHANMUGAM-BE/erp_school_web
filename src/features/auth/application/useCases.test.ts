import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAuthenticationUseCases } from "./useCases";
import type {
  AuthenticationRepository,
  SessionStore,
} from "../domain/contracts";

const sessionFixture = {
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

describe("authentication use cases", () => {
  let storedSession: typeof sessionFixture | null;
  let repository: AuthenticationRepository;
  let sessions: SessionStore;

  beforeEach(() => {
    storedSession = null;
    repository = {
      login: vi.fn(async () => sessionFixture),
      refresh: vi.fn(async () => ({
        ...sessionFixture,
        accessToken: "refreshed-test-access-token",
      })),
      logout: vi.fn(async () => undefined),
    };
    sessions = {
      get: () => storedSession,
      save: (session) => {
        storedSession = session;
      },
      clear: () => {
        storedSession = null;
      },
    };
  });

  it("logs in and persists the returned session", async () => {
    const authentication = createAuthenticationUseCases(repository, sessions);

    await expect(authentication.login("test-user", "test-password")).resolves
      .toEqual(sessionFixture);
    expect(repository.login).toHaveBeenCalledWith("test-user", "test-password");
    expect(storedSession).toEqual(sessionFixture);
  });

  it("does not persist a session when login fails", async () => {
    vi.mocked(repository.login).mockRejectedValue(new Error("Login failed"));
    const authentication = createAuthenticationUseCases(repository, sessions);

    await expect(
      authentication.login("test-user", "test-password"),
    ).rejects.toThrow("Login failed");
    expect(storedSession).toBeNull();
  });

  it("refreshes and persists the token pair", async () => {
    storedSession = sessionFixture;
    const authentication = createAuthenticationUseCases(repository, sessions);

    await expect(authentication.refreshAccessToken()).resolves.toBe(
      "refreshed-test-access-token",
    );
    expect(repository.refresh).toHaveBeenCalledWith("test-refresh-token");
    expect(storedSession?.accessToken).toBe("refreshed-test-access-token");
  });

  it("leaves the session unchanged when refresh fails", async () => {
    storedSession = sessionFixture;
    vi.mocked(repository.refresh).mockRejectedValue(new Error("Refresh failed"));
    const authentication = createAuthenticationUseCases(repository, sessions);

    await expect(authentication.refreshAccessToken()).rejects.toThrow(
      "Refresh failed",
    );
    expect(storedSession).toEqual(sessionFixture);
  });

  it("logs out remotely and clears the local session", async () => {
    storedSession = sessionFixture;
    const authentication = createAuthenticationUseCases(repository, sessions);

    await authentication.logout();

    expect(repository.logout).toHaveBeenCalledWith("test-refresh-token");
    expect(storedSession).toBeNull();
  });

  it("clears the local session and propagates logout API failures", async () => {
    storedSession = sessionFixture;
    vi.mocked(repository.logout).mockRejectedValue(new Error("Logout failed"));
    const authentication = createAuthenticationUseCases(repository, sessions);

    await expect(authentication.logout()).rejects.toThrow("Logout failed");
    expect(storedSession).toBeNull();
  });
});
