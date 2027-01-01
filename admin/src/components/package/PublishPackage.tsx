import { useState } from "react";
import { EyeOff, Globe } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { packageHooks } from "@/hooks/queries/usePackages";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import { toast } from "@/store/toast.store";
import type { Package } from "@/types/package";

/** Puts the package on the website, or takes it off. */
export function PublishPackage({ item, hasUnsavedChanges }: { item: Package; hasUnsavedChanges: boolean }) {
  const canUpdate = usePermission("update:package");
  const setActive = packageHooks.useSetActive();
  const { save } = useSave();
  const [isAsking, setIsAsking] = useState(false);
  if (!canUpdate) return null;

  const { id, isActive } = item;
  const confirm = async () => {
    await save(setActive.mutateAsync, () => toast.success(isActive ? "Taken off the website." : "Published on the website."))({ id, isActive: !isActive });
    setIsAsking(false);
  };
  const message = isActive
    ? "Travellers can no longer find or book it. Nothing is deleted, and bookings are kept."
    : `Travellers can find and book it straight away.${hasUnsavedChanges ? " Your unsaved changes aren’t included until you save them." : ""}`;

  return (
    <>
      <Button variant={isActive ? "outline" : "primary"} leftIcon={isActive ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4" />} onClick={() => setIsAsking(true)}>
        {isActive ? "Unpublish" : "Publish"}
      </Button>
      <ConfirmDialog
        isOpen={isAsking}
        title={isActive ? "Take this package off the website?" : "Publish this package?"}
        message={message}
        confirmLabel={isActive ? "Take off" : "Publish now"}
        variant={isActive ? "warning" : "success"}
        isLoading={setActive.isPending}
        onConfirm={() => void confirm()}
        onCancel={() => setIsAsking(false)}
      />
    </>
  );
}
