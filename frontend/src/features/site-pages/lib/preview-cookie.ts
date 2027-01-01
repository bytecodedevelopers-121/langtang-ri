import "server-only";
import { routes } from "@/config/routes";
import { env } from "@/lib/env";

/** Holds the pass that lets this website read one page's draft, so several pages can be previewed at once. Set by api/preview. */
export const previewCookie = (page: string) => `langtang-preview-${page}`;

/** The pages that can be previewed, and where each one is. */
export const previewPaths = new Map<string, string>([["home", routes.home], ["about", routes.about], ["managing-director", routes.managingDirector], ["permits-and-costs", routes.permits], ["exclusive-vehicles", routes.exclusiveVehicles]]);

const isHttps = env.SITE_URL.startsWith("https:");

export const previewCookieOptions = {
  httpOnly: true,
  path: "/",
  secure: isHttps,
  // The admin shows the preview in a frame. "none" is what lets it work from another domain, and it needs https.
  sameSite: isHttps ? ("none" as const) : ("lax" as const),
};
