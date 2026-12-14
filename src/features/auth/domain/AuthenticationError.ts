export type AuthenticationErrorCode =
  | "INVALID_SESSION"
  | "INVALID_TOKEN_PAIR"
  | "SESSION_REQUIRED";

export class AuthenticationError extends Error {
  constructor(
    message: string,
    readonly code: AuthenticationErrorCode,
  ) {
    super(message);
    this.name = "AuthenticationError";
  }
}
