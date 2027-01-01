import "server-only";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { apiGet, ApiNoDataError } from "@/lib/api/api-client";
import { isProduction } from "@/lib/env";

interface Redirect {
  destination: string;
  isPermanent: boolean;
}

/** On the live site a failed call throws, so that a short API outage never tells Google that a page is gone. */
async function findRedirect(path: string): Promise<Redirect | null> {
  try {
    return await apiGet<Redirect>(`/redirects/resolve?path=${encodeURIComponent(path)}`, { tags: ["redirects"] });
  } catch (error) {
    if (error instanceof ApiNoDataError) return null;
    if (isProduction) throw error;
    console.error(`[api] ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** For an address without a page: leads on to where the admin's Redirects send it, or else shows "not found". */
export async function redirectOrNotFound(path: string): Promise<never> {
  const found = await findRedirect(path);
  if (!found) notFound();
  if (found.isPermanent) permanentRedirect(found.destination);
  redirect(found.destination);
}
