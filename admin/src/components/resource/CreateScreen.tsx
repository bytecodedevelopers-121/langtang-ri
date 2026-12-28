import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { RecordFormProps } from "@/components/form/FormShell";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useSave } from "@/hooks/useSave";
import type { ResourceHooks, WithId } from "@/lib/resource";

interface CreateScreenProps<T extends WithId, V, D> {
  hooks: ResourceHooks<T, V, D>;
  title: string;
  listPath: string;
  /** Where to go once it is added, if not to the list. */
  next?: (created: T) => string;
  children: (form: RecordFormProps<V>) => ReactNode;
}

/** The page for adding a record. */
export function CreateScreen<T extends WithId, V, D>({ hooks, title, listPath, next, children }: CreateScreenProps<T, V, D>) {
  const navigate = useNavigate();
  const create = hooks.useCreate();
  const { save, error, clearError } = useSave();
  usePageTitle(title);

  return (
    <div className="space-y-6">
      <PageHeader title={title} backHref={listPath} />
      {error && <Alert variant="error" message={error} onClose={clearError} />}
      <PageCard>
        {children({ submitLabel: "Add", onSubmit: save(create.mutateAsync, ({ data }) => navigate(next?.(data) ?? listPath)) })}
      </PageCard>
    </div>
  );
}
