import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRolesPermissionsUseCases } from "./rolesPermissionsUseCases";
import type { RoleRepository } from "../../domain/contracts/RoleRepository";
import type { Role } from "../../domain/entities/Role";

const roleFixture: Role = {
  id: 5,
  roleCode: "TEACHER",
  roleName: "Teacher",
  isSystem: false,
  isActive: true,
  permissionsJson: "[]",
};

const createInput = { roleCode: "TEACHER", roleName: "Teacher" };

describe("roles and permissions use cases", () => {
  let repository: RoleRepository;

  beforeEach(() => {
    repository = {
      list: vi.fn(async () => [roleFixture]),
      create: vi.fn(async () => roleFixture),
      setPermissions: vi.fn(async () => ({ updated: true })),
    };
  });

  it("gets roles through the repository", async () => {
    const useCases = createRolesPermissionsUseCases(repository);

    await expect(useCases.getRoles()).resolves.toEqual([roleFixture]);
    expect(repository.list).toHaveBeenCalledOnce();
  });

  it("propagates role-list failures", async () => {
    vi.mocked(repository.list).mockRejectedValue(new Error("Load failed"));
    const useCases = createRolesPermissionsUseCases(repository);

    await expect(useCases.getRoles()).rejects.toThrow("Load failed");
  });

  it("creates a role through the repository", async () => {
    const useCases = createRolesPermissionsUseCases(repository);

    await expect(useCases.createRole(createInput)).resolves.toEqual(roleFixture);
    expect(repository.create).toHaveBeenCalledWith(createInput);
  });

  it("propagates role-creation failures", async () => {
    vi.mocked(repository.create).mockRejectedValue(new Error("Create failed"));
    const useCases = createRolesPermissionsUseCases(repository);

    await expect(useCases.createRole(createInput)).rejects.toThrow(
      "Create failed",
    );
  });

  it("sets the supplied role permissions through the repository", async () => {
    const useCases = createRolesPermissionsUseCases(repository);

    await expect(
      useCases.setRolePermissions(5, [2, 8]),
    ).resolves.toEqual({ updated: true });
    expect(repository.setPermissions).toHaveBeenCalledWith(5, [2, 8]);
  });

  it("propagates permission-assignment failures", async () => {
    vi.mocked(repository.setPermissions).mockRejectedValue(
      new Error("Assignment failed"),
    );
    const useCases = createRolesPermissionsUseCases(repository);

    await expect(useCases.setRolePermissions(5, [2])).rejects.toThrow(
      "Assignment failed",
    );
  });
});
