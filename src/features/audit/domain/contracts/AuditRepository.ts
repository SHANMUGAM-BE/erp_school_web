import type { AuditLogPage } from "../types/AuditLogPage";

export interface AuditRepository {
  list(page?: number, pageSize?: number): Promise<AuditLogPage>;
}
