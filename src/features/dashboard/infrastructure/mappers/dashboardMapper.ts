import type { DashboardSummary } from "../../domain/entities/DashboardSummary";
import type { DashboardSummaryApiDto } from "../api/DashboardSummaryApiDto";

export function toDomainDashboardSummary(
  dto: DashboardSummaryApiDto,
): DashboardSummary {
  return {
    totalUsers: dto.totalUsers,
    activeUsers: dto.activeUsers,
    auditEventsLast30Days: dto.auditEventsLast30Days,
    availableRoles: dto.availableRoles,
  };
}
