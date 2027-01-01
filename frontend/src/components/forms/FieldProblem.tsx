import { useFormState } from "./form-state";

/** What is wrong with a field, right below it. `name` is the field's id or, without one, its name. */
export function FieldProblem({ name }: { name: string }) {
  const message = useFormState().problems[name];
  return message ? <p id={`${name}-problem`} className="mt-1.5 text-[13px] leading-5 text-brand">{message}</p> : null;
}
