import type { TokenPair } from "./types";

export function hasPermission(
  session: TokenPair | null,
  permission: string,
): boolean {
  return Boolean(
    session &&
      (session.user.roles.includes("SUPER_ADMIN") ||
        session.user.permissions.includes(permission)),
  );
}
