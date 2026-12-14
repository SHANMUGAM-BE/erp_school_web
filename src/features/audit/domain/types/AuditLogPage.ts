import type { AuditRecord } from "../entities/AuditRecord";

export interface AuditLogPage {
  items: AuditRecord[];
  page: number;
  pageSize: number;
}
