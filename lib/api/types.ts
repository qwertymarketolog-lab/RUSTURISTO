export type ApiErrorCode = "NETWORK" | "HTTP" | "INVALID_RESPONSE" | "ABORTED";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  status?: number;
}

export type ApiResult<T> =
  | { ok: true; data: T; status: number }
  | { ok: false; error: ApiError };

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  /** Request bodies are JSON-encoded by the API client. */
  body?: unknown;
}

export interface ApiClient {
  request<T>(path: string, options?: ApiRequestOptions): Promise<ApiResult<T>>;
}
