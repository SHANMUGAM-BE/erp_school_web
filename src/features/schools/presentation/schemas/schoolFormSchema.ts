import { z } from "zod";
import type { SchoolWriteData } from "../../domain/types/SchoolWriteData";
import { schoolCodeSchema } from "../../../../schemas/common.schema";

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
}) satisfies z.ZodType<SchoolWriteData, SchoolWriteData>;

export type SchoolForm = z.infer<typeof schoolFormSchema>;
export type SchoolFormInput = z.input<typeof schoolFormSchema>;
