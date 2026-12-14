import { apiClient } from "../../../../services/apiClient";
import type { AuditRepository } from "../../domain/contracts/AuditRepository";
import type { AuditLogPageApiDto } from "../api/AuditLogPageApiDto";
import { toDomainAuditLogPage } from "../mappers/auditMapper";

export const auditApiRepository: AuditRepository = {
  async list(page = 1, pageSize = 25) {
    const { data } = await apiClient.get<AuditLogPageApiDto>(
      "/admin/audit-logs",
      { params: { page, pageSize } },
    );
    return toDomainAuditLogPage(data);
  },
};
