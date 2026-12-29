"use client";

import { createContext, use } from "react";

interface FormState {
  /** What is wrong, by the field's key. */
  problems: Record<string, string>;
  /** How often the form was sent. A captcha answer works only once, so each try needs a new one. */
  tries: number;
}

/** Filled by CheckedForm. Fields outside one have no problems. */
export const FormStateContext = createContext<FormState>({ problems: {}, tries: 0 });

export const useFormState = (): FormState => use(FormStateContext);

/** For a field: marks it and names its message for screen readers. */
export function useProblemProps(key: string | undefined) {
  const { problems } = useFormState();
  return key && problems[key] ? { "aria-invalid": true, "aria-describedby": `${key}-problem` } : {};
}
