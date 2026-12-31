import { useEffect, useRef, useState, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { toast } from "@/store/toast.store";

/** What a create or edit screen gives its form. `onSubmit` says whether it was saved. */
export interface RecordFormProps<V> {
  onSubmit: (values: V) => Promise<boolean>;
  submitLabel: string;
}

interface FormShellProps<F extends FieldValues> {
  form: UseFormReturn<F>;
  onSubmit: (values: F) => Promise<boolean>;
  submitLabel: string;
  children: ReactNode;
}

/** Brings the first problem and its message into view, also from a closed part of the form or a text editor. */
function showFirstError(form: HTMLFormElement) {
  const field = form.querySelector<HTMLElement>('[aria-invalid="true"], [data-form-error]');
  if (!field) return;
  // A row can be inside another one.
  for (let row = field.closest("details"); row; row = row.parentElement?.closest("details") ?? null) {
    if (row.open) continue;
    const closed = row;
    // At once: while it still unfolds, the field isn’t yet where it will be.
    closed.dataset.instant = "";
    closed.open = true;
    setTimeout(() => delete closed.dataset.instant, 300);
  }
  field.focus({ preventScroll: true });
  const note = document.getElementById(field.getAttribute("aria-describedby") ?? "");
  (note ?? field).scrollIntoView({ block: "center" });
}

/** Around every full-page form: saves, stops work offline, warns before losing changes, and keeps the save button in view. */
export function FormShell<F extends FieldValues>({ form, onSubmit, submitLabel, children }: FormShellProps<F>) {
  const { isOnline } = useOnlineStatus();
  const { isDirty, isSubmitting } = form.formState;
  const element = useRef<HTMLFormElement>(null);
  const [refusals, setRefusals] = useState(0);
  const [hasSaved, setHasSaved] = useState(false);
  useUnsavedChangesGuard(isDirty && !isSubmitting);

  const save = form.handleSubmit(async (values) => {
    // What was saved becomes the starting point. If saving failed, the changes still count as unsaved.
    if (!(await onSubmit(values))) return;
    form.reset(form.getValues());
    setHasSaved(true);
  }, () => {
    toast.error("Not saved. Please check the fields marked in red.");
    setRefusals((count) => count + 1);
  });

  // After the messages are on the page, and after react-hook-form has moved the focus: it skips text editors.
  useEffect(() => {
    if (refusals === 0) return;
    const timer = setTimeout(() => element.current && showFirstError(element.current), 50);
    return () => clearTimeout(timer);
  }, [refusals]);

  return (
    <form ref={element} onSubmit={save} noValidate>
      {!isOnline && <div className="mb-6"><Alert variant="warning" message="You are offline. Changes are disabled." /></div>}
      <fieldset disabled={!isOnline} className="min-w-0 space-y-6">
        {children}
        <div className="sticky -bottom-6 z-10 -mx-6 -mb-6 flex items-center justify-end gap-4 rounded-b-xl border-t border-gray-100 bg-white px-6 py-4">
          {isDirty && !isSubmitting && <p className="flex items-center gap-1.5 text-xs text-gray-500"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-500" />You have unsaved changes</p>}
          {hasSaved && !isDirty && <p className="flex items-center gap-1.5 text-xs text-green-700"><CircleCheck aria-hidden="true" className="h-3.5 w-3.5" />All changes saved</p>}
          <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
        </div>
      </fieldset>
    </form>
  );
}
