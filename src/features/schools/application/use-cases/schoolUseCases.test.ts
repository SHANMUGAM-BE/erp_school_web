import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSchoolUseCases } from "./schoolUseCases";
import type { SchoolRepository } from "../../domain/contracts/SchoolRepository";
import type { School } from "../../domain/entities/School";
import type { SchoolWriteData } from "../../domain/types/SchoolWriteData";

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

describe("school use cases", () => {
  let repository: SchoolRepository;

  beforeEach(() => {
    repository = {
      list: vi.fn(async () => [schoolFixture]),
      create: vi.fn(async () => schoolFixture),
      update: vi.fn(async () => schoolFixture),
    };
  });

  it("gets schools through the repository", async () => {
    const useCases = createSchoolUseCases(repository);

    await expect(useCases.getSchools()).resolves.toEqual([schoolFixture]);
    expect(repository.list).toHaveBeenCalledOnce();
  });

  it("propagates get-schools failures", async () => {
    vi.mocked(repository.list).mockRejectedValue(new Error("List failed"));
    const useCases = createSchoolUseCases(repository);

    await expect(useCases.getSchools()).rejects.toThrow("List failed");
  });

  it("creates a school with the validated input", async () => {
    const useCases = createSchoolUseCases(repository);

    await expect(useCases.createSchool(schoolInput)).resolves.toEqual(
      schoolFixture,
    );
    expect(repository.create).toHaveBeenCalledWith(schoolInput);
  });

  it("propagates create-school failures", async () => {
    vi.mocked(repository.create).mockRejectedValue(new Error("Create failed"));
    const useCases = createSchoolUseCases(repository);

    await expect(useCases.createSchool(schoolInput)).rejects.toThrow(
      "Create failed",
    );
  });

  it("updates a school through the repository", async () => {
    const useCases = createSchoolUseCases(repository);

    await expect(useCases.updateSchool(12, schoolInput)).resolves.toEqual(
      schoolFixture,
    );
    expect(repository.update).toHaveBeenCalledWith(12, schoolInput);
  });

  it("propagates update-school failures", async () => {
    vi.mocked(repository.update).mockRejectedValue(new Error("Update failed"));
    const useCases = createSchoolUseCases(repository);

    await expect(useCases.updateSchool(12, schoolInput)).rejects.toThrow(
      "Update failed",
    );
  });
});
