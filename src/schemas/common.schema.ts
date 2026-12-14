import { z } from "zod";
import {
  digitsOnly,
  normalizeUsername,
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
export const otpCodeSchema = z
  .string()
  .transform(digitsOnly)
  .pipe(z.string().length(6));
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
export const dateRangeSchema = z
  .object({
    from_date: z.string().date().optional().or(z.literal("")),
    to_date: z.string().date().optional().or(z.literal("")),
  })
  .refine(
    ({ from_date, to_date }) => !from_date || !to_date || from_date <= to_date,
    "Start date must not follow end date.",
  );
