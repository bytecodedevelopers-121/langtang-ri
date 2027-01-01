import { WEBSITE } from "@/constants/WEBSITE";

interface GooglePreviewProps {
  title: string;
  /** e.g. "/packages/langtang-valley" */
  path: string;
  description: string;
}

/** Roughly how a page looks among the results. Google may shorten it further, or choose other words. */
export function GooglePreview({ title, path, description }: GooglePreviewProps) {
  const address = (WEBSITE.file(path) ?? path).replace(/^https?:\/\//, "").split("/").filter(Boolean).join(" › ");
  return (
    <figure aria-label="Google preview" className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="truncate text-xs text-gray-600">{address}</p>
      <p className="mt-1 line-clamp-1 text-lg leading-snug break-words text-[#1a0dab]">{title}</p>
      <p className="mt-1 line-clamp-2 text-sm break-words text-gray-600">{description}</p>
    </figure>
  );
}
