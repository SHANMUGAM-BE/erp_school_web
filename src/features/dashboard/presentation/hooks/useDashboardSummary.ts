import { useQuery } from "@tanstack/react-query";
import type { DashboardUseCases } from "../../application/use-cases/dashboardUseCases";

export const dashboardQueryKeys = {
  all: ["dashboard-summary"] as const,
  summary: () => dashboardQueryKeys.all,
};

export function createDashboardSummaryQueryOptions(
  useCases: DashboardUseCases,
) {
  return {
    queryKey: dashboardQueryKeys.summary(),
    queryFn: useCases.getSummary,
  };
}

export function useDashboardSummary(useCases: DashboardUseCases) {
  return useQuery(createDashboardSummaryQueryOptions(useCases));
}
