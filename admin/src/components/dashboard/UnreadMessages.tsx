import { DashboardPanel, DashboardRow } from "@/components/dashboard/DashboardPanel";
import { PATHS } from "@/constants/PATHS";
import { useContacts } from "@/hooks/queries/useContacts";
import { timeAgo } from "@/lib/formatDate";

export function UnreadMessages() {
  const query = useContacts({ isRead: false, page: 1, perPage: 5 });
  return (
    <DashboardPanel
      title="Unread messages"
      total={query.data?.data.meta.total}
      seeAll={`${PATHS.CONTACTS}?isRead=false`}
      query={query}
      items={query.data?.data.items}
      emptyMessage="No unread messages. You're all caught up."
    >
      {({ id, name, message, createdAt }) => (
        <DashboardRow key={id} to={PATHS.CONTACT_DETAIL(id)} title={name} detail={message}>
          <span className="text-xs">{timeAgo(createdAt)}</span>
        </DashboardRow>
      )}
    </DashboardPanel>
  );
}
