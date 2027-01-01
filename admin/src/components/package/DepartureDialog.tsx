import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { addDays } from "@/lib/departureStatus";
import { formatDay } from "@/lib/formatDate";
import type { PackageDeparture } from "@/types/package";
import { optionalNumber } from "./packageForms";

const MOST_REPEATS = 52;

const schema = z.object({
  startDate: z.iso.date("Choose a date"),
  price: z.number("Enter a price").positive("Must be more than 0").max(1_000_000).multipleOf(0.01, "Use at most 2 decimals").nullable(),
  spotsLeft: z.number("Enter a number").int("Enter a whole number").min(0, "Must be 0 or more").max(999, "Must be 999 or less"),
  repeats: z.boolean(),
  everyDays: z.number("Enter a number").int("Enter a whole number").min(1, "Must be 1 or more").max(365, "Must be 365 or less"),
  more: z.number("Enter a number").int("Enter a whole number").min(1, "Must be 1 or more").max(MOST_REPEATS, `Must be ${MOST_REPEATS} or less`),
});

type FormValues = z.infer<typeof schema>;

const datesOf = ({ startDate, repeats, everyDays, more }: FormValues) =>
  repeats ? Array.from({ length: more + 1 }, (_, index) => addDays(startDate, index * everyDays)) : [startDate];

interface DepartureDialogProps {
  /** What the fields start with. */
  departure: PackageDeparture;
  isNew: boolean;
  /** Start dates of the other departures. */
  taken: string[];
  booked: number;
  durationDays: number;
  /** What everyone pays when the departure has no price of its own. */
  usualPrice: string;
  onClose: () => void;
  onDone: (departures: PackageDeparture[]) => void;
}

export function DepartureDialog({ departure, isNew, taken, booked, durationDays, usualPrice, onClose, onDone }: DepartureDialogProps) {
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...departure, repeats: false, everyDays: 7, more: 3 },
  });
  const values = useWatch({ control }) as FormValues;
  const isPlanned = schema.safeParse(values).success;
  const dates = isPlanned ? datesOf(values) : [];

  const submit = handleSubmit((result) => {
    const { price, spotsLeft } = result;
    const all = datesOf(result);
    const clash = all.find((date) => taken.includes(date));
    if (clash) return setError("startDate", { message: all.length === 1 ? "This date is already in the list" : `${formatDay(clash)} is already in the list` }, { shouldFocus: true });
    onDone(all.map((startDate) => ({ startDate, price, spotsLeft })));
  });

  return (
    <Modal isOpen onClose={onClose} title={isNew ? "Add departure" : "Edit departure"} size="lg">
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          // React passes it on to the form this dialog was opened from, which must not save yet.
          event.stopPropagation();
          void submit(event);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="departure-date"
            label="Start date"
            type="date"
            required
            autoFocus
            error={errors.startDate?.message}
            hint={isPlanned ? `Ends ${formatDay(addDays(values.startDate, durationDays - 1))}` : `The trip takes ${durationDays} days`}
            {...register("startDate")}
          />
          <Input
            id="departure-spots"
            label="Places left"
            type="number"
            min="0"
            required
            error={errors.spotsLeft?.message}
            hint={booked > 0 ? `On top of the ${booked} already booked.` : "0 shows as sold out."}
            {...register("spotsLeft", { valueAsNumber: true })}
          />
          <div className="sm:col-span-2">
            <Input
              id="departure-price"
              label="Own price per person (US$)"
              type="number"
              step="0.01"
              placeholder={usualPrice}
              error={errors.price?.message}
              hint="Leave empty for the usual price. An own price is what everyone on this date pays, whatever the group prices say."
              {...register("price", optionalNumber)}
            />
          </div>
        </div>
        {isNew && (
          <div className="rounded-lg border border-gray-200 bg-gray-50/60 p-3">
            <Checkbox label="Add more dates like this one" {...register("repeats")} />
            {values.repeats && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Input id="departure-every" label="Days between them" type="number" min="1" error={errors.everyDays?.message} {...register("everyDays", { valueAsNumber: true })} />
                <Input id="departure-more" label="How many more" type="number" min="1" error={errors.more?.message} {...register("more", { valueAsNumber: true })} />
                {dates.length > 1 && <p className="text-xs text-gray-500 sm:col-span-2">{dates.length} departures, the last on {formatDay(dates.at(-1)!)}.</p>}
              </div>
            )}
          </div>
        )}
        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{isNew ? (dates.length > 1 ? `Add ${dates.length} departures` : "Add departure") : "Done"}</Button>
        </div>
      </form>
    </Modal>
  );
}
