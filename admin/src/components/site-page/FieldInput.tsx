import { useId, useState } from "react";
import { RichTextInput } from "@/components/form/RichTextField";
import { MediaPickerModal } from "@/components/media/MediaPickerModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { LINK_CHOICES, WEBSITE } from "@/constants/WEBSITE";
import { getPublicUrl } from "@/lib/storage";
import type { SimpleField } from "@/pages/website/pageForms";

interface FieldInputProps {
  field: SimpleField;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const OTHER = "other";

function LinkInput({ field, value, onChange, error }: FieldInputProps) {
  const id = useId();
  const choices = field.optional ? [{ value: "", label: "No link" }, ...LINK_CHOICES] : LINK_CHOICES;
  const isKnown = choices.some((choice) => choice.value === value);
  const [isOther, setIsOther] = useState(!isKnown);
  const showOther = isOther || !isKnown;
  return (
    <div className="space-y-2">
      <Select
        id={id}
        label={field.label}
        options={[...choices, { value: OTHER, label: "Another address…" }]}
        value={showOther ? OTHER : value}
        onChange={(event) => {
          setIsOther(event.target.value === OTHER);
          if (event.target.value !== OTHER) onChange(event.target.value);
        }}
        error={showOther ? undefined : error}
      />
      {showOther && (
        <Input
          aria-label={`${field.label}: address`}
          value={value}
          maxLength={300}
          onChange={(event) => onChange(event.target.value.trim())}
          error={error}
          aria-invalid={Boolean(error)}
          hint="Copy it from the browser, e.g. https://… For a page of this website, /packages/everest-base-camp is enough."
        />
      )}
    </div>
  );
}

function ImageInput({ field, value, onChange, error }: FieldInputProps) {
  const [isPicking, setIsPicking] = useState(false);
  // Photos that come with the website are stored as paths on it.
  const noun = field.kind === "image" && field.isLogo ? "logo" : "photo";
  const src = value.startsWith("/") ? WEBSITE.file(value) : value;
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-gray-700">{field.optional ? `${field.label} (optional)` : field.label}</p>
      {src && <img src={src} alt="" className={`mb-2 max-h-40 w-full rounded-lg border border-gray-200 bg-gray-50 ${noun === "logo" ? "h-20 object-contain p-2" : "object-cover"}`} />}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setIsPicking(true)}>
          {value ? `Change ${noun}` : `Choose a ${noun}`}
        </Button>
        {field.optional && value && <Button variant="ghost" size="sm" onClick={() => onChange("")}>Remove</Button>}
      </div>
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : field.hint && <p className="mt-1.5 text-xs text-gray-500">{field.hint}</p>}
      <MediaPickerModal
        isOpen={isPicking}
        onClose={() => setIsPicking(false)}
        onSelect={(media) => {
          onChange(getPublicUrl(media.fullPath));
          setIsPicking(false);
        }}
        folder="website"
      />
    </div>
  );
}

export function FieldInput(props: FieldInputProps) {
  const { field, value, onChange, error, disabled } = props;
  const id = useId();
  if (field.kind === "richtext") return <RichTextInput label={field.label} value={value} onChange={onChange} error={error} hint={field.hint} disabled={disabled} />;
  if (field.kind === "link") return <LinkInput {...props} />;
  if (field.kind === "image") return <ImageInput {...props} />;
  if (field.kind === "choice") {
    return <Select id={id} label={field.label} options={field.options} value={value} onChange={(event) => onChange(event.target.value)} error={error} hint={field.hint} />;
  }

  // Says how much room is left once it gets tight.
  const left = field.max - value.length;
  const hint = left <= field.max * 0.15 ? `${left} characters left` : field.hint;
  const shared = {
    id,
    label: field.optional ? `${field.label} (optional)` : field.label,
    value,
    maxLength: field.max,
    error,
    hint,
    "aria-invalid": Boolean(error),
  };
  return field.kind === "textarea" ? (
    <Textarea {...shared} rows={field.rows} onChange={(event) => onChange(event.target.value)} />
  ) : (
    <Input {...shared} onChange={(event) => onChange(event.target.value)} />
  );
}
