"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type KeyboardEventHandler, type ReactNode } from "react";

export const dialogControl = "grid size-12 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25";

interface FullScreenDialogProps {
  /** Names the dialog for screen readers. */
  label: string;
  heading: ReactNode;
  closeLabel: string;
  onClose: () => void;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  children: ReactNode;
}

/** Shell for the photo and video viewers. The native dialog handles Escape, focus trapping and focus return. */
export function FullScreenDialog({ label, heading, closeLabel, onClose, onKeyDown, children }: FullScreenDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      // Fires once the browser has closed the dialog and put focus back. Still open means React only re-ran the effect.
      onClose={(event) => !event.currentTarget.open && onClose()}
      onKeyDown={onKeyDown}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 text-white"
    >
      <div className="flex h-full flex-col p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <p aria-live="polite">{heading}</p>
          <button type="button" aria-label={closeLabel} onClick={() => dialog.current?.close()} className={dialogControl}><X aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
