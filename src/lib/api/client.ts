/**
 * Client for the shared REST API (`/api/v1`, surgamcapital-api), the same one the mobile app uses.
 * Replies are `{ success, data }` or `{ success: false, error: { code, message } }`.
 * An expired access token is refreshed once and the request repeated.
 */
import { getApiBaseUrl } from "@/lib/api-base";
import { firebaseAuthEnabled } from "@/lib/firebase";
import { firebaseAuthApi } from "@/lib/auth/firebase-auth";
import {
  clearSession,
  getInvestorToken,
  getRefreshToken,
  setSession,
  type Tokens,
} from "@/lib/mf/session";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
};

function send(path: string, options: ApiOptions, token: string | null) {
  const form =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  return fetch(`${getApiBaseUrl()}/api/v1${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body !== undefined && !form
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body:
      options.body === undefined
        ? undefined
        : form
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  });
}

async function read<T>(res: Response): Promise<T> {
  const json = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: { code: string; message: string };
  } | null;
  if (res.ok && json?.success) return json.data as T;
  throw new ApiError(
    res.status,
    json?.error?.code ?? "HTTP_ERROR",
    json?.error?.message ?? "Something went wrong. Please try again.",
  );
}

let refreshing: Promise<boolean> | null = null;

/** A refresh token works only once, so concurrent requests share one refresh. */
function refresh(): Promise<boolean> {
  refreshing ??= (async () => {
    if (firebaseAuthEnabled) {
      try {
        return await firebaseAuthApi.refreshToken();
      } finally {
        refreshing = null;
      }
    }
    const refreshToken = getRefreshToken();
    if (!refreshToken) return false;
    try {
      setSession(
        await read<Tokens>(
          await send(
            "/auth/refresh",
            { method: "POST", body: { refreshToken } },
            null,
          ),
        ),
      );
      return true;
    } catch (err) {
      // Another tab may have used the token first; only forget a session the server has ended.
      if (getRefreshToken() !== refreshToken) return true;
      if (err instanceof ApiError && err.status === 401) clearSession();
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export async function api<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const token =
    path.startsWith("/auth/") && path !== "/auth/logout"
      ? null
      : getInvestorToken();
  let res = await send(path, options, token);
  if (res.status === 401 && token) {
    if (await refresh()) res = await send(path, options, getInvestorToken());
    else if (!getRefreshToken()) res = await send(path, options, null);
  }
  return read<T>(res);
}
