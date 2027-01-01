import { useId, type ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { SimpleRichTextEditor } from "./RichTextEditor/SimpleRichTextEditor";

interface RichTextInputProps {
  label: ReactNode;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  disabled?: boolean;
  minHeight?: number;
  /** Only a list of points. The form keeps it as HTML: see lib/listItems.ts. */
  isList?: boolean;
}

/** The editor for texts of a paragraph or more. Blog posts and pages use RichTextEditor, which also has headings, pictures and tables. */
export function RichTextInput({ label, error, hint, ...editor }: RichTextInputProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <p id={`${id}-label`} className="mb-1.5 text-sm font-medium text-gray-700">{label}</p>
      <SimpleRichTextEditor {...editor} labelledBy={`${id}-label`} describedBy={note ? `${id}-note` : undefined} isInvalid={Boolean(error)} />
      {note && <p id={`${id}-note`} className={error ? "mt-1.5 text-xs text-red-600" : "mt-1.5 text-xs text-gray-500"}>{note}</p>}
    </div>
  );
}

interface RichTextFieldProps<F extends FieldValues> extends Omit<RichTextInputProps, "value" | "onChange" | "onBlur" | "error"> {
  control: Control<F>;
  name: FieldPath<F>;
}

/** The same, as part of a form. */
export function RichTextField<F extends FieldValues>({ control, name, ...input }: RichTextFieldProps<F>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => <RichTextInput {...input} value={field.value ?? ""} onChange={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />}
    />
  );
}
