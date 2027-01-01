import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { FormShell } from "@/components/form/FormShell";
import { RichTextField } from "@/components/form/RichTextField";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { departureStatus, type DepartureStatus } from "@/lib/departureStatus";
import { formatDay, today } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import { richTextField } from "@/lib/richText";
import type { GroupPrice, PackageDeparture, SavedDeparture } from "@/types/package";
import { cn } from "@/utils";
import { DepartureDialog } from "./DepartureDialog";
import { DepartureTable, type DepartureRow } from "./DepartureTable";

/** Each departure is checked in its dialog. */
const schema = z.object({
  departuresIntro: richTextField(2000),
  departures: z.array(z.object({ startDate: z.string(), price: z.number().nullable(), spotsLeft: z.number(), savedSpotsLeft: z.number().optional() })).max(300, "Use at most 300 departures"),
});

type FormValues = z.infer<typeof schema>;
type Filter = "upcoming" | DepartureStatus | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "open", label: "Open" },
  { value: "almostFull", label: "Almost full" },
  { value: "full", label: "Full" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All" },
];
const matches = (filter: Filter, status: DepartureStatus) => filter === "all" || filter === status || (filter === "upcoming" && status !== "completed");

const NEW_DEPARTURE: PackageDeparture = { startDate: "", price: null, spotsLeft: 10 };

interface PackageDeparturesFormProps {
  durationDays: number;
  defaultValues: SavedDeparture[];
  /** The text above them on the website. */
  intro: string;
  packagePrice: number;
  groupPrices: GroupPrice[];
  onSubmit: (values: { departures: PackageDeparture[]; departuresIntro: string }) => Promise<boolean>;
}

const toValues = (departures: SavedDeparture[], departuresIntro: string): FormValues => ({
  departuresIntro,
  departures: departures.map(({ startDate, price, spotsLeft }) => ({ startDate, price, spotsLeft, savedSpotsLeft: spotsLeft })),
});

export function PackageDeparturesForm({ durationDays, defaultValues, intro, packagePrice, groupPrices, onSubmit }: PackageDeparturesFormProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toValues(defaultValues, intro) });
  const { control, reset, setValue, formState: { errors, isDirty, isSubmitting } } = form;
  const { fields, append, update, remove } = useFieldArray({ control, name: "departures" });
  const [filter, setFilter] = useState<Filter>("upcoming");
  /** `index` is null for a new one. */
  const [editing, setEditing] = useState<{ index: number | null; departure: PackageDeparture } | null>(null);
  const [removing, setRemoving] = useState<DepartureRow | null>(null);

  // A booking made meanwhile takes places, so show the new number.
  const shownSaved = useRef(defaultValues);
  useEffect(() => {
    if (isDirty || shownSaved.current === defaultValues) return;
    shownSaved.current = defaultValues;
    reset(toValues(defaultValues, intro));
  }, [defaultValues, intro, isDirty, reset]);

  const now = today();
  const rows = fields
    .map(({ startDate, price, spotsLeft }, index): DepartureRow => {
      const { booked = 0, waiting = 0 } = defaultValues.find((saved) => saved.startDate === startDate) ?? {};
      return { startDate, price, spotsLeft, index, booked, waiting, status: departureStatus({ startDate, spotsLeft }, booked, now) };
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const shown = rows.filter(({ status }) => matches(filter, status));

  const rates = groupPrices.map(({ price, offerPrice }) => offerPrice ?? price);
  const usualPrice = rates.length > 0 ? `From ${formatMoney(Math.min(...rates))}` : formatMoney(packagePrice);

  /** Adding, changing or removing a departure saves at once: staff took the dialog's button for the last step, and lost the date. */
  const list = useRef<HTMLFieldSetElement>(null);
  const saveNow = () => list.current?.form?.requestSubmit();

  const finish = (departures: PackageDeparture[]) => {
    if (!editing) return;
    if (editing.index === null) append(departures, { shouldFocus: false });
    else {
      const [changed] = departures;
      const { startDate, savedSpotsLeft } = fields[editing.index]!;
      // On another date it is a new departure.
      update(editing.index, { ...changed!, savedSpotsLeft: changed!.startDate === startDate ? savedSpotsLeft : undefined });
    }
    setEditing(null);
    if (!departures.some((departure) => matches(filter, departureStatus(departure, 0, now)))) setFilter("all");
    saveNow();
  };

  const save = async (values: FormValues) => {
    const isSaved = await onSubmit(values);
    // Saving again must not add the same change twice.
    if (isSaved) values.departures.forEach(({ spotsLeft }, index) => setValue(`departures.${index}.savedSpotsLeft`, spotsLeft));
    return isSaved;
  };

  return (
    <FormShell form={form} onSubmit={save} submitLabel="Save Departures">
      {/* Off while saving, so that the list can’t change under a save. */}
      <fieldset ref={list} disabled={isSubmitting} className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
            {FILTERS.map(({ value, label }) => {
              const count = rows.filter(({ status }) => matches(value, status)).length;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    filter === value ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50",
                  )}
                >
                  {label} <span className={cn("tabular-nums", filter === value ? "text-white/70" : "text-gray-400")}>{count}</span>
                </button>
              );
            })}
          </div>
          <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ index: null, departure: NEW_DEPARTURE })}>Add departure</Button>
        </div>

        {shown.length > 0 ? (
          <DepartureTable
            rows={shown}
            durationDays={durationDays}
            usualPrice={usualPrice}
            onEdit={({ index, startDate, price, spotsLeft }) => setEditing({ index, departure: { startDate, price, spotsLeft } })}
            onCopy={({ price, spotsLeft, booked }) => setEditing({ index: null, departure: { startDate: "", price, spotsLeft: spotsLeft + booked } })}
            onRemove={setRemoving}
          />
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 px-3 py-8 text-center text-sm text-gray-500">{rows.length === 0 ? "No departures yet. Travellers can still book a private trip." : "No departures like this."}</p>
        )}
        {errors.departures?.root && <p data-form-error className="text-xs text-red-600">{errors.departures.root.message}</p>}
        <p className="text-xs text-gray-500">A booking takes its places as soon as it is made; cancelling it gives them back. Private trips take none. Departures that have started stay here, but don’t show on the website.</p>
      </fieldset>

      <RichTextField control={control} name="departuresIntro" label="Text above the departures" hint="Optional. Shown on the package page." minHeight={64} />

      {editing && (
        <DepartureDialog
          departure={editing.departure}
          isNew={editing.index === null}
          taken={rows.filter(({ index }) => index !== editing.index).map(({ startDate }) => startDate)}
          booked={rows.find(({ index }) => index === editing.index)?.booked ?? 0}
          durationDays={durationDays}
          usualPrice={usualPrice}
          onClose={() => setEditing(null)}
          onDone={finish}
        />
      )}
      {removing && (
        <ConfirmDialog
          isOpen
          title={`Remove ${formatDay(removing.startDate)}?`}
          message={`${removing.booked > 0 ? `${removing.booked} ${removing.booked === 1 ? "traveller has" : "travellers have"} booked this date. Their bookings stay, but nobody else can join.` : "It is taken off the website at once."}`}
          confirmLabel="Remove"
          onConfirm={() => {
            remove(removing.index);
            setRemoving(null);
            saveNow();
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </FormShell>
  );
}
