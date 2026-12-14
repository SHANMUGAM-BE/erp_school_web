import { z } from "zod";
import { digitsOnly } from "../../../../utility/sanitizer";
import type { UserCreateData } from "../../domain/types/UserCreateData";

const mobileSchema = z
  .string()
  .transform(digitsOnly)
  .pipe(z.string().min(7).max(20));

const passwordSchema = z.string().min(12).max(128);
const userTypeSchema = z.enum(["STAFF", "PARENT", "STUDENT"]);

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
}) satisfies z.ZodType<UserCreateData>;

export type UserForm = z.infer<typeof userSchema>;
