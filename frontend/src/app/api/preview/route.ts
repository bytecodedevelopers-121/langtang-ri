import { cookies, draftMode } from "next/headers";
import { fetchDraft } from "@/features/site-pages/api/get-page-content";
import { previewCookie, previewCookieOptions, previewPaths } from "@/features/site-pages/lib/preview-cookie";
import { env } from "@/lib/env";

const refuse = (message: string, status: number) => new Response(message, { status, headers: { "Cache-Control": "no-store" } });

/** The admin opens this address to show a draft. The API made the pass in it, and the API checks it. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const [page, token] = [params.get("page") ?? "", params.get("token")];
  const path = previewPaths.get(page);
  if (!path || !token) return refuse("This preview link is not complete. Open the preview again from the admin.", 400);

  const draft = await fetchDraft(page, token).catch(() => undefined);
  if (draft === undefined) return refuse("The preview can't be loaded right now. Please try again in a moment.", 502);
  if (draft === null) return refuse("This preview has expired. Open it again from the admin.", 401);

  (await draftMode()).enable();
  (await cookies()).set(previewCookie(page), token, previewCookieOptions);
  return new Response(null, { status: 307, headers: { Location: new URL(path, env.SITE_URL).href, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
