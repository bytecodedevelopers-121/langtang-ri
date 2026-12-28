import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { env } from "@/lib/env";

function secretMatches(given: string | null): boolean {
  if (!env.REVALIDATION_SECRET || !given) return false;
  const [a, b] = [Buffer.from(given), Buffer.from(env.REVALIDATION_SECRET)];
  return a.length === b.length && timingSafeEqual(a, b);
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

/** Called by backend/src/lib/revalidate-frontend.ts after an edit in the admin. */
export async function POST(request: Request) {
  if (!secretMatches(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { tags?: unknown; paths?: unknown } | null;
  const tags = strings(body?.tags);
  const paths = strings(body?.paths);

  // Expire at once: the next visitor should see the edit, not one more stale page.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  for (const path of paths) revalidatePath(path);

  return Response.json({ revalidated: true, tags, paths });
}
