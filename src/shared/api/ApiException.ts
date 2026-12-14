export class ApiException extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly details: unknown = null,
    readonly statusCode?: number,
  ) {
    super(message);
    this.name = "ApiException";
  }
}
