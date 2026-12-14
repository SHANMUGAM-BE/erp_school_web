import type { AuditRecordApiDto } from "./AuditRecordApiDto";

export interface AuditLogPageApiDto {
  items: AuditRecordApiDto[];
  page: number;
  pageSize: number;
}
