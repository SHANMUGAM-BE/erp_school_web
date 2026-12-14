import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { SchoolUseCases } from "../../application/use-cases/schoolUseCases";
import type { School } from "../../domain/entities/School";
import type { SchoolWriteData } from "../../domain/types/SchoolWriteData";
import {
  createSchoolMutationOptions,
  createSchoolQueryOptions,
  schoolQueryKeys,
} from "./useSchools";

const schoolFixture: School = {
  id: 12,
  schoolCode: "NORTH",
  name: "North Academy",
  address: "1 School Road",
  phone: "123456789",
  email: "office@example.test",
  board: "State",
  timezone: "Asia/Kolkata",
  currency: "INR",
  isActive: true,
};

const schoolInput: SchoolWriteData = {
  schoolCode: "NORTH",
  name: "North Academy",
  address: "1 School Road",
  phone: "123456789",
  email: "office@example.test",
  board: "State",
  timezone: "Asia/Kolkata",
  currency: "INR",
};

describe("Schools React Query options", () => {
  it("keeps the existing school query key and get-schools use case", () => {
    const useCases = {
      getSchools: vi.fn(async () => [schoolFixture]),
      createSchool: vi.fn(async () => schoolFixture),
      updateSchool: vi.fn(async () => schoolFixture),
    } satisfies SchoolUseCases;

    const options = createSchoolQueryOptions(useCases);

    expect(schoolQueryKeys.list()).toEqual(["schools"]);
    expect(options.queryKey).toEqual(["schools"]);
    expect(options.queryFn).toBe(useCases.getSchools);
  });

  it("returns school results through the query options", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: SchoolUseCases = {
      getSchools: vi.fn(async () => [schoolFixture]),
      createSchool: vi.fn(async () => schoolFixture),
      updateSchool: vi.fn(async () => schoolFixture),
    };

    await expect(
      queryClient.fetchQuery(createSchoolQueryOptions(useCases)),
    ).resolves.toEqual([schoolFixture]);
  });

  it("propagates a school query failure", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const useCases: SchoolUseCases = {
      getSchools: vi.fn(async () => {
        throw new Error("Schools unavailable");
      }),
      createSchool: vi.fn(async () => schoolFixture),
      updateSchool: vi.fn(async () => schoolFixture),
    };

    await expect(
      queryClient.fetchQuery(createSchoolQueryOptions(useCases)),
    ).rejects.toThrow("Schools unavailable");
  });

  it.each(["create", "update"] as const)(
    "invalidates Schools queries after a successful %s mutation",
    async (operation) => {
      const queryClient = new QueryClient();
      const invalidate = vi
        .spyOn(queryClient, "invalidateQueries")
        .mockResolvedValue();
      const onSuccess = vi.fn();
      const mutationFn = vi.fn(async (_input: SchoolWriteData) => schoolFixture);
      const options = createSchoolMutationOptions(
        queryClient,
        mutationFn,
        operation === "create" ? onSuccess : undefined,
      );

      await options.mutationFn(schoolInput);
      await options.onSuccess();

      expect(invalidate).toHaveBeenCalledWith({
        queryKey: schoolQueryKeys.all,
      });
      if (operation === "create") expect(onSuccess).toHaveBeenCalledOnce();
    },
  );
});
