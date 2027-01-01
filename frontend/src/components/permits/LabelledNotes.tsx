import type { LabelledNote } from "@/features/site-pages/types/permits.types";

export function LabelledNotes({ notes }: { notes: LabelledNote[] }) {
  return (
    <ul className="mt-6 list-disc space-y-5 pl-6 leading-[26px] tracking-[0.01em]">
      {notes.map(({ label, text }, index) => <li key={index}><strong>{label}</strong>: {text}</li>)}
    </ul>
  );
}
