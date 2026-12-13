import { z } from "zod";
import {
  mobileSchema,
  passwordSchema,
  permissionIdsSchema,
  roleCodeSchema,
  schoolCodeSchema,
  settingGroupSchema,
  userTypeSchema,
} from "./common.schema";

export const schoolFormSchema = z.object({
  schoolCode: schoolCodeSchema,
  name: z
    .string()
    .transform((value) => value.trim())
    .pipe(z.string().min(2).max(300)),
  address: z.string().max(1000),
  phone: z.string().max(20),
  email: z.string().email().or(z.literal("")),
  board: z.string().max(50),
  timezone: z.string().min(1).max(60),
  currency: z.string().length(3),
});
export const settingSchema = z.object({
  settingGroup: settingGroupSchema,
  settingKey: z.string().trim().min(1).max(100),
  settingValue: z.string().max(4000),
});
export const roleSchema = z.object({
  roleCode: roleCodeSchema,
  roleName: z.string().trim().min(2).max(200),
});
export const rolePermissionsSchema = z.object({
  permissionIds: permissionIdsSchema,
});
export const userSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(80)
    .regex(/^[a-z0-9._-]+$/),
  displayName: z.string().trim().min(2).max(300),
  email: z.string().email(),
  mobile: mobileSchema,
  password: passwordSchema,
  userType: userTypeSchema,
  roleId: z.number().int().positive(),
});
export type SchoolForm = z.infer<typeof schoolFormSchema>;
export type UserForm = z.infer<typeof userSchema>;
