import type { ReactNode } from "react";

interface UploadCardProps {
  number: number;
  title: string;
  description: string;
  children: ReactNode;
}

/** One numbered box of the album form. */
export function UploadCard({ number, title, description, children }: UploadCardProps) {
  const id = `album-step-${number}`;
  return (
    <section aria-labelledby={id} className="rounded-3xl border border-[#e7d8d6] bg-white p-5 sm:p-8">
      <div className="flex items-center gap-2 border-b border-[#e7d8d6] pb-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm text-white">{number}</span>
        <div className="min-w-0">
          <h2 id={id} className="font-display text-xl font-light text-ink">{title}</h2>
          <p className="mt-1 text-sm">{description}</p>
        </div>
      </div>
      <div className="pt-6">{children}</div>
    </section>
  );
}
