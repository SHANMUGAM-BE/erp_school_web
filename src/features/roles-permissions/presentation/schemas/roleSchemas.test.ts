import { describe, expect, it } from "vitest";
import { rolePermissionsSchema, roleSchema } from "./roleSchemas";

describe("roleSchema", () => {
  it("preserves role code normalization and role name trimming", () => {
    expect(
      roleSchema.parse({
        roleCode: " teacher_1 ",
        roleName: " School Teacher ",
      }),
    ).toEqual({
      roleCode: "TEACHER_1",
      roleName: "School Teacher",
    });
  });

  it("accepts the existing role schema boundaries", () => {
    expect(
      roleSchema.safeParse({
        roleCode: `A${"B".repeat(39)}`,
        roleName: "N".repeat(200),
      }).success,
    ).toBe(true);
    expect(
      roleSchema.safeParse({ roleCode: "A1", roleName: "AB" }).success,
    ).toBe(true);
  });

  it.each([
    { roleCode: "A", roleName: "Teacher" },
    { roleCode: "1TEACHER", roleName: "Teacher" },
    { roleCode: "TEACHER-1", roleName: "Teacher" },
    { roleCode: "T".repeat(41), roleName: "Teacher" },
    { roleCode: "TEACHER", roleName: "T" },
    { roleCode: "TEACHER", roleName: "N".repeat(201) },
  ])("rejects values outside the existing role schema", (role) => {
    expect(roleSchema.safeParse(role).success).toBe(false);
  });
});

describe("rolePermissionsSchema", () => {
  it("accepts an empty selection and up to 100 unique positive IDs", () => {
    expect(rolePermissionsSchema.safeParse({ permissionIds: [] }).success).toBe(
      true,
    );
    expect(
      rolePermissionsSchema.safeParse({
        permissionIds: Array.from({ length: 100 }, (_, index) => index + 1),
      }).success,
    ).toBe(true);
  });

  it.each([
    { permissionIds: [0] },
    { permissionIds: [-1] },
    { permissionIds: [1.5] },
    { permissionIds: [2, 2] },
    { permissionIds: Array.from({ length: 101 }, (_, index) => index + 1) },
  ])(
    "rejects invalid permission selections",
    ({ permissionIds }) => {
      expect(rolePermissionsSchema.safeParse({ permissionIds }).success).toBe(
        false,
      );
    },
  );
});
