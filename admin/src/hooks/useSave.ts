import { useState } from "react";
import { getSaveErrorMessage } from "@/lib/apiError";
import { toast } from "@/store/toast.store";

/**
 * Turns a request into a form's `onSubmit`: resolves to whether it was saved, and keeps the message if not.
 * A toast shows it too, because the page may be scrolled far from where the message is.
 */
export function useSave() {
  const [error, setError] = useState<string | null>(null);

  const save =
    <V, R>(request: (values: V) => Promise<R>, onSaved?: (result: R, values: V) => void) =>
    async (values: V): Promise<boolean> => {
      setError(null);
      try {
        const result = await request(values);
        onSaved?.(result, values);
        return true;
      } catch (err) {
        const message = getSaveErrorMessage(err);
        setError(message);
        toast.error(message);
        return false;
      }
    };

  return { save, error, clearError: () => setError(null) };
}
