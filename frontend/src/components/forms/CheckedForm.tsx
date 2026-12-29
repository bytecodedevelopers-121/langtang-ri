"use client";

import { useState, type InputEvent, type ReactNode, type SubmitEvent } from "react";
import { CAPTCHA_FIELD } from "./Captcha";
import { fieldKey, fieldProblem, formProblems } from "./field-problem";
import { FormStateContext } from "./form-state";

interface CheckedFormProps {
  /** Called once nothing is wrong. Resolve with false if nothing was sent after all. */
  onSubmit: (form: FormData) => Promise<boolean | void>;
  className?: string;
  children: ReactNode;
}

/** A form that explains mistakes under the fields instead of in the browser's own pop-ups, and moves to the first one. */
export function CheckedForm({ onSubmit, className, children }: CheckedFormProps) {
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [tries, setTries] = useState(0);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const found = formProblems(form);
    const captcha = form.elements.namedItem(CAPTCHA_FIELD);
    const isUnchecked = captcha instanceof HTMLInputElement && !captcha.value;
    // Reversed, so that the first button of a radio group has the say.
    setProblems({
      ...Object.fromEntries(found.map(({ key, message }) => [key, message]).reverse()),
      ...(isUnchecked && { [CAPTCHA_FIELD]: "Please wait until the security check is done, then try again." }),
    });
    found[0]?.field.focus();
    if (found.length > 0 || isUnchecked) return;
    if ((await onSubmit(new FormData(form))) !== false) setTries((count) => count + 1);
  };

  // A message goes as soon as the mistake is corrected, and not before.
  const recheck = ({ target }: InputEvent<HTMLFormElement>) => {
    const field = target as EventTarget;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
    const key = fieldKey(field);
    if (!problems[key]) return;
    const others = Object.entries(problems).filter(([other]) => other !== key);
    const message = fieldProblem(field);
    setProblems(Object.fromEntries(message ? [...others, [key, message]] : others));
  };

  return (
    <FormStateContext value={{ problems, tries }}>
      <form noValidate onSubmit={submit} onInput={recheck} className={className}>{children}</form>
    </FormStateContext>
  );
}
