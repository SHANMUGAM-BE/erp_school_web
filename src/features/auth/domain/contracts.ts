import type { TokenPair } from "./types";

export interface AuthenticationRepository {
  login(username: string, password: string): Promise<TokenPair>;
  refresh(refreshToken: string): Promise<TokenPair>;
  logout(refreshToken: string): Promise<void>;
}

export interface SessionStore {
  get(): TokenPair | null;
  save(session: TokenPair): void;
  clear(): void;
}
