import { describe, expect, it, vi } from "vitest";
import { createAuditUseCases } from "./auditUseCases";
import type { AuditRepository } from "../../domain/contracts/AuditRepository";
import type { AuditLogPage } from "../../domain/types/AuditLogPage";

const pageFixture: AuditLogPage = {
  items: [
    {
      id: 21,
      moduleName: "Users",
      entityName: "User",
      entityId: 11,
      actionType: "UPDATE",
      oldValues: '{"isActive":true}',
      newValues: '{"isActive":false}',
      ipAddress: "203.0.113.5",
      createdAt: "2026-01-01T10:15:00Z",
    },
  ],
  page: 1,
  pageSize: 50,
};

describe("audit use cases", () => {
  it("gets the requested audit page through the repository", async () => {
    const repository: AuditRepository = {
      list: vi.fn(async () => pageFixture),
    };
    const useCases = createAuditUseCases(repository);

    await expect(useCases.getAuditLogs(2, 50)).resolves.toEqual(pageFixture);
    expect(repository.list).toHaveBeenCalledWith(2, 50);
  });

  it("preserves the existing default pagination values", async () => {
    const repository: AuditRepository = {
      list: vi.fn(async () => pageFixture),
    };
    const useCases = createAuditUseCases(repository);

    await useCases.getAuditLogs();

    expect(repository.list).toHaveBeenCalledWith(1, 25);
  });

  it("propagates audit-list failures", async () => {
    const repository: AuditRepository = {
      list: vi.fn(async () => {
        throw new Error("Audit unavailable");
      }),
    };
    const useCases = createAuditUseCases(repository);

    await expect(useCases.getAuditLogs(1, 50)).rejects.toThrow(
      "Audit unavailable",
    );
  });
});
