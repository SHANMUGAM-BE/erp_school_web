import { createAuthenticationUseCases } from "../features/auth/application/useCases";
import { authRepository } from "../features/auth/infrastructure/authRepository";
import { authSessionStorage } from "../features/auth/infrastructure/sessionStorage";
import type { TokenPair } from "../features/auth/domain/types";
import { configureAuthSessionHandlers } from "./apiClient";

const authentication = createAuthenticationUseCases(
  authRepository,
  authSessionStorage,
);

configureAuthSessionHandlers({
  getAccessToken: () => authSessionStorage.get()?.accessToken ?? null,
  hasRefreshToken: () => Boolean(authSessionStorage.get()?.refreshToken),
  refreshAccessToken: authentication.refreshAccessToken,
  clearSession: authSessionStorage.clear,
});

export const authService = {
  login: authentication.login,
  logout: authentication.logout,
};

export type { TokenPair };
