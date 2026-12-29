type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** The API's own check (zod's), so that no address passes here and is refused there. */
const EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

const isControl = (element: Element): element is FormControl => element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement;

/** What its message is stored under. The buttons of a radio group share one. */
export const fieldKey = ({ id, name, type }: FormControl): string => (type === "radio" ? name : id || name);

/** What is wrong with a field, in words for the visitor. Follows its attributes (`required`, `min`, …), and refuses blank text, half an email address and phone numbers without digits. */
export function fieldProblem(field: FormControl): string | undefined {
  if (!field.willValidate) return undefined;
  const { validity, type } = field;
  const value = field.value.trim();
  if (validity.badInput) return type === "number" ? "Please enter a number." : "Please enter a full date.";
  if (validity.valueMissing || (field.required && !value)) {
    if (type === "checkbox") return "Please tick this box to continue.";
    if (type === "radio" || field instanceof HTMLSelectElement) return "Please choose one.";
    return type === "date" ? "Please choose a date." : "Please fill this in.";
  }
  if (!value) return undefined;
  if (type === "email" && !EMAIL.test(value)) return "Please enter a full email address, like name@example.com.";
  if (type === "tel") {
    const digits = value.replace(/\D/g, "").length;
    if (validity.patternMismatch || !/^\+?[0-9 ()-]+$/.test(value)) return "Please use digits, spaces, brackets and dashes only.";
    if (digits < 5 || digits > 15) return "Please enter a full phone number.";
  }
  if (field instanceof HTMLInputElement) {
    if (validity.rangeUnderflow) return type === "date" ? "Please choose a later date." : `Please enter ${field.min} or more.`;
    if (validity.rangeOverflow) return type === "date" ? "Please choose an earlier date." : `Please enter ${field.max} or less.`;
    if (validity.stepMismatch) return "Please enter a whole number.";
  }
  return validity.valid ? undefined : field.validationMessage;
}

/** The fields that need another look, in the order of the page. */
export function formProblems(form: HTMLFormElement): { field: FormControl; key: string; message: string }[] {
  return [...form.elements].flatMap((field) => {
    const message = isControl(field) && fieldProblem(field);
    return message ? [{ field, key: fieldKey(field), message }] : [];
  });
}
