import { useNavigate, useParams } from "react-router-dom";
import { CouponForm } from "@/components/coupon/CouponForm";
import { CouponUsage } from "@/components/coupon/CouponUsage";
import { PageCard } from "@/components/layout/PageCard";
import { RecordScreen } from "@/components/resource/RecordScreen";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { PATHS } from "@/constants/PATHS";
import { useCoupon, useUpdateCoupon } from "@/hooks/queries/useCoupons";
import { useBackTo } from "@/hooks/useBackTo";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import { COUPON_STATES } from "@/types/coupon";

export default function CouponDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const backTo = useBackTo(PATHS.COUPONS);
  const canEdit = usePermission("update:coupon");
  const query = useCoupon(id);
  const { mutateAsync } = useUpdateCoupon(id);
  const { save, error, clearError } = useSave();

  return (
    <RecordScreen query={query} one="coupon" listPath={PATHS.COUPONS} title={({ code }) => code} badge={({ state }) => <Badge {...COUPON_STATES[state]} />} error={error} onErrorClose={clearError}>
      {(coupon) => (
        <>
          {!canEdit && <Alert variant="info" message="You can look at this coupon, but not change it." />}
          {coupon.packages?.length === 0 && <Alert variant="warning" message="Its packages have been deleted, so nobody can use it. Choose others, or turn it off." />}
          <PageCard>
            <fieldset disabled={!canEdit} className="min-w-0">
              <CouponForm coupon={coupon} submitLabel="Save Changes" onSubmit={save(mutateAsync, () => navigate(backTo))} side={<CouponUsage coupon={coupon} />} />
            </fieldset>
          </PageCard>
        </>
      )}
    </RecordScreen>
  );
}
