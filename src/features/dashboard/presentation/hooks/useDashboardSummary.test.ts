import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { DashboardUseCases } from "../../application/use-cases/dashboardUseCases";
import type { DashboardSummary } from "../../domain/entities/DashboardSummary";
import {
  createDashboardSummaryQueryOptions,
  dashboardQueryKeys,
} from "./useDashboardSummary";

const summaryFixture: DashboardSummary = {
  totalUsers: 1250,
  activeUsers: 1120,
  auditEventsLast30Days: 342,
  availableRoles: 8,
};

describe("Dashboard React Query options", () => {
  it("preserves the existing centralized summary query key", () => {
    const useCases: DashboardUseCases = {
      getSummary: vi.fn(async () => summaryFixture),
    };
    const options = createDashboardSummaryQueryOptions(useCases);

    expect(dashboardQueryKeys.summary()).toEqual(["dashboard-summary"]);
    expect(options.queryKey).toEqual(["dashboard-summary"]);
    expect(options.queryFn).toBe(useCases.getSummary);
  });

  it("fetches dashboard metrics through the application use case", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: DashboardUseCases = {
      getSummary: vi.fn(async () => summaryFixture),
    };

    await expect(
      queryClient.fetchQuery(createDashboardSummaryQueryOptions(useCases)),
    ).resolves.toEqual(summaryFixture);
  });

  it("propagates dashboard query failures", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: DashboardUseCases = {
      getSummary: vi.fn(async () => {
        throw new Error("Dashboard unavailable");
      }),
    };

    await expect(
      queryClient.fetchQuery(createDashboardSummaryQueryOptions(useCases)),
    ).rejects.toThrow("Dashboard unavailable");
  });
});
