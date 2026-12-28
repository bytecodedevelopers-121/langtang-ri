import { useState } from "react";
import { getErrorMessage } from "@/lib/apiError";

/** Turns a request into a form's `onSubmit`: resolves to whether it was saved, and keeps the message if not. */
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
        setError(getErrorMessage(err));
        return false;
      }
    };

  return { save, error, clearError: () => setError(null) };
}
