import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog, type ConfirmDialogVariant } from "@/components/ui/ConfirmDialog";
import type { BookingDetails, BookingStatus } from "@/types/booking";

interface Step {
  to: BookingStatus;
  label: string;
  variant?: ConfirmDialogVariant;
}

const CANCEL: Step = { to: "CANCELLED", label: "Cancel Booking", variant: "danger" };
const STEPS: Record<BookingStatus, Step[]> = {
  NEW: [{ to: "CONFIRMED", label: "Confirm Booking", variant: "success" }, CANCEL],
  CONFIRMED: [{ to: "COMPLETED", label: "Mark as Completed", variant: "success" }, CANCEL],
  COMPLETED: [{ to: "CONFIRMED", label: "Back to Confirmed", variant: "warning" }],
  CANCELLED: [{ to: "NEW", label: "Reopen Booking", variant: "warning" }],
};

function explain({ to }: Step, { fullName, travelers, isGroupDate, placesHeld }: BookingDetails) {
  const places = (count: number) => `${count} ${count === 1 ? "place" : "places"}`;
  const onPlaces =
    to === "CANCELLED" && placesHeld > 0
      ? ` The ${places(placesHeld)} on this date will be open to others again.`
      : (to === "CONFIRMED" || to === "NEW") && isGroupDate && placesHeld === 0
        ? ` This takes ${places(travelers)} off what is left on this date.`
        : "";
  return `${fullName} is not emailed about this, so please tell them yourself.${onPlaces}`;
}

interface BookingStatusActionsProps {
  booking: BookingDetails;
  onChange: (status: BookingStatus) => Promise<unknown>;
  isSaving: boolean;
}

export function BookingStatusActions({ booking, onChange, isSaving }: BookingStatusActionsProps) {
  const [step, setStep] = useState<Step | null>(null);
  return (
    <>
      {STEPS[booking.status].map((item) => (
        <Button key={item.to} variant={item.variant === "success" ? "primary" : "outline"} onClick={() => setStep(item)}>
          {item.label}
        </Button>
      ))}
      <ConfirmDialog
        isOpen={!!step}
        title={`${step?.label ?? ""}?`}
        message={step ? explain(step, booking) : ""}
        confirmLabel={step?.label}
        cancelLabel="Not now"
        variant={step?.variant}
        onConfirm={async () => {
          if (step) await onChange(step.to);
          setStep(null);
        }}
        onCancel={() => setStep(null)}
        isLoading={isSaving}
      />
    </>
  );
}
