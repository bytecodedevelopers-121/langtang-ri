import { PackageForm } from "@/components/package/PackageForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { packageHooks } from "@/hooks/queries/usePackages";

export default function CreatePackagePage() {
  return (
    <CreateScreen hooks={packageHooks} title="Add Package" listPath={PATHS.PACKAGES} next={({ id }) => `${PATHS.PACKAGE_DETAIL(id)}?tab=overview`}>
      {(form) => <PackageForm {...form} />}
    </CreateScreen>
  );
}
