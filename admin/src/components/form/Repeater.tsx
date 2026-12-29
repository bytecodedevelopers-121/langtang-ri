import { useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Copy, GripVertical, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { moveItem } from "@/lib/moveItem";
import { cn } from "@/utils";

interface RepeaterProps<T extends { id: string }> {
  label: string;
  description?: string;
  fields: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  /** Asks first, with this text. For rows that take a while to write. */
  removeWarning?: (index: number) => string;
  /** Adds up and down buttons, and a handle to drag by, for lists whose order matters. */
  onMove?: (from: number, to: number) => void;
  /** Puts a copy of a row right after it. */
  onDuplicate?: (index: number) => void;
  renderRow: (field: T, index: number) => ReactNode;
  /** Folds each row down to this, for rows that are long. A new row starts open. */
  renderTitle?: (index: number) => ReactNode;
  /** Which rows are open, by position. Only for a form that opens rows itself. */
  openRows?: number[];
  onOpenRowsChange?: Dispatch<SetStateAction<number[]>>;
  /** When a row's title is pressed, to open or fold it. */
  onTitleClick?: (index: number) => void;
  addLabel?: string;
  emptyMessage?: string;
  /** Rows at/below this count hide their remove button (e.g. keep at least one row). Default 0 — always removable. */
  minRows?: number;
}

const rowButton = "rounded p-1 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700 disabled:pointer-events-none disabled:opacity-30";

/**
 * Generic repeatable-rows form section, meant to sit on top of react-hook-form's
 * `useFieldArray` — the caller owns the field array (full type safety against
 * its own schema) and passes down `fields`/`onAdd`/`onRemove`; this component
 * only handles the add/remove chrome and row layout.
 */
export function Repeater<T extends { id: string }>({
  label,
  description,
  fields,
  onAdd,
  onRemove,
  removeWarning,
  onMove,
  onDuplicate,
  renderRow,
  renderTitle,
  openRows: givenOpenRows,
  onOpenRowsChange,
  onTitleClick,
  addLabel = "+ Add row",
  emptyMessage = "No rows yet.",
  minRows = 0,
}: RepeaterProps<T>) {
  const [removing, setRemoving] = useState<number | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  /** By position, because saving gives every row a new id. */
  const [ownOpenRows, setOwnOpenRows] = useState<number[]>([]);
  const openRows = givenOpenRows ?? ownOpenRows;
  const setOpenRows = onOpenRowsChange ?? setOwnOpenRows;
  const allOpen = openRows.length >= fields.length;
  const isSortable = onMove && fields.length > 1;

  const setOpen = (index: number, isOpen: boolean) =>
    setOpenRows((rows) => (rows.includes(index) === isOpen ? rows : isOpen ? [...rows, index] : rows.filter((row) => row !== index)));
  /** Keeps the same rows open when they change places. */
  const rearrange = (change: (isOpen: boolean[]) => boolean[]) =>
    setOpenRows((rows) => change(fields.map((_, index) => rows.includes(index))).flatMap((isOpen, index) => (isOpen ? [index] : [])));

  const add = () => {
    onAdd();
    setOpen(fields.length, true);
  };
  const duplicate = (index: number) => {
    onDuplicate?.(index);
    rearrange((isOpen) => isOpen.toSpliced(index + 1, 0, true));
  };
  const remove = (index: number) => {
    onRemove(index);
    rearrange((isOpen) => isOpen.toSpliced(index, 1));
  };
  const move = (from: number, to: number) => {
    onMove?.(from, to);
    rearrange((isOpen) => moveItem(isOpen, from, to));
  };
  const endDrag = () => {
    setDragged(null);
    setOver(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
        <div>
          <h4 className="text-sm font-semibold text-gray-900">{label}</h4>
          {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
        </div>
        <div className="flex shrink-0 gap-2">
          {renderTitle && fields.length > 1 && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpenRows(allOpen ? [] : fields.map((_, index) => index))}>
              {allOpen ? "Close all" : "Open all"}
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={add}>
            {addLabel}
          </Button>
        </div>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 px-3 py-6 text-center text-xs text-gray-500">
          {emptyMessage}
        </p>
      ) : (
        <div className={renderTitle ? "space-y-2" : "space-y-3"}>
          {fields.map((field, index) => (
            <div
              key={field.id}
              data-row
              data-open={openRows.includes(index) || undefined}
              onDragOver={(event) => {
                if (dragged === null) return;
                event.preventDefault();
                setOver(index);
              }}
              onDrop={(event) => {
                if (dragged === null) return;
                event.preventDefault();
                if (dragged !== index) move(dragged, index);
                endDrag();
              }}
              className={cn(
                "group/row relative rounded-lg border border-gray-200 transition-[border-color,box-shadow,opacity]",
                renderTitle ? "bg-white hover:border-gray-300 has-[[aria-invalid=true]]:border-red-400 has-[>div>details[open]]:shadow-sm" : "bg-gray-50/50 p-3",
                dragged === index && "opacity-40",
                over === index && dragged !== null && dragged !== index && "border-indigo-500 ring-2 ring-indigo-500/30",
              )}
            >
              <div className={cn("absolute z-1 flex gap-0.5", renderTitle ? "top-3 right-2 max-sm:static max-sm:hidden max-sm:justify-end max-sm:px-2 max-sm:pt-2 max-sm:group-data-open/row:flex" : "top-2 right-2 flex-col-reverse")}>
                {isSortable && (
                  <div className={cn("flex gap-0.5", !renderTitle && "flex-col")}>
                    <button type="button" onClick={() => move(index, index - 1)} disabled={index === 0} aria-label="Move up" title="Move up" className={cn(rowButton)}>
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => move(index, index + 1)} disabled={index === fields.length - 1} aria-label="Move down" title="Move down" className={cn(rowButton)}>
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {onDuplicate && (
                  <button type="button" onClick={() => duplicate(index)} aria-label="Duplicate row" title="Duplicate" className={rowButton}>
                    <Copy className="h-4 w-4" />
                  </button>
                )}
                {fields.length > minRows && (
                  <button
                    type="button"
                    onClick={() => (removeWarning ? setRemoving(index) : remove(index))}
                    aria-label="Remove row"
                    title="Remove"
                    className={cn(rowButton, "hover:bg-red-50 hover:text-red-600")}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {renderTitle ? (
                <div className="flex">
                  {isSortable && (
                    <span
                      draggable
                      title="Drag to move"
                      aria-hidden="true"
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", "");
                        const row = event.currentTarget.closest("[data-row]");
                        if (row) event.dataTransfer.setDragImage(row, 12, 24);
                        setDragged(index);
                      }}
                      onDragEnd={endDrag}
                      className="flex h-14 w-7 shrink-0 cursor-grab items-center justify-center text-gray-300 group-hover/row:text-gray-500 active:cursor-grabbing max-sm:hidden"
                    >
                      <GripVertical className="h-4 w-4" />
                    </span>
                  )}
                  <details open={openRows.includes(index)} onToggle={(event) => setOpen(index, event.currentTarget.open)} className="fold group/fold min-w-0 flex-1">
                    <summary onClick={() => onTitleClick?.(index)} className={cn("flex min-h-14 cursor-pointer list-none items-center gap-2 py-2 pr-3 text-sm sm:pr-36 [&::-webkit-details-marker]:hidden", !isSortable && "pl-2", "max-sm:pl-2")}>
                      <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-open/fold:rotate-90" />
                      <div className="min-w-0 flex-1">{renderTitle(index)}</div>
                    </summary>
                    <div className={cn("border-t border-gray-100 px-3 pt-4 pb-4", isSortable && "sm:pl-0")}>{renderRow(field, index)}</div>
                  </details>
                </div>
              ) : (
                <div className="pr-7">{renderRow(field, index)}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {removeWarning && removing !== null && (
        <ConfirmDialog
          isOpen
          title="Remove this?"
          message={`${removeWarning(removing)} The website doesn’t change until you save.`}
          confirmLabel="Remove"
          onConfirm={() => {
            remove(removing);
            setRemoving(null);
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
