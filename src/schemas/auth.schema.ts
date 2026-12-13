import { z } from "zod";
import { usernameSchema } from "./common.schema";

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1).max(128),
});
export const forgotPasswordSchema = z.object({ username: usernameSchema });
export type LoginForm = z.infer<typeof loginSchema>;
