import { getPackage, getPackageDetails } from "@/features/packages/api/get-package-details";
import type { PackageHeroData } from "@/features/packages/types/package-hero.types";

/** The top of a package page, for the popup on the home page. */
export async function GET(_request: Request, { params }: RouteContext<"/api/packages/[slug]/hero">) {
  const item = await getPackage((await params).slug);
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });

  const details = await getPackageDetails(item);
  const { name, image, imageAlt } = item;
  return Response.json({ item: { name, image, imageAlt }, route: details?.route ?? null } satisfies PackageHeroData);
}
