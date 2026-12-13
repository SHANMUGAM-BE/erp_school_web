import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { clearSession, getSession, saveSession } from "../shared/session";
import type { TokenPair } from "../shared/types";

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}
const baseURL = import.meta.env.VITE_API_BASE_URL || "/api/v1";
export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});
let refreshInFlight: Promise<string> | null = null;

apiClient.interceptors.request.use((config) => {
  const session = getSession();
  if (session?.accessToken)
    config.headers.set("Authorization", `Bearer ${session.accessToken}`);
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const original = error.config as RetriableConfig | undefined;
    const url = original?.url ?? "";
    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      /auth\/(login|refresh|logout)/.test(url)
    )
      throw error;
    original._retry = true;
    const session = getSession();
    if (!session?.refreshToken) {
      clearSession();
      window.location.assign("/login");
      throw error;
    }
    try {
      refreshInFlight ??= axios
        .post<TokenPair>(`${baseURL}/auth/refresh`, {
          refreshToken: session.refreshToken,
        })
        .then(({ data }) => {
          saveSession(data);
          return data.accessToken;
        })
        .finally(() => {
          refreshInFlight = null;
        });
      const accessToken = await refreshInFlight;
      original.headers = AxiosHeaders.from(original.headers);
      original.headers.set("Authorization", `Bearer ${accessToken}`);
      return await apiClient(original);
    } catch (refreshError) {
      clearSession();
      window.location.assign("/login");
      throw refreshError;
    }
  },
);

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
