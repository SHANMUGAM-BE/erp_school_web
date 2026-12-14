import { beforeEach, describe, expect, it, vi } from "vitest";
import { createUserUseCases } from "./userUseCases";
import type { UserRepository } from "../../domain/contracts/UserRepository";
import type { User } from "../../domain/entities/User";
import type { UserCreateData } from "../../domain/types/UserCreateData";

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

const createInput: UserCreateData = {
  username: "teacher.one",
  displayName: "Teacher One",
  email: "teacher@example.test",
  mobile: "15551234567",
  password: "A".repeat(12),
  userType: "STAFF",
  roleId: 7,
};

describe("user use cases", () => {
  let repository: UserRepository;

  beforeEach(() => {
    repository = {
      list: vi.fn(async () => [userFixture]),
      create: vi.fn(async () => userFixture),
      setStatus: vi.fn(async () => ({ updated: true })),
    };
  });

  it("gets users through the repository", async () => {
    const useCases = createUserUseCases(repository);

    await expect(useCases.getUsers()).resolves.toEqual([userFixture]);
    expect(repository.list).toHaveBeenCalledOnce();
  });

  it("propagates user-list failures", async () => {
    vi.mocked(repository.list).mockRejectedValue(new Error("Load failed"));
    const useCases = createUserUseCases(repository);

    await expect(useCases.getUsers()).rejects.toThrow("Load failed");
  });

  it("creates a user through the repository", async () => {
    const useCases = createUserUseCases(repository);

    await expect(useCases.createUser(createInput)).resolves.toEqual(
      userFixture,
    );
    expect(repository.create).toHaveBeenCalledWith(createInput);
  });

  it("propagates user-creation failures", async () => {
    vi.mocked(repository.create).mockRejectedValue(new Error("Create failed"));
    const useCases = createUserUseCases(repository);

    await expect(useCases.createUser(createInput)).rejects.toThrow(
      "Create failed",
    );
  });

  it("updates user status through the repository", async () => {
    const useCases = createUserUseCases(repository);

    await expect(useCases.setUserStatus(11, false)).resolves.toEqual({
      updated: true,
    });
    expect(repository.setStatus).toHaveBeenCalledWith(11, false);
  });

  it("propagates status-update failures", async () => {
    vi.mocked(repository.setStatus).mockRejectedValue(
      new Error("Status update failed"),
    );
    const useCases = createUserUseCases(repository);

    await expect(useCases.setUserStatus(11, true)).rejects.toThrow(
      "Status update failed",
    );
  });
});
