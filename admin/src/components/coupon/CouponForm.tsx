import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { SideColumn } from "@/components/form/SideColumn";
import { optionalNumber } from "@/components/package/packageForms";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { MultiSelectTags } from "@/components/ui/MultiSelectTags";
import { Select } from "@/components/ui/Select";
import { packageHooks } from "@/hooks/queries/usePackages";
import type { Coupon, CouponValues } from "@/types/coupon";
import { couponSchema, toCouponValues, toFormValues } from "./couponForm";

const TYPES = [{ value: "PERCENT", label: "Percentage" }, { value: "FIXED", label: "Amount in US$" }];
const SCOPES = [{ value: "all", label: "Every package, also new ones" }, { value: "some", label: "Only the packages I choose" }];

interface CouponFormProps {
  coupon?: Coupon;
  onSubmit: (values: CouponValues) => Promise<boolean>;
  submitLabel: string;
  /** Beside the form. */
  side?: ReactNode;
}

export function CouponForm({ coupon, onSubmit, submitLabel, side }: CouponFormProps) {
  const form = useForm({ resolver: zodResolver(couponSchema), defaultValues: toFormValues(coupon) });
  const { register, control, formState: { errors } } = form;
  const [type, scope] = useWatch({ control, name: ["type", "scope"] });
  const packages = packageHooks.useEverything();
  const hasBookings = (coupon?.bookings ?? 0) > 0;

  // The saved ones too, while the list is loading or can't be seen.
  const listed = (packages.data ?? []).map(({ id, name, isActive }) => ({ value: id, label: isActive ? name : `${name} (hidden)` }));
  const saved = (coupon?.packages ?? []).filter(({ id }) => !listed.some(({ value }) => value === id)).map(({ id, name }) => ({ value: id, label: name }));

  const fields = (
    <>
      <FormSection title="Coupon" columns={2}>
        <Input
          id="code" label="Code" required autoComplete="off" className="uppercase" readOnly={hasBookings}
          hint={hasBookings ? "It has bookings, so its code stays as it is." : "What travellers type in. Capitals make no difference."}
          error={errors.code?.message} {...register("code")}
        />
        <Input id="name" label="Name" required placeholder="Spring newsletter" hint="Only staff see this." error={errors.name?.message} {...register("name")} />
        <div className="sm:col-span-2"><Checkbox id="isActive" label="Travellers can use this coupon" {...register("isActive")} /></div>
      </FormSection>

      <FormSection title="Discount" description="Taken off the whole trip, add-ons included. At most half the price." columns={2}>
        <Select id="type" label="Kind of discount" options={TYPES} {...register("type")} />
        <Input id="value" type="number" step="0.01" min="0" label={type === "PERCENT" ? "Discount (%)" : "Discount (US$)"} required error={errors.value?.message} {...register("value", { valueAsNumber: true })} />
        <Input
          id="minSubtotal" type="number" step="0.01" min="0" label="Smallest booking (US$)" required={type === "FIXED"}
          hint={type === "FIXED" ? "Before the discount. At least twice the discount." : "Before the discount. Leave empty for any booking."}
          error={errors.minSubtotal?.message} {...register("minSubtotal", optionalNumber)}
        />
        {type === "PERCENT" && (
          <Input id="maxDiscount" type="number" step="0.01" min="0" label="Takes off at most (US$)" hint="Leave empty for no limit." error={errors.maxDiscount?.message} {...register("maxDiscount", optionalNumber)} />
        )}
      </FormSection>

      <FormSection title="Dates and limits" description="Leave any of these empty for no limit. Days start and end at midnight in Nepal." columns={2}>
        <Input id="startsOn" type="date" label="First day" error={errors.startsOn?.message} {...register("startsOn")} />
        <Input id="endsOn" type="date" label="Last day" error={errors.endsOn?.message} {...register("endsOn")} />
        <Input id="maxUses" type="number" min="1" label="Uses in all" hint="Each booking is one use. Cancelling it gives the use back." error={errors.maxUses?.message} {...register("maxUses", optionalNumber)} />
        <Input id="maxUsesPerCustomer" type="number" min="1" label="Uses for each traveller" hint="Told apart by their email address." error={errors.maxUsesPerCustomer?.message} {...register("maxUsesPerCustomer", optionalNumber)} />
      </FormSection>

      <FormSection title="Packages" columns={1}>
        <Select id="scope" label="Can be used for" options={SCOPES} {...register("scope")} />
        {scope === "some" && (
          <Controller
            control={control}
            name="packageIds"
            render={({ field, fieldState }) => (
              <MultiSelectTags label="Add a package" options={[...saved, ...listed]} value={field.value} onChange={field.onChange} error={fieldState.error?.message} placeholder={packages.isLoading ? "Loading packages…" : "Add a package…"} />
            )}
          />
        )}
        {scope === "some" && packages.isError && <p className="text-xs text-gray-500">The packages could not be loaded. You need permission to see them.</p>}
      </FormSection>
    </>
  );

  return (
    <FormShell form={form} onSubmit={(values) => onSubmit({ ...toCouponValues(values), ...(coupon && { version: coupon.version }) })} submitLabel={submitLabel}>
      {side ? <SideColumn side={side}>{fields}</SideColumn> : fields}
    </FormShell>
  );
}
