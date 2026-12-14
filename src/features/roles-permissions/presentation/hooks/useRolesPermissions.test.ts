import { MutationObserver, QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { RolesPermissionsUseCases } from "../../application/use-cases/rolesPermissionsUseCases";
import type { Role } from "../../domain/entities/Role";
import {
  createRoleMutationOptions,
  createRolesQueryOptions,
  createSetRolePermissionsMutationOptions,
  rolesPermissionsQueryKeys,
} from "./useRolesPermissions";

const roleFixture: Role = {
  id: 5,
  roleCode: "TEACHER",
  roleName: "Teacher",
  isSystem: false,
  isActive: true,
  permissionsJson: "[]",
};

describe("Roles & Permissions React Query options", () => {
  it("preserves the shared roles cache key", () => {
    const useCases: RolesPermissionsUseCases = {
      getRoles: vi.fn(async () => [roleFixture]),
      createRole: vi.fn(async () => roleFixture),
      setRolePermissions: vi.fn(async () => undefined),
    };

    const options = createRolesQueryOptions(useCases);

    expect(rolesPermissionsQueryKeys.list()).toEqual(["roles"]);
    expect(options.queryKey).toEqual(["roles"]);
    expect(options.queryFn).toBe(useCases.getRoles);
  });

  it("returns roles through the query options", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: RolesPermissionsUseCases = {
      getRoles: vi.fn(async () => [roleFixture]),
      createRole: vi.fn(async () => roleFixture),
      setRolePermissions: vi.fn(async () => undefined),
    };

    await expect(
      queryClient.fetchQuery(createRolesQueryOptions(useCases)),
    ).resolves.toEqual([roleFixture]);
  });

  it("propagates role query failures", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: RolesPermissionsUseCases = {
      getRoles: vi.fn(async () => {
        throw new Error("Roles unavailable");
      }),
      createRole: vi.fn(async () => roleFixture),
      setRolePermissions: vi.fn(async () => undefined),
    };

    await expect(
      queryClient.fetchQuery(createRolesQueryOptions(useCases)),
    ).rejects.toThrow("Roles unavailable");
  });

  it("invalidates the shared roles cache after permission updates", async () => {
    const queryClient = new QueryClient();
    const invalidate = vi
      .spyOn(queryClient, "invalidateQueries")
      .mockResolvedValue();
    const mutation = new MutationObserver(
      queryClient,
      createSetRolePermissionsMutationOptions(
        queryClient,
        vi.fn(async () => ({ updated: true })),
      ),
    );

    await expect(
      mutation.mutate({ roleId: 5, permissionIds: [2, 8] }),
    ).resolves.toEqual({ updated: true });

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: rolesPermissionsQueryKeys.all,
    });
  });

  it("clears role form state before invalidating after creation", async () => {
    const queryClient = new QueryClient();
    const events: string[] = [];
    vi.spyOn(queryClient, "invalidateQueries").mockImplementation(async () => {
      events.push("invalidate");
      return undefined;
    });
    const mutation = new MutationObserver(
      queryClient,
      createRoleMutationOptions(
        queryClient,
        vi.fn(async () => roleFixture),
        () => events.push("created"),
      ),
    );

    await mutation.mutate({ roleCode: "TEACHER", roleName: "Teacher" });

    expect(events).toEqual(["created", "invalidate"]);
  });
});
