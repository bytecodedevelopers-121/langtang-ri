import { cookies, draftMode } from "next/headers";
import { previewCookie, previewCookieOptions, previewPaths } from "@/features/site-pages/lib/preview-cookie";
import { env } from "@/lib/env";

/** Ends every preview, and shows the published version of the same page. A POST, so that nothing which merely loads links can do it. */
export async function POST(request: Request) {
  const from = (await request.formData().catch(() => null))?.get("path");
  const path = [...previewPaths.values()].find((known) => known === from) ?? "/";
  (await draftMode()).disable();
  const store = await cookies();
  for (const page of previewPaths.keys()) store.set(previewCookie(page), "", { ...previewCookieOptions, maxAge: 0 });
  return new Response(null, { status: 303, headers: { Location: new URL(path, env.SITE_URL).href } });
}
