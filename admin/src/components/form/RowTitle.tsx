import { useWatch, type Control, type FieldPath, type FieldValues } from "react-hook-form";

interface RowTitleProps<F extends FieldValues> {
  control: Control<F>;
  name: FieldPath<F>;
  /** Comes first, e.g. "Day 3". */
  prefix?: string;
}

/** The name of a folded row. It follows the typing by itself, so that the rest of a long form doesn't have to. */
export function RowTitle<F extends FieldValues>({ control, name, prefix }: RowTitleProps<F>) {
  const title = String(useWatch({ control, name }) ?? "").trim();
  return (
    <>
      {prefix && <span className="mr-2 text-gray-500">{prefix}</span>}
      {title || <span className="font-normal text-gray-400">No title yet</span>}
    </>
  );
}
