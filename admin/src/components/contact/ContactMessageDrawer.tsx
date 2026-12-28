import { useEffect, useRef } from "react";
import { Alert } from "@/components/ui/Alert";
import { DetailList } from "@/components/ui/DetailList";
import { Drawer } from "@/components/ui/Drawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { useContact, useMarkContactRead } from "@/hooks/queries/useContacts";
import { usePermission } from "@/hooks/usePermission";
import { getErrorMessage } from "@/lib/apiError";
import { formatDateTime } from "@/lib/formatDate";

/** One message. Opening it marks it as read, like an inbox. */
export function ContactMessageDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, error } = useContact(id);
  const message = data?.data;
  const canMarkRead = usePermission("update:contact");
  const { mutate: markRead } = useMarkContactRead();

  // Once for each opened message, so marking it unread again isn't undone.
  const markedId = useRef("");
  useEffect(() => {
    if (!message || !canMarkRead || markedId.current === message.id) return;
    markedId.current = message.id;
    if (!message.isRead) markRead(message.id);
  }, [message, canMarkRead, markRead]);

  return (
    <Drawer
      isOpen={!!id}
      onClose={onClose}
      title={message?.name ?? "Message"}
      footer={
        message && (
          <a
            href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.type}`)}`}
            className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Reply by email
          </a>
        )
      }
    >
      {error ? (
        <Alert variant="error" message={getErrorMessage(error)} />
      ) : message ? (
        <div className="space-y-5">
          <p className="text-sm break-words whitespace-pre-line text-gray-900">{message.message}</p>
          <DetailList
            rows={[
              ["Email", message.email],
              ["Phone", message.phone],
              ["About", message.type],
              ["Travellers", message.numberOfTraveller],
              ["Received", formatDateTime(message.createdAt)],
              ["Country", message.country],
              ["Sent from page", message.url],
              ["IP address", message.ipAddress],
            ]}
          />
        </div>
      ) : (
        <Skeleton count={5} />
      )}
    </Drawer>
  );
}
