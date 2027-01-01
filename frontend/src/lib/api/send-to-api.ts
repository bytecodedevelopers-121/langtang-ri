import type { ApiEnvelope } from "@/types/api.types";

/** Without a `status` there was no answer, so it may have been saved all the same. */
export type SendResult<T> = { data: T } | { error: string; status?: number; errors?: ApiEnvelope<T>["errors"] };

interface SendOptions {
  /** Shown when the API gives no reason that a visitor would understand. */
  failed: string;
  /** Statuses whose message from the API is worded for the visitor. */
  explained: number[];
  timeoutMs?: number;
}

/** POSTs a form from the browser, so the API sees each visitor's own address when it limits repeats. */
export async function sendToApi<T>(path: string, body: object, { failed, explained, timeoutMs = 20_000 }: SendOptions): Promise<SendResult<T>> {
  const isForm = body instanceof FormData;
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "")}${path}`, {
      method: "POST",
      headers: { Accept: "application/json", ...(!isForm && { "Content-Type": "application/json" }) },
      body: isForm ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const { data, message, errors } = (await response.json()) as ApiEnvelope<T>;
    if (response.ok) return { data: data as T };
    return { error: explained.includes(response.status) ? message : failed, status: response.status, errors };
  } catch {
    return { error: failed };
  }
}
