import type { SchoolRepository } from "../../domain/contracts/SchoolRepository";
import type { SchoolWriteData } from "../../domain/types/SchoolWriteData";

export function createSchoolUseCases(repository: SchoolRepository) {
  return {
    getSchools: () => repository.list(),
    createSchool: (data: SchoolWriteData) => repository.create(data),
    updateSchool: (id: number, data: SchoolWriteData) =>
      repository.update(id, data),
  };
}

export type SchoolUseCases = ReturnType<typeof createSchoolUseCases>;
