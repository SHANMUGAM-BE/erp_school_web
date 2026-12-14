import { apiClient } from "../../../../services/apiClient";
import type { DashboardRepository } from "../../domain/contracts/DashboardRepository";
import type { DashboardSummaryApiDto } from "../api/DashboardSummaryApiDto";
import { toDomainDashboardSummary } from "../mappers/dashboardMapper";

export const dashboardApiRepository: DashboardRepository = {
  async getSummary() {
    const { data } =
      await apiClient.get<DashboardSummaryApiDto>("/dashboard/summary");
    return toDomainDashboardSummary(data);
  },
};
