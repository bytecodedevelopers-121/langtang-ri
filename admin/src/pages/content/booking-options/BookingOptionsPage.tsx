import { BookingOptionsForm } from "@/components/booking/BookingOptionsForm";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useBookingOptions, useSaveBookingOptions } from "@/hooks/queries/useBookingOptions";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import { getErrorMessage } from "@/lib/apiError";
import { formatDateTime } from "@/lib/formatDate";

/** What travellers can choose, and what it costs, when they book on the website. */
export default function BookingOptionsPage() {
  usePageTitle("Booking Options");
  const canEdit = usePermission("update:booking-options");
  const { data, isLoading, error: loadError } = useBookingOptions();
  const { mutateAsync } = useSaveBookingOptions();
  const { save, error } = useSave();
  const options = data?.data;

  return (
    <div className="space-y-6">
      <PageHeader title="Booking Options" />
      {loadError && <Alert variant="error" message={getErrorMessage(loadError)} />}
      {isLoading && <PageCard><Skeleton className="h-96 w-full" /></PageCard>}
      {options && (
        <>
          {options.isOpen ? (
            <Alert variant="success" message="The website is taking bookings. Changes show there as soon as you save." />
          ) : (
            <Alert
              variant="warning"
              title="The website isn’t taking bookings"
              message={
                options.updatedAt
                  ? "Tick “Take bookings on the website” and save to open it."
                  : "These are example prices. Check every one, then tick “Take bookings on the website” and save."
              }
            />
          )}
          {!canEdit && <Alert variant="info" message="You can look at these, but not change them." />}
          <fieldset disabled={!canEdit} className="min-w-0">
            {/* A save gives new add-ons their ids, so the form starts again from what was saved. */}
            <BookingOptionsForm key={options.version} options={options} onSubmit={(changes) => save(mutateAsync)({ ...changes, version: options.version })}>
              {error && <Alert variant="error" message={error} />}
            </BookingOptionsForm>
          </fieldset>
          {options.updatedAt && <p className="text-xs text-gray-500">Last saved {formatDateTime(options.updatedAt)}{options.updatedBy && ` by ${options.updatedBy}`}</p>}
        </>
      )}
    </div>
  );
}
