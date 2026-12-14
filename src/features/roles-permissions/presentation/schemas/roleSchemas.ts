import { z } from "zod";
import { trimText } from "../../../../utility/sanitizer";

const roleCodeSchema = z
  .string()
  .transform((value) => trimText(value).toUpperCase())
  .pipe(
    z
      .string()
      .min(2)
      .max(40)
      .regex(/^[A-Z][A-Z0-9_]+$/),
  );

const permissionIdsSchema = z
  .array(z.number().int().positive())
  .max(100)
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Permission IDs must be unique.",
  );

export const roleSchema = z.object({
  roleCode: roleCodeSchema,
  roleName: z.string().trim().min(2).max(200),
});

export const rolePermissionsSchema = z.object({
  permissionIds: permissionIdsSchema,
});

export type RoleForm = z.infer<typeof roleSchema>;
export type RolePermissionsForm = z.infer<typeof rolePermissionsSchema>;
