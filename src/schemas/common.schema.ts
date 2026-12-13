import { z } from "zod";
import {
  digitsOnly,
  normalizeUsername,
  stripHtml,
  trimText,
} from "../utility/sanitizer";

export const usernameSchema = z
  .string()
  .transform(normalizeUsername)
  .pipe(
    z
      .string()
      .min(3)
      .max(80)
      .regex(/^[a-z0-9._-]+$/),
  );
export const passwordSchema = z.string().min(12).max(128);
export const otpCodeSchema = z
  .string()
  .transform(digitsOnly)
  .pipe(z.string().length(6));
export const mobileSchema = z
  .string()
  .transform(digitsOnly)
  .pipe(z.string().min(7).max(20));
export const schoolCodeSchema = z
  .string()
  .transform((value) => trimText(value).toUpperCase())
  .pipe(
    z
      .string()
      .min(2)
      .max(30)
      .regex(/^[A-Z0-9_-]+$/),
  );
export const settingGroupSchema = z
  .string()
  .transform(stripHtml)
  .pipe(z.string().min(1).max(80));
export const roleCodeSchema = z
  .string()
  .transform((value) => trimText(value).toUpperCase())
  .pipe(
    z
      .string()
      .min(2)
      .max(40)
      .regex(/^[A-Z][A-Z0-9_]+$/),
  );
export const permissionIdsSchema = z
  .array(z.number().int().positive())
  .max(100)
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Permission IDs must be unique.",
  );
export const userTypeSchema = z.enum(["STAFF", "PARENT", "STUDENT"]);
export const dateRangeSchema = z
  .object({
    from_date: z.string().date().optional().or(z.literal("")),
    to_date: z.string().date().optional().or(z.literal("")),
  })
  .refine(
    ({ from_date, to_date }) => !from_date || !to_date || from_date <= to_date,
    "Start date must not follow end date.",
  );
