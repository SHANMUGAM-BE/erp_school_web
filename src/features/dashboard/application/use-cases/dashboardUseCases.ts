import type { DashboardRepository } from "../../domain/contracts/DashboardRepository";

export function createDashboardUseCases(repository: DashboardRepository) {
  return {
    getSummary: () => repository.getSummary(),
  };
}

export type DashboardUseCases = ReturnType<typeof createDashboardUseCases>;
