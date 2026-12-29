import { FormSaved } from "@/components/forms/FormSaved";
import { routes } from "@/config/routes";

/** Takes the form's place once the booking is saved. */
export function BookingSaved({ reference, seats }: { reference: string; /** Held on a group departure. */ seats: number }) {
  return (
    <FormSaved title="Your booking is saved" link={{ label: "See More Packages", href: routes.packages }} className="rounded-xl border border-line bg-white p-6 sm:p-10">
      <p className="mt-4">Your booking reference is</p>
      <p className="mt-1 text-2xl font-bold tracking-wide text-brand">{reference}</p>
      {seats > 0 && <p className="mx-auto mt-4 max-w-md leading-[26px]">We are holding {seats} {seats === 1 ? "seat" : "seats"} for you on this departure.</p>}
      <p className="mx-auto mt-4 max-w-md leading-[26px]">Please keep the reference for when you contact us. No payment has been taken.</p>
    </FormSaved>
  );
}
