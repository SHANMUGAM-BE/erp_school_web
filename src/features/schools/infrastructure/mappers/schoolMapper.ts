import type { School } from "../../domain/entities/School";
import type { SchoolApiDto } from "../api/SchoolApiDto";

export function toDomainSchool(dto: SchoolApiDto): School {
  return {
    id: dto.id,
    schoolCode: dto.schoolCode,
    name: dto.name,
    address: dto.address,
    phone: dto.phone,
    email: dto.email,
    board: dto.board,
    timezone: dto.timezone,
    currency: dto.currency,
    isActive: dto.isActive,
  };
}
