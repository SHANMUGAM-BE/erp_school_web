import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { AuditUseCases } from "../../application/use-cases/auditUseCases";
import type { AuditLogPage } from "../../domain/types/AuditLogPage";
import {
  auditQueryKeys,
  createAuditLogsQueryOptions,
} from "./useAuditLogs";

const pageFixture: AuditLogPage = {
  items: [
    {
      id: 21,
      moduleName: "Users",
      entityName: "User",
      entityId: 11,
      actionType: "UPDATE",
      oldValues: null,
      newValues: null,
      ipAddress: null,
      createdAt: "2026-01-01T10:15:00Z",
    },
  ],
  page: 1,
  pageSize: 50,
};

describe("Audit React Query options", () => {
  it("preserves the existing page query key and keeps it centralized", () => {
    const useCases: AuditUseCases = {
      getAuditLogs: vi.fn(async () => pageFixture),
    };
    const options = createAuditLogsQueryOptions(useCases, 1, 50);

    expect(auditQueryKeys.list(1)).toEqual(["audit-logs", 1]);
    expect(options.queryKey).toEqual(["audit-logs", 1]);
  });

  it("fetches the requested page with the existing page size", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const getAuditLogs = vi.fn(async () => pageFixture);
    const useCases: AuditUseCases = { getAuditLogs };

    await expect(
      queryClient.fetchQuery(
        createAuditLogsQueryOptions(useCases, 1, 50),
      ),
    ).resolves.toEqual(pageFixture);
    expect(getAuditLogs).toHaveBeenCalledWith(1, 50);
  });

  it("propagates audit query failures", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: AuditUseCases = {
      getAuditLogs: vi.fn(async () => {
        throw new Error("Audit unavailable");
      }),
    };

    await expect(
      queryClient.fetchQuery(
        createAuditLogsQueryOptions(useCases, 1, 50),
      ),
    ).rejects.toThrow("Audit unavailable");
  });

  it("retains page-based keys without introducing a page-size dimension", () => {
    expect(auditQueryKeys.list(1)).toEqual(["audit-logs", 1]);
    expect(auditQueryKeys.list(2)).toEqual(["audit-logs", 2]);
  });
});
