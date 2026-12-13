import { apiClient } from "./apiClient";

export interface DashboardSummary {
  totalUsers: number;
  activeUsers: number;
  auditEventsLast30Days: number;
  availableRoles: number;
}
export const dashboardService = {
  summary: async (): Promise<DashboardSummary> =>
    (await apiClient.get<DashboardSummary>("/dashboard/summary")).data,
};
