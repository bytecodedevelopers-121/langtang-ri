import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { moveItem } from "@/lib/moveItem";
import type { ItemsField } from "@/pages/website/pageForms";
import type { FieldItem } from "@/types/sitePage";
import { cn } from "@/utils";
import { FieldInput } from "./FieldInput";

interface ItemsInputProps {
  field: ItemsField;
  /** Where the list is on the page, e.g. "faq.items". */
  place: string;
  items: FieldItem[];
  onChange: (items: FieldItem[]) => void;
  /** By field, e.g. "0.question". An empty name is about the list itself. */
  errors: Record<string, string>;
  disabled?: boolean;
}

const iconButton = "rounded p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:pointer-events-none disabled:opacity-30";

/** A list whose items open one at a time, such as questions and answers. */
export function ItemsInput({ field, place, items, onChange, errors, disabled }: ItemsInputProps) {
  const [removing, setRemoving] = useState<number | null>(null);
  const hasError = (index: number) => Object.keys(errors).some((name) => name.startsWith(`${index}.`));
  // Starts with the first item that needs fixing, if there is one.
  const [open, setOpen] = useState<number | null>(() => {
    const index = items.findIndex((_, i) => hasError(i));
    return index < 0 ? null : index;
  });

  const move = (from: number, to: number) => {
    onChange(moveItem(items, from, to));
    if (open === from) setOpen(to);
    else if (open === to) setOpen(from);
  };
  const add = () => {
    const blank = Object.fromEntries(field.fields.map((item) => [item.name, item.kind === "choice" ? (item.options[0]?.value ?? "") : ""]));
    onChange([...items, blank]);
    setOpen(items.length);
  };

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-gray-700">
        {field.label} <span className="font-normal text-gray-400">({items.length})</span>
      </p>
      <ol aria-label={field.label} className="space-y-2">
        {items.map((item, index) => {
          const isOpen = open === index;
          const title = item[field.titleField]?.trim() || `New ${field.one}`;
          return (
            <li key={index} className={cn("rounded-lg border bg-white", hasError(index) ? "border-red-300" : "border-gray-200")}>
              <div className="flex items-center gap-0.5 pr-1">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : index)} className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left text-sm text-gray-900">
                  <ChevronDown className={cn("h-4 w-4 shrink-0 text-gray-400 transition-transform", !isOpen && "-rotate-90")} />
                  <span className="truncate">{title}</span>
                </button>
                <button type="button" aria-label={`Move up: ${title}`} disabled={index === 0} onClick={() => move(index, index - 1)} className={iconButton}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" aria-label={`Move down: ${title}`} disabled={index === items.length - 1} onClick={() => move(index, index + 1)} className={iconButton}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" aria-label={`Delete: ${title}`} disabled={items.length <= field.min} onClick={() => setRemoving(index)} className={cn(iconButton, "hover:bg-red-50 hover:text-red-600")}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {isOpen && (
                <div className="space-y-4 border-t border-gray-100 p-3">
                  {field.fields.map((inner) => (
                    <div key={inner.name} data-field={`${place}.${index}.${inner.name}`}>
                      <FieldInput
                        field={inner}
                        disabled={disabled}
                        value={item[inner.name] ?? ""}
                        onChange={(value) => onChange(items.map((other, i) => (i === index ? { ...other, [inner.name]: value } : other)))}
                        error={errors[`${index}.${inner.name}`]}
                      />
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {errors[""] && <p className="mt-1.5 text-xs text-red-600">{errors[""]}</p>}
      <Button variant="outline" size="sm" className="mt-2" leftIcon={<Plus className="h-4 w-4" />} onClick={add} disabled={items.length >= field.max}>
        Add a {field.one}
      </Button>
      {items.length >= field.max && <p className="mt-1.5 text-xs text-gray-500">{field.max} is the most that fit here.</p>}

      <ConfirmDialog
        isOpen={removing !== null}
        title={`Delete this ${field.one}?`}
        message="It disappears from the website the next time you publish."
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          onChange(items.filter((_, index) => index !== removing));
          setOpen(null);
          setRemoving(null);
        }}
      />
    </div>
  );
}
