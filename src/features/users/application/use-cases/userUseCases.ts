import type { UserRepository } from "../../domain/contracts/UserRepository";
import type { UserCreateData } from "../../domain/types/UserCreateData";

export function createUserUseCases(repository: UserRepository) {
  return {
    getUsers: () => repository.list(),
    createUser: (data: UserCreateData) => repository.create(data),
    setUserStatus: (id: number, isActive: boolean) =>
      repository.setStatus(id, isActive),
  };
}

export type UserUseCases = ReturnType<typeof createUserUseCases>;
