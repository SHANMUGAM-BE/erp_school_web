import type { User } from "../../domain/entities/User";
import type { UserApiDto } from "../api/UserApiDto";

export function toDomainUser(dto: UserApiDto): User {
  return {
    id: dto.id,
    userCode: dto.userCode,
    username: dto.username,
    displayName: dto.displayName,
    email: dto.email,
    mobile: dto.mobile,
    userType: dto.userType,
    isActive: dto.isActive,
    createdAt: dto.createdAt,
    rolesJson: dto.rolesJson,
  };
}
