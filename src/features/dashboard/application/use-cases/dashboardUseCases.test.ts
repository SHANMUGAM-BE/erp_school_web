import { describe, expect, it, vi } from "vitest";
import { createDashboardUseCases } from "./dashboardUseCases";
import type { DashboardRepository } from "../../domain/contracts/DashboardRepository";
import type { DashboardSummary } from "../../domain/entities/DashboardSummary";

const summaryFixture: DashboardSummary = {
  totalUsers: 1250,
  activeUsers: 1120,
  auditEventsLast30Days: 342,
  availableRoles: 8,
};

describe("dashboard use cases", () => {
  it("gets the summary through the repository", async () => {
    const repository: DashboardRepository = {
      getSummary: vi.fn(async () => summaryFixture),
    };
    const useCases = createDashboardUseCases(repository);

    await expect(useCases.getSummary()).resolves.toEqual(summaryFixture);
    expect(repository.getSummary).toHaveBeenCalledOnce();
  });

  it("propagates dashboard summary failures", async () => {
    const repository: DashboardRepository = {
      getSummary: vi.fn(async () => {
        throw new Error("Dashboard unavailable");
      }),
    };
    const useCases = createDashboardUseCases(repository);

    await expect(useCases.getSummary()).rejects.toThrow(
      "Dashboard unavailable",
    );
  });
});
