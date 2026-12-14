import type { User } from "../entities/User";
import type { UserCreateData } from "../types/UserCreateData";

export interface UserRepository {
  list(): Promise<User[]>;
  create(data: UserCreateData): Promise<User>;
  setStatus(id: number, isActive: boolean): Promise<unknown>;
}
