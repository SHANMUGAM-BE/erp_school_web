import type { AuditRepository } from "../../domain/contracts/AuditRepository";

export function createAuditUseCases(repository: AuditRepository) {
  return {
    getAuditLogs: (page = 1, pageSize = 25) =>
      repository.list(page, pageSize),
  };
}

export type AuditUseCases = ReturnType<typeof createAuditUseCases>;
