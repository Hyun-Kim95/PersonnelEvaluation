export type ApiError = { code: string; message: string; details?: Record<string, unknown> };

export type ApiListMeta = { page: number; pageSize: number; total: number };

export type ApiResult<T> = {
  data?: T;
  meta?: ApiListMeta;
  error?: ApiError;
};

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    credentials: "include",
  });
  const json = await res.json();
  if (!res.ok) return { error: json.error as ApiError };
  return json as ApiResult<T>;
}

export async function apiFetchOrThrow<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const result = await apiFetch<T>(path, init);
  if (result.error) throw new Error(result.error.message);
  return result.data as T;
}
