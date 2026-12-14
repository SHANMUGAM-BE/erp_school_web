import { useQuery } from "@tanstack/react-query";
import type { AuditUseCases } from "../../application/use-cases/auditUseCases";

export const auditQueryKeys = {
  all: ["audit-logs"] as const,
  list: (page: number) => [...auditQueryKeys.all, page] as const,
};

export function createAuditLogsQueryOptions(
  useCases: AuditUseCases,
  page = 1,
  pageSize = 25,
) {
  return {
    queryKey: auditQueryKeys.list(page),
    queryFn: () => useCases.getAuditLogs(page, pageSize),
  };
}

export function useAuditLogs(
  useCases: AuditUseCases,
  page = 1,
  pageSize = 25,
) {
  return useQuery(createAuditLogsQueryOptions(useCases, page, pageSize));
}
