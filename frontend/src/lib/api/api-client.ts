import "server-only";
import { env } from "@/lib/env";
import type { ApiEnvelope } from "@/types/api.types";

interface ApiGetOptions {
  /** Cache tags. The API clears these when the matching content is edited in the admin. */
  tags: string[];
  /** Seconds before the cached copy is refreshed anyway. */
  revalidate?: number;
}

/** The API answered, but with an error such as 404. */
export class ApiStatusError extends Error {
  constructor(path: string, readonly status: number) {
    super(`GET ${path} failed with ${status}`);
  }
}

/** The API answered that there is nothing. */
export class ApiNoDataError extends Error {}

/** GETs a public API path and returns its `data`. Throws on any failure. */
export async function apiGet<T>(path: string, { tags, revalidate = 300 }: ApiGetOptions): Promise<T> {
  const response = await fetch(`${env.API_URL}${path}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
    next: { tags, revalidate },
  });
  if (!response.ok) throw new ApiStatusError(path, response.status);

  const body = (await response.json()) as ApiEnvelope<T>;
  if (body.status !== "success" || body.data === null) {
    throw new ApiNoDataError(`GET ${path} returned no data: ${body.message}`);
  }
  return body.data;
}

/** Like `apiGet`, but logs the failure and returns `fallback` so one failed call can't take a page down. */
export async function apiGetOr<T>(path: string, options: ApiGetOptions, fallback: T): Promise<T> {
  try {
    return await apiGet<T>(path, options);
  } catch (error) {
    console.error(`[api] ${error instanceof Error ? error.message : String(error)}`);
    return fallback;
  }
}
