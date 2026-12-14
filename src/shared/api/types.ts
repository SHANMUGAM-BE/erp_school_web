export interface ApiSuccess<T> {
  status: true;
  message: string;
  data: T;
  error: null;
}

export interface ApiErrorDetail {
  code: string;
  details: unknown;
}

export interface ApiError {
  status: false;
  message: string;
  data: null;
  error: ApiErrorDetail;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
