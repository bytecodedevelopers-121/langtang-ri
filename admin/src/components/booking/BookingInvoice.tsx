import { useState } from "react";
import { PageCard } from "@/components/layout/PageCard";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { useCreateInvoice } from "@/hooks/queries/useBookings";
import type { useSave } from "@/hooks/useSave";
import { usePermission } from "@/hooks/usePermission";
import { formatDate } from "@/lib/formatDate";
import { saveFile } from "@/lib/saveFile";
import { bookingService } from "@/services/booking.service";
import type { BookingDetails } from "@/types/booking";

export function BookingInvoice({ booking: { id, invoice }, save }: { booking: BookingDetails; save: ReturnType<typeof useSave>["save"] }) {
  const canCreate = usePermission("update:booking");
  const create = useCreateInvoice(id);
  const [note, setNote] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  const download = async () => {
    setIsDownloading(true);
    await save(bookingService.getInvoicePdf, (pdf) => saveFile(pdf, `${invoice?.number}.pdf`))(id);
    setIsDownloading(false);
  };

  return (
    <PageCard>
      <h2 className="mb-3 text-base font-semibold text-gray-900">Invoice</h2>
      {invoice ? (
        <div className="space-y-3 text-sm">
          <p className="text-gray-700"><span className="font-semibold text-gray-900">{invoice.number}</span>, made on {formatDate(invoice.createdAt)}</p>
          {invoice.note && <p className="break-words whitespace-pre-line text-gray-600">{invoice.note}</p>}
          <Button variant="outline" onClick={download} isLoading={isDownloading}>Download PDF</Button>
          <p className="text-xs text-gray-500">Each download shows the latest payments.</p>
        </div>
      ) : canCreate ? (
        <div className="space-y-3">
          <Textarea id="invoice-note" label="Note on the invoice" hint="Optional. For example your bank details." rows={3} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
          <Button variant="outline" onClick={() => save(create.mutateAsync)(note.trim() || null)} isLoading={create.isPending}>Make invoice</Button>
        </div>
      ) : (
        <p className="text-sm text-gray-500">No invoice yet.</p>
      )}
    </PageCard>
  );
}
