import type { ApiClient, ApiError, ApiRequestOptions, ApiResult } from "./types";

export interface CreateApiClientOptions {
  /** Absolute HTTP(S) API origin, supplied by the application environment. */
  baseUrl: string;
  /** Injectable fetch boundary for tests and non-browser runtimes. */
  fetcher?: typeof fetch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readErrorMessage(value: unknown, fallback: string): string {
  if (isRecord(value) && typeof value.message === "string" && value.message.trim()) {
    return value.message;
  }
  if (isRecord(value) && typeof value.error === "string" && value.error.trim()) {
    return value.error;
  }
  return fallback;
}

function normalizeBaseUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("API baseUrl must be an absolute HTTP(S) URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("API baseUrl must use HTTP or HTTPS.");
  }
  url.pathname = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
  url.search = "";
  url.hash = "";
  return url;
}

/**
 * Small typed transport boundary. It deliberately knows no endpoint names:
 * endpoint paths must come from an approved backend contract.
 */
export function createApiClient({ baseUrl, fetcher = fetch }: CreateApiClientOptions): ApiClient {
  const base = normalizeBaseUrl(baseUrl);

  return {
    async request<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResult<T>> {
      let url: URL;
      try {
        url = new URL(path.replace(/^\/+/, ""), base);
      } catch {
        return {
          ok: false,
          error: { code: "INVALID_RESPONSE", message: "Некорректный адрес API." },
        };
      }

      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
        return {
          ok: false,
          error: { code: "INVALID_RESPONSE", message: "Запрос за пределы базового API-адреса запрещён." },
        };
      }

      const headers = new Headers(options.headers);
      const hasBody = options.body !== undefined;
      if (hasBody && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      const init: RequestInit = {
        ...options,
        headers,
        body: hasBody ? JSON.stringify(options.body) : undefined,
      };

      try {
        const response = await fetcher(url.toString(), init);
        if (!response.ok) {
          const payload: unknown = await response.json().catch(() => null);
          const error: ApiError = {
            code: "HTTP",
            message: readErrorMessage(payload, response.statusText || "Ошибка API."),
            status: response.status,
          };
          return { ok: false, error };
        }

        if (response.status === 204) {
          return { ok: true, data: undefined as T, status: response.status };
        }

        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.toLowerCase().includes("application/json")) {
          return {
            ok: false,
            error: {
              code: "INVALID_RESPONSE",
              message: "API вернул ответ в неожиданном формате.",
              status: response.status,
            },
          };
        }

        try {
          const data: T = await response.json();
          return { ok: true, data, status: response.status };
        } catch {
          return {
            ok: false,
            error: {
              code: "INVALID_RESPONSE",
              message: "Не удалось разобрать JSON-ответ API.",
              status: response.status,
            },
          };
        }
      } catch (cause) {
        const aborted =
          (cause instanceof Error && cause.name === "AbortError") ||
          (isRecord(cause) && cause.name === "AbortError");
        return {
          ok: false,
          error: {
            code: aborted ? "ABORTED" : "NETWORK",
            message: aborted ? "Запрос отменён." : "Не удалось связаться с API.",
          },
        };
      }
    },
  };
}
