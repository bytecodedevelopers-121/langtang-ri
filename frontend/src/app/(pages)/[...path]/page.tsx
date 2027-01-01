import { redirectOrNotFound } from "@/lib/seo/redirect-or-not-found";

function decoded(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

/** Every address no other page has, such as one from the old website. */
export default async function UnknownPage({ params }: PageProps<"/[...path]">) {
  const { path } = await params;
  return redirectOrNotFound(`/${path.map(decoded).join("/")}`);
}
