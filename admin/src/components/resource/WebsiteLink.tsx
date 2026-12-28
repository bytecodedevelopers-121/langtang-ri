import { ExternalLink } from "lucide-react";

export function WebsiteLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
    >
      View on website
      <ExternalLink className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}
