import type { AuditRecord } from "../../domain/entities/AuditRecord";
import type { AuditLogPage } from "../../domain/types/AuditLogPage";
import type { AuditLogPageApiDto } from "../api/AuditLogPageApiDto";
import type { AuditRecordApiDto } from "../api/AuditRecordApiDto";

export function toDomainAuditRecord(dto: AuditRecordApiDto): AuditRecord {
  return {
    id: dto.id,
    moduleName: dto.moduleName,
    entityName: dto.entityName,
    entityId: dto.entityId,
    actionType: dto.actionType,
    oldValues: dto.oldValues,
    newValues: dto.newValues,
    ipAddress: dto.ipAddress,
    createdAt: dto.createdAt,
  };
}

export function toDomainAuditLogPage(dto: AuditLogPageApiDto): AuditLogPage {
  return {
    items: dto.items.map(toDomainAuditRecord),
    page: dto.page,
    pageSize: dto.pageSize,
  };
}
