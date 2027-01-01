import type { BadgeVariant } from "@/components/ui/Badge";

export type BookingStatus = "NEW" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type PaymentState = "unpaid" | "partial" | "paid";
export type PaymentMethod = "BANK_TRANSFER" | "CASH" | "CARD" | "OTHER";

export const BOOKING_STATUSES: Record<BookingStatus, { label: string; variant: BadgeVariant }> = {
  NEW: { label: "New", variant: "blue" },
  CONFIRMED: { label: "Confirmed", variant: "green" },
  COMPLETED: { label: "Completed", variant: "gray" },
  CANCELLED: { label: "Cancelled", variant: "red" },
};

export const tripKind = ({ isGroupDate }: { isGroupDate: boolean }) => (isGroupDate ? "Group departure" : "Private trip");

export const PAYMENT_STATES: Record<PaymentState, { label: string; variant: BadgeVariant }> = {
  unpaid: { label: "Unpaid", variant: "gray" },
  partial: { label: "Part paid", variant: "yellow" },
  paid: { label: "Paid", variant: "green" },
};

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  BANK_TRANSFER: "Bank transfer",
  CASH: "Cash",
  CARD: "Card",
  OTHER: "Other",
};

/** All amounts are in US dollars. */
export interface Booking {
  id: string;
  reference: string;
  /** Null once the package is deleted. */
  packageId: string | null;
  packageName: string;
  durationDays: number;
  /** YYYY-MM-DD */
  startDate: string;
  /** On one of the package's group departures. Otherwise a private trip. */
  isGroupDate: boolean;
  travelers: number;
  /** Null without one, and on bookings with a code from before there were coupons. */
  couponId: string | null;
  promoCode: string | null;
  /** What the code took off. Already taken off `total`. */
  discount: number;
  total: number;
  amountPaid: number;
  balance: number;
  paymentState: PaymentState;
  paymentChoice: "DEPOSIT" | "FULL";
  /** The percentage chosen. Null when paying in full, and on bookings from before there was a choice. */
  depositPercent: number | null;
  payNow: number;
  fullName: string;
  email: string;
  /** Two-letter code. */
  country: string;
  phone: string;
  whatsapp: string | null;
  notes: string | null;
  status: BookingStatus;
  /** How many places it takes off the departure at the moment. */
  placesHeld: number;
  staffNotes: string | null;
  createdAt: string;
}

/** One package on one date. */
export interface UpcomingDeparture {
  /** Null once the package is deleted. */
  packageId: string | null;
  packageName: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** Null for private trips, which have no limit. */
  spotsLeft: number | null;
  /** Travellers on confirmed bookings. */
  confirmed: number;
  /** Travellers on new bookings. */
  waiting: number;
}

export interface BookingPayment {
  id: string;
  amount: number;
  method: PaymentMethod;
  /** YYYY-MM-DD */
  paidAt: string;
  reference: string | null;
  note: string | null;
  recordedBy: { firstName: string | null; lastName: string | null; email: string } | null;
}

export interface BookingDetails extends Booking {
  /** Null once the package is deleted. */
  package: { id: string; slug: string; name: string } | null;
  charges: { label: string; amount: number }[];
  /** Latest first. */
  payments: BookingPayment[];
  invoice: { number: string; note: string | null; createdAt: string } | null;
}

export interface BookingChanges {
  status?: BookingStatus;
  staffNotes?: string | null;
}

export interface NewPayment {
  amount: number;
  method: PaymentMethod;
  paidAt: string;
  reference: string | null;
  note: string | null;
}
