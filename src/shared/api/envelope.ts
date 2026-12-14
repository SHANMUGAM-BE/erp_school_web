import { ApiException } from "./ApiException";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function invalidResponse(statusCode?: number): ApiException {
  return new ApiException(
    "The server returned an invalid response.",
    "INVALID_API_RESPONSE",
    null,
    statusCode,
  );
}

export function unwrapApiResponse<T>(
  value: unknown,
  statusCode?: number,
): T {
  if (
    !isRecord(value) ||
    typeof value.status !== "boolean" ||
    typeof value.message !== "string" ||
    !value.message.trim() ||
    !("data" in value) ||
    !("error" in value)
  ) {
    throw invalidResponse(statusCode);
  }

  if (value.status) {
    if (value.error !== null) throw invalidResponse(statusCode);
    return value.data as T;
  }

  const apiError = value.error;
  if (
    value.data !== null ||
    !isRecord(apiError) ||
    typeof apiError.code !== "string" ||
    !apiError.code.trim() ||
    !("details" in apiError)
  ) {
    throw invalidResponse(statusCode);
  }

  throw new ApiException(
    value.message,
    apiError.code,
    apiError.details,
    statusCode,
  );
}
