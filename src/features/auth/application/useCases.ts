import { AuthenticationError } from "../domain/AuthenticationError";
import type {
  AuthenticationRepository,
  SessionStore,
} from "../domain/contracts";
import type { TokenPair } from "../domain/types";

export function createAuthenticationUseCases(
  repository: AuthenticationRepository,
  sessions: SessionStore,
) {
  return {
    async login(username: string, password: string): Promise<TokenPair> {
      const session = await repository.login(username, password);
      sessions.save(session);
      return session;
    },

    async refreshAccessToken(): Promise<string> {
      const session = sessions.get();
      if (!session?.refreshToken) {
        throw new AuthenticationError(
          "A valid refresh token is not available.",
          "SESSION_REQUIRED",
        );
      }

      const refreshedSession = await repository.refresh(session.refreshToken);
      sessions.save(refreshedSession);
      return refreshedSession.accessToken;
    },

    async logout(): Promise<void> {
      const session = sessions.get();
      try {
        if (session?.refreshToken) {
          await repository.logout(session.refreshToken);
        }
      } finally {
        sessions.clear();
      }
    },
  };
}
