import { z } from "zod";
import { AuthenticationError } from "../domain/AuthenticationError";
import type { SessionStore } from "../domain/contracts";
import type { TokenPair } from "../domain/types";

const sessionUserSchema = z.object({
  userId: z.string().min(1),
  schoolId: z.string().min(1),
  tenantId: z.string().min(1),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
});

export const tokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  user: sessionUserSchema,
});

const key = "school-erp.session";

function removeStoredSession(): void {
  sessionStorage.removeItem(key);
}

export const authSessionStorage: SessionStore = {
  get(): TokenPair | null {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;

    let value: unknown;
    try {
      value = JSON.parse(raw) as unknown;
    } catch {
      removeStoredSession();
      return null;
    }

    const parsed = tokenPairSchema.safeParse(value);
    if (!parsed.success) {
      removeStoredSession();
      return null;
    }
    return parsed.data;
  },

  save(session: TokenPair): void {
    const parsed = tokenPairSchema.safeParse(session);
    if (!parsed.success) {
      throw new AuthenticationError(
        "The authentication session is invalid.",
        "INVALID_TOKEN_PAIR",
      );
    }
    sessionStorage.setItem(key, JSON.stringify(parsed.data));
  },

  clear: removeStoredSession,
};
