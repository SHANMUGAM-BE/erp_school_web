import { describe, expect, it } from "vitest";
import type { TokenPair } from "../../features/auth/domain/types";
import { hasPermission } from "../../features/auth/domain/permissions";
import {
  filterNavigationItems,
  isEditableShortcutTarget,
  isNavigationPathActive,
  NAVIGATION_ITEMS,
  searchNavigationItems,
} from "./navigationModel";

function createSession(roles: string[], permissions: string[]): TokenPair {
  return {
    accessToken: "test-access",
    refreshToken: "test-refresh",
    user: {
      userId: "test-user",
      schoolId: "test-school",
      tenantId: "test-tenant",
      roles,
      permissions,
    },
  };
}

describe("navigation model", () => {
  it("filters direct destinations and groups by the existing permissions", () => {
    const session = createSession([], ["schools.read", "users.read"]);
    const items = filterNavigationItems(NAVIGATION_ITEMS, (permission) =>
      hasPermission(session, permission),
    );

    expect(items.map((item) => item.id)).toEqual([
      "school-management",
      "access-management",
    ]);
    expect(
      items
        .filter((item) => item.kind === "group")
        .flatMap((item) => item.children.map((child) => child.to)),
    ).toEqual(["/schools", "/users"]);
  });

  it("preserves the SUPER_ADMIN permission bypass for every existing destination", () => {
    const session = createSession(["SUPER_ADMIN"], []);
    const items = filterNavigationItems(NAVIGATION_ITEMS, (permission) =>
      hasPermission(session, permission),
    );

    expect(items).toHaveLength(NAVIGATION_ITEMS.length);
    expect(
      items.flatMap((item) =>
        item.kind === "group" ? item.children.map((child) => child.to) : [item.to],
      ),
    ).toEqual(["/", "/schools", "/settings", "/roles", "/users", "/audit"]);
  });

  it("searches only the supplied authorized navigation entries and their group labels", () => {
    const items = filterNavigationItems(NAVIGATION_ITEMS, (permission) =>
      ["schools.read", "settings.read"].includes(permission),
    );

    expect(searchNavigationItems(items, "school management").map((item) => item.to))
      .toEqual(["/schools", "/settings"]);
    expect(searchNavigationItems(items, "audit")).toEqual([]);
  });

  it("matches active route paths without treating the dashboard as a parent route", () => {
    expect(isNavigationPathActive("/schools", "/schools")).toBe(true);
    expect(isNavigationPathActive("/schools/detail", "/schools")).toBe(true);
    expect(isNavigationPathActive("/schools", "/")).toBe(false);
    expect(isNavigationPathActive("/", "/")).toBe(true);
  });

  it("does not intercept shortcuts while editing text", () => {
    expect(
      isEditableShortcutTarget({
        tagName: "INPUT",
        isContentEditable: false,
        contentEditable: null,
      }),
    ).toBe(true);
    expect(
      isEditableShortcutTarget({
        tagName: "DIV",
        isContentEditable: true,
        contentEditable: "true",
      }),
    ).toBe(true);
    expect(
      isEditableShortcutTarget({
        tagName: "BUTTON",
        isContentEditable: false,
        contentEditable: null,
      }),
    ).toBe(false);
  });
});
