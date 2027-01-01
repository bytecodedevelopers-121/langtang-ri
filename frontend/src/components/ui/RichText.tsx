import { cn } from "@/lib/utils";

interface RichTextProps {
  /** Already cleaned by `toRichHtml`. */
  html: string;
  className?: string;
}

/** A text written in the admin's editor. It takes its size and colour from where it stands. */
export function RichText({ html, className }: RichTextProps) {
  if (!html) return null;
  return <div className={cn("rich-text", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** One point of a list, already cleaned by `toRichItem`. */
export function RichTextItem({ html }: { html: string }) {
  return <span className="rich-text min-w-0" dangerouslySetInnerHTML={{ __html: html }} />;
}
