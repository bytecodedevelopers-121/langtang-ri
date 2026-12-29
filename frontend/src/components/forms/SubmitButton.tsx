import type { ReactNode } from "react";
import { ArrowIcon } from "@/components/ui/ArrowIcon";

interface SubmitButtonProps {
  children: ReactNode;
  isSending: boolean;
  /** Replaces the text while sending. */
  sending?: string;
  /** Instead of the arrow after the text. */
  icon?: ReactNode;
}

/** The pill-shaped button at the end of a form, with room above it for what went wrong. */
export function SubmitButton({ children, isSending, sending = "Sending…", icon, error }: SubmitButtonProps & { error: string }) {
  return (
    <>
      <p role="alert">{error && <strong className="mb-6 block rounded-xl border border-amber bg-[#fdf8f2] p-4 text-ink">{error}</strong>}</p>
      <button
        type="submit"
        disabled={isSending}
        className="inline-flex h-[58px] items-center justify-center gap-1.5 rounded-full bg-brand px-[30px] font-button text-[15px] text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
      >
        {icon}
        {isSending ? sending : children}
        {!icon && <ArrowIcon />}
      </button>
    </>
  );
}
