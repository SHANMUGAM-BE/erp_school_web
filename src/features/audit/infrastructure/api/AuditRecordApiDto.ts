export interface AuditRecordApiDto {
  id: number;
  moduleName: string;
  entityName: string;
  entityId: number;
  actionType: string;
  oldValues: string | null;
  newValues: string | null;
  ipAddress: string | null;
  createdAt: string;
}
