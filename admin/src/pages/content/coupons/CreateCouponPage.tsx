import { useNavigate } from "react-router-dom";
import { CouponForm } from "@/components/coupon/CouponForm";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { PATHS } from "@/constants/PATHS";
import { useCreateCoupon } from "@/hooks/queries/useCoupons";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useSave } from "@/hooks/useSave";

export default function CreateCouponPage() {
  usePageTitle("Add Coupon");
  const navigate = useNavigate();
  const { mutateAsync } = useCreateCoupon();
  const { save, error, clearError } = useSave();

  return (
    <div className="space-y-6">
      <PageHeader title="Add Coupon" backHref={PATHS.COUPONS} />
      {error && <Alert variant="error" message={error} onClose={clearError} />}
      <PageCard><CouponForm submitLabel="Add" onSubmit={save(mutateAsync, () => navigate(PATHS.COUPONS))} /></PageCard>
    </div>
  );
}
