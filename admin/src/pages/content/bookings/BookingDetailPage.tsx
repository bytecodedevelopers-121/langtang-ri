import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BookingInvoice } from "@/components/booking/BookingInvoice";
import { BookingPayments } from "@/components/booking/BookingPayments";
import { BookingStatusActions } from "@/components/booking/BookingStatusActions";
import { StaffNotes } from "@/components/booking/StaffNotes";
import { PageCard } from "@/components/layout/PageCard";
import { RecordScreen } from "@/components/resource/RecordScreen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DetailList } from "@/components/ui/DetailList";
import { TypedConfirmDialog } from "@/components/ui/TypedConfirmDialog";
import { PATHS } from "@/constants/PATHS";
import { useBooking, useDeleteBooking, useUpdateBooking } from "@/hooks/queries/useBookings";
import { useBackTo } from "@/hooks/useBackTo";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import { countryName } from "@/lib/countryName";
import { formatDateTime, formatDay } from "@/lib/formatDate";
import { BOOKING_STATUSES, tripKind } from "@/types/booking";

const linkClass = "text-indigo-600 hover:underline";

export default function BookingDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const backTo = useBackTo(PATHS.BOOKINGS);
  const canEdit = usePermission("update:booking");
  const canDelete = usePermission("delete:booking");
  const canOpenPackage = usePermission("read:package");
  const canOpenCoupon = usePermission("read:coupon");
  const query = useBooking(id);
  const update = useUpdateBooking(id);
  const remove = useDeleteBooking(id);
  const { save, error, clearError } = useSave();
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <RecordScreen query={query} one="booking" listPath={PATHS.BOOKINGS} title={({ reference, fullName }) => `${fullName} · ${reference}`} error={error} onErrorClose={clearError}>
      {(booking) => (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Badge {...BOOKING_STATUSES[booking.status]} />
            <Badge label={tripKind(booking)} variant={booking.isGroupDate ? "purple" : "gray"} />
            <span className="mr-auto text-sm text-gray-500">Received {formatDateTime(booking.createdAt)}</span>
            {canEdit && <BookingStatusActions booking={booking} isSaving={update.isPending} onChange={(status) => save(update.mutateAsync)({ status })} />}
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <PageCard>
                <h2 className="mb-1 text-base font-semibold text-gray-900">Trip</h2>
                <DetailList
                  rows={[
                    [
                      "Package",
                      booking.package && canOpenPackage ? <Link className={linkClass} to={PATHS.PACKAGE_DETAIL(booking.package.id)}>{booking.packageName}</Link> : booking.packageName,
                    ],
                    ["Places held", booking.isGroupDate ? booking.placesHeld : null],
                    ["Start date", formatDay(booking.startDate)],
                    ["Length", `${booking.durationDays} ${booking.durationDays === 1 ? "day" : "days"}`],
                    ["Travellers", booking.travelers],
                    ["Promo code", booking.couponId && canOpenCoupon ? <Link className={linkClass} to={PATHS.COUPON_DETAIL(booking.couponId)}>{booking.promoCode}</Link> : booking.promoCode],
                  ]}
                />
              </PageCard>
              <PageCard>
                <h2 className="mb-1 text-base font-semibold text-gray-900">Traveller</h2>
                <DetailList
                  rows={[
                    ["Name", booking.fullName],
                    ["Email", <a className={linkClass} href={`mailto:${booking.email}?subject=${encodeURIComponent(`Your booking ${booking.reference}`)}`}>{booking.email}</a>],
                    ["Phone", <a className={linkClass} href={`tel:${booking.phone.replace(/[^+\d]/g, "")}`}>{booking.phone}</a>],
                    ["WhatsApp", booking.whatsapp],
                    ["Country", countryName(booking.country)],
                    ["Their notes", booking.notes],
                  ]}
                />
              </PageCard>
              <StaffNotes saved={booking.staffNotes ?? ""} canEdit={canEdit} isSaving={update.isPending} onSave={(staffNotes) => void save(update.mutateAsync)({ staffNotes: staffNotes || null })} />
            </div>
            <div className="space-y-6">
              <BookingPayments booking={booking} save={save} />
              <BookingInvoice booking={booking} save={save} />
              {canDelete && (
                <div className="text-right">
                  <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setIsDeleting(true)}>Delete this booking</Button>
                </div>
              )}
            </div>
          </div>

          <TypedConfirmDialog
            isOpen={isDeleting}
            title="Delete booking"
            message={`${booking.reference}, with its payments and invoice, will be gone for good. Only do this for tests and spam. If the trip is off, cancel the booking instead.`}
            confirmText="DELETE"
            onConfirm={async () => {
              await save(remove.mutateAsync, () => navigate(backTo))(undefined);
              setIsDeleting(false);
            }}
            onClose={() => setIsDeleting(false)}
            isLoading={remove.isPending}
          />
        </>
      )}
    </RecordScreen>
  );
}
