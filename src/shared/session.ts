import type { TokenPair } from "./types";

const key = "school-erp.session";
export function getSession(): TokenPair | null {
  const raw = sessionStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TokenPair;
  } catch {
    sessionStorage.removeItem(key);
    return null;
  }
}
export const saveSession = (session: TokenPair): void => {
  sessionStorage.setItem(key, JSON.stringify(session));
};
export const clearSession = (): void => {
  sessionStorage.removeItem(key);
};
export const hasPermission = (permission: string): boolean => {
  const session = getSession();
  return Boolean(
    session &&
    (session.user.roles.includes("SUPER_ADMIN") ||
      session.user.permissions.includes(permission)),
  );
};
