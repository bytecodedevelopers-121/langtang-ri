import { ChartNoAxesColumn } from "lucide-react";
import { Link } from "react-router-dom";
import { SidePanel } from "@/components/form/SideColumn";
import { DetailList } from "@/components/ui/DetailList";
import { PATHS } from "@/constants/PATHS";
import { usePermission } from "@/hooks/usePermission";
import { formatDateTime } from "@/lib/formatDate";
import { formatMoney } from "@/lib/money";
import { usesOf, type Coupon } from "@/types/coupon";

export function CouponUsage({ coupon }: { coupon: Coupon }) {
  const canSeeBookings = usePermission("read:booking");
  const { bookings, usedCount, totalDiscount, editedAt, updatedBy } = coupon;
  return (
    <SidePanel title="Use so far" icon={ChartNoAxesColumn}>
      <DetailList
        rows={[
          ["Used", usesOf(coupon)],
          ["Taken off in all", formatMoney(totalDiscount)],
          ["Cancelled", bookings > usedCount ? bookings - usedCount : null],
          ["Last changed", `${formatDateTime(editedAt)}${updatedBy ? ` by ${updatedBy}` : ""}`],
        ]}
      />
      {canSeeBookings && bookings > 0 && <Link to={PATHS.BOOKINGS_WITH_COUPON(coupon.id)} className="text-sm font-medium text-indigo-700 hover:underline">See its bookings</Link>}
    </SidePanel>
  );
}
