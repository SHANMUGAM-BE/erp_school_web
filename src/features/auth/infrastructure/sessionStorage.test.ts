import { beforeEach, describe, expect, it } from "vitest";
import { authSessionStorage } from "./sessionStorage";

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

function createStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => Array.from(values.keys())[index] ?? null,
    removeItem: (key) => {
      values.delete(key);
    },
    setItem: (key, value) => {
      values.set(key, String(value));
    },
  };
}

describe("authSessionStorage", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: createStorage(),
    });
  });

  it("saves and returns a valid session", () => {
    authSessionStorage.save(sessionFixture);

    expect(authSessionStorage.get()).toEqual(sessionFixture);
  });

  it("returns null when the session is missing", () => {
    expect(authSessionStorage.get()).toBeNull();
  });

  it("clears malformed JSON", () => {
    sessionStorage.setItem("school-erp.session", "{");

    expect(authSessionStorage.get()).toBeNull();
    expect(sessionStorage.getItem("school-erp.session")).toBeNull();
  });

  it.each([
    { ...sessionFixture, accessToken: "" },
    { ...sessionFixture, refreshToken: "" },
    { ...sessionFixture, user: { ...sessionFixture.user, roles: "admin" } },
  ])("clears an invalid stored session", (session) => {
    sessionStorage.setItem("school-erp.session", JSON.stringify(session));

    expect(authSessionStorage.get()).toBeNull();
    expect(sessionStorage.getItem("school-erp.session")).toBeNull();
  });

  it("clears a valid stored session on request", () => {
    authSessionStorage.save(sessionFixture);

    authSessionStorage.clear();

    expect(authSessionStorage.get()).toBeNull();
  });
});
