import axios, { AxiosHeaders } from "axios";
import { ApiException } from "../shared/api/ApiException";
import { unwrapApiResponse } from "../shared/api/envelope";

declare module "axios" {
  interface AxiosRequestConfig {
    _retry?: boolean;
  }
}

interface AuthSessionHandlers {
  getAccessToken(): string | null;
  hasRefreshToken(): boolean;
  refreshAccessToken(): Promise<string>;
  clearSession(): void;
}

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api/v1";
export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});
let refreshInFlight: Promise<string> | null = null;
let authSessionHandlers: AuthSessionHandlers | null = null;

export function configureAuthSessionHandlers(
  handlers: AuthSessionHandlers,
): void {
  authSessionHandlers = handlers;
}

apiClient.interceptors.request.use((config) => {
  const accessToken = authSessionHandlers?.getAccessToken();
  if (accessToken)
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    response.data = unwrapApiResponse(response.data, response.status);
    return response;
  },
  async (error: unknown) => {
    if (error instanceof ApiException) throw error;
    if (!axios.isAxiosError(error)) {
      throw new ApiException(
        "An unexpected API error occurred.",
        "UNEXPECTED_ERROR",
      );
    }
    const original = error.config;
    const url = original?.url ?? "";
    const isAuthEndpoint = /auth\/(login|refresh|logout)(?:[/?]|$)/.test(url);

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthEndpoint
    ) {
      original._retry = true;
      if (
        !authSessionHandlers ||
        !authSessionHandlers.hasRefreshToken()
      ) {
        authSessionHandlers?.clearSession();
        window.location.assign("/login");
        throw toApiException(error);
      }

      try {
        refreshInFlight ??= authSessionHandlers
          .refreshAccessToken()
          .finally(() => {
            refreshInFlight = null;
          });
        const accessToken = await refreshInFlight;
        original.headers = AxiosHeaders.from(original.headers);
        original.headers.set("Authorization", `Bearer ${accessToken}`);
        return await apiClient(original);
      } catch (refreshError) {
        authSessionHandlers.clearSession();
        window.location.assign("/login");
        throw toApiException(refreshError);
      }
    }

    throw toApiException(error);
  },
);

function toApiException(error: unknown): ApiException {
  if (error instanceof ApiException) return error;
  if (!axios.isAxiosError(error)) {
    return new ApiException(
      "An unexpected API error occurred.",
      "UNEXPECTED_ERROR",
    );
  }

  if (error.response) {
    try {
      unwrapApiResponse<unknown>(error.response.data, error.response.status);
    } catch (responseError) {
      if (responseError instanceof ApiException) return responseError;
      return new ApiException(
        "The server returned an invalid response.",
        "INVALID_API_RESPONSE",
        null,
        error.response.status,
      );
    }
    return new ApiException(
      "The request failed.",
      "HTTP_ERROR",
      null,
      error.response.status,
    );
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return new ApiException("The request timed out.", "TIMEOUT");
  }
  return new ApiException("Unable to reach the server.", "NETWORK_ERROR");
}

export function createResourceService<
  T,
  CreateInput = Partial<T>,
  UpdateInput = Partial<T>,
>(resourcePath: string) {
  return {
    list: async (): Promise<T[]> =>
      (await apiClient.get<T[]>(resourcePath)).data,
    get: async (id: string | number): Promise<T> =>
      (await apiClient.get<T>(`${resourcePath}/${id}`)).data,
    create: async (value: CreateInput): Promise<T> =>
      (await apiClient.post<T>(resourcePath, value)).data,
    update: async (id: string | number, value: UpdateInput): Promise<T> =>
      (await apiClient.put<T>(`${resourcePath}/${id}`, value)).data,
    patch: async (id: string | number, value: UpdateInput): Promise<T> =>
      (await apiClient.patch<T>(`${resourcePath}/${id}`, value)).data,
    remove: async (id: string | number): Promise<void> => {
      await apiClient.delete(`${resourcePath}/${id}`);
    },
  };
}
