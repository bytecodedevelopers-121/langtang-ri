import type { ReactNode } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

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

/** Around every full-page form: saves, stops work offline, warns before losing changes, and keeps the save button in view. */
export function FormShell<F extends FieldValues>({ form, onSubmit, submitLabel, children }: FormShellProps<F>) {
  const { isOnline } = useOnlineStatus();
  const { isDirty, isSubmitting } = form.formState;
  useUnsavedChangesGuard(isDirty && !isSubmitting);

  const save = form.handleSubmit(async (values) => {
    // What was saved becomes the starting point. If saving failed, the changes still count as unsaved.
    if (await onSubmit(values)) form.reset(form.getValues());
  });

  return (
    <form onSubmit={save} noValidate>
      {!isOnline && <div className="mb-6"><Alert variant="warning" message="You are offline. Changes are disabled." /></div>}
      <fieldset disabled={!isOnline} className="min-w-0 space-y-6">
        {children}
        <div className="sticky bottom-0 z-10 -mx-6 -mb-6 flex items-center justify-end gap-4 rounded-b-xl border-t border-gray-100 bg-white px-6 py-4">
          {isDirty && !isSubmitting && <p className="text-xs text-gray-500">You have unsaved changes</p>}
          <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
        </div>
      </fieldset>
    </form>
  );
}
