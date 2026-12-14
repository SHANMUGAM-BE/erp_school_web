import { apiClient } from "../../../services/apiClient";
import { AuthenticationError } from "../domain/AuthenticationError";
import type { AuthenticationRepository } from "../domain/contracts";
import type { TokenPair } from "../domain/types";
import { tokenPairSchema } from "./sessionStorage";

function toTokenPair(value: unknown): TokenPair {
  const parsed = tokenPairSchema.safeParse(value);
  if (!parsed.success) {
    throw new AuthenticationError(
      "The authentication service returned an invalid session.",
      "INVALID_TOKEN_PAIR",
    );
  }
  return parsed.data;
}

export const authRepository: AuthenticationRepository = {
  async login(username, password) {
    const { data } = await apiClient.post<unknown>("/auth/login", {
      username,
      password,
    });
    return toTokenPair(data);
  },

  async refresh(refreshToken) {
    const { data } = await apiClient.post<unknown>("/auth/refresh", {
      refreshToken,
    });
    return toTokenPair(data);
  },

  async logout(refreshToken) {
    await apiClient.post<unknown>("/auth/logout", { refreshToken });
  },
};
