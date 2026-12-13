import { apiClient } from "./apiClient";
import { clearSession, getSession, saveSession } from "../shared/session";
import type { TokenPair } from "../shared/types";

export const authService = {
  async login(username: string, password: string): Promise<TokenPair> {
    const { data } = await apiClient.post<TokenPair>("/auth/login", {
      username,
      password,
    });
    saveSession(data);
    return data;
  },
  async logout(): Promise<void> {
    const session = getSession();
    try {
      if (session?.refreshToken)
        await apiClient.post("/auth/logout", {
          refreshToken: session.refreshToken,
        });
    } finally {
      clearSession();
    }
  },
};
