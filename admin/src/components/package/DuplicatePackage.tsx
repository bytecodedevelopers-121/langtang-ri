import { useState, type FormEvent } from "react";
import { Copy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PATHS } from "@/constants/PATHS";
import { useDuplicatePackage } from "@/hooks/queries/usePackages";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import type { Package } from "@/types/package";

interface DuplicatePackageProps {
  item: Package;
  hasUnsavedChanges: boolean;
}

/** Starts a new package from this one. It asks for the name first, because the page address is made from it for good. */
export function DuplicatePackage({ item, hasUnsavedChanges }: DuplicatePackageProps) {
  const navigate = useNavigate();
  const canCreate = usePermission("create:package");
  const duplicate = useDuplicatePackage(item.id);
  const { save, error, clearError } = useSave();
  const [name, setName] = useState<string | null>(null);
  if (!canCreate) return null;

  const newName = name?.trim() ?? "";
  const close = () => {
    if (!duplicate.isPending) setName(null);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void save(duplicate.mutateAsync, ({ data }) => navigate(PATHS.PACKAGE_DETAIL(data.id)))(newName);
  };

  return (
    <>
      <Button
        variant="outline"
        leftIcon={<Copy className="h-4 w-4" />}
        onClick={() => {
          clearError();
          setName(item.name);
        }}
      >
        Duplicate
      </Button>
      <Modal isOpen={name !== null} onClose={close} title="Duplicate this package">
        {hasUnsavedChanges ? (
          <Alert variant="warning" message="This package has changes that aren’t saved yet. Save them first, so that the copy has them too." />
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-sm text-gray-600">The copy gets the photo, price, trip details and route map, but no departures. It stays hidden until you switch it on.</p>
            <Input
              id="duplicate-name"
              label="Name of the new package"
              hint="Its page address is made from this name and stays the same later."
              required
              autoFocus
              onFocus={(event) => event.target.select()}
              maxLength={150}
              value={name ?? ""}
              onChange={(event) => setName(event.target.value)}
              error={error ?? undefined}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={close} disabled={duplicate.isPending}>Cancel</Button>
              <Button type="submit" isLoading={duplicate.isPending} disabled={!newName || newName === item.name}>Duplicate</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
