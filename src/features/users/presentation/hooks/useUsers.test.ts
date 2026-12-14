import { MutationObserver, QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { roleService } from "../../../../services/admin.service";
import type { Role } from "../../../../shared/types";
import type { UserUseCases } from "../../application/use-cases/userUseCases";
import type { User } from "../../domain/entities/User";
import type { UserCreateData } from "../../domain/types/UserCreateData";
import {
  createUserMutationOptions,
  createUserRolesQueryOptions,
  createUsersQueryOptions,
  createUserStatusMutationOptions,
  userQueryKeys,
} from "./useUsers";

const userFixture: User = {
  id: 11,
  userCode: "USR-11",
  username: "teacher.one",
  displayName: "Teacher One",
  email: "teacher@example.test",
  mobile: "15551234567",
  userType: "STAFF",
  isActive: true,
  createdAt: "2026-01-01T00:00:00Z",
};

const roleFixture: Role = {
  id: 7,
  roleCode: "TEACHER",
  roleName: "Teacher",
  isSystem: false,
  isActive: true,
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

function makeUseCases(): UserUseCases {
  return {
    getUsers: vi.fn(async () => [userFixture]),
    createUser: vi.fn(async () => userFixture),
    setUserStatus: vi.fn(async () => undefined),
  };
}

describe("Users React Query options", () => {
  it("keeps the existing Users and shared Roles query keys", () => {
    const useCases = makeUseCases();
    const rolesOptions = createUserRolesQueryOptions();

    expect(userQueryKeys.list()).toEqual(["users"]);
    expect(createUsersQueryOptions(useCases).queryKey).toEqual(["users"]);
    expect(userQueryKeys.roles).toEqual(["roles"]);
    expect(rolesOptions.queryFn).toBe(roleService.list);
  });

  it("fetches users through the application use case", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    await expect(
      queryClient.fetchQuery(createUsersQueryOptions(makeUseCases())),
    ).resolves.toEqual([userFixture]);
  });

  it("propagates Users query failures", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: UserUseCases = {
      ...makeUseCases(),
      getUsers: vi.fn(async () => {
        throw new Error("Users unavailable");
      }),
    };

    await expect(
      queryClient.fetchQuery(createUsersQueryOptions(useCases)),
    ).rejects.toThrow("Users unavailable");
  });

  it("loads role choices through the existing shared role service and cache key", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const listRoles = vi.fn(async () => [roleFixture]);

    await expect(
      queryClient.fetchQuery(createUserRolesQueryOptions(listRoles)),
    ).resolves.toEqual([roleFixture]);
    expect(listRoles).toHaveBeenCalledOnce();
    expect(queryClient.getQueryData(userQueryKeys.roles)).toEqual([
      roleFixture,
    ]);
  });

  it("invalidates only Users after a successful create", async () => {
    const queryClient = new QueryClient();
    const invalidate = vi
      .spyOn(queryClient, "invalidateQueries")
      .mockResolvedValue();
    const onSuccess = vi.fn();
    const mutation = new MutationObserver(
      queryClient,
      createUserMutationOptions(
        queryClient,
        vi.fn(async (_data: UserCreateData) => userFixture),
        onSuccess,
      ),
    );

    await mutation.mutate(userInput);

    expect(invalidate).toHaveBeenCalledOnce();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: userQueryKeys.all });
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it("invalidates only Users after a successful status update", async () => {
    const queryClient = new QueryClient();
    const invalidate = vi
      .spyOn(queryClient, "invalidateQueries")
      .mockResolvedValue();
    const mutation = new MutationObserver(
      queryClient,
      createUserStatusMutationOptions(
        queryClient,
        vi.fn(async () => undefined),
      ),
    );

    await mutation.mutate({ id: 11, active: false });

    expect(invalidate).toHaveBeenCalledOnce();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: userQueryKeys.all });
  });

  it("does not invalidate Users when a mutation fails", async () => {
    const queryClient = new QueryClient();
    const invalidate = vi
      .spyOn(queryClient, "invalidateQueries")
      .mockResolvedValue();
    const mutation = new MutationObserver(
      queryClient,
      createUserStatusMutationOptions(queryClient, async () => {
        throw new Error("Status update failed");
      }),
    );

    await expect(mutation.mutate({ id: 11, active: false })).rejects.toThrow(
      "Status update failed",
    );
    expect(invalidate).not.toHaveBeenCalled();
  });
});
