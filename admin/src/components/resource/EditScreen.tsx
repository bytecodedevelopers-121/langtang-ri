import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { RecordFormProps } from "@/components/form/FormShell";
import { PageCard } from "@/components/layout/PageCard";
import { useBackTo } from "@/hooks/useBackTo";
import { useSave } from "@/hooks/useSave";
import type { ResourceHooks, WithId } from "@/lib/resource";
import { RecordScreen } from "./RecordScreen";

interface EditScreenProps<T extends WithId, V, D> {
  hooks: ResourceHooks<T, V, D>;
  one: string;
  listPath: string;
  title: (record: D) => string;
  websiteUrl?: (record: D) => string | undefined;
  children: (record: D, form: RecordFormProps<V>) => ReactNode;
}

/** The page for changing one record. Saving goes back to the list. */
export function EditScreen<T extends WithId, V, D>({ hooks, one, listPath, title, websiteUrl, children }: EditScreenProps<T, V, D>) {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const backTo = useBackTo(listPath);
  const query = hooks.useOne(id);
  const update = hooks.useUpdate(id);
  const { save, error, clearError } = useSave();

  return (
    <RecordScreen query={query} one={one} listPath={listPath} title={title} websiteUrl={websiteUrl} error={error} onErrorClose={clearError}>
      {(record) => (
        <PageCard>
          {children(record, { submitLabel: "Save Changes", onSubmit: save(update.mutateAsync as (values: V) => Promise<unknown>, () => navigate(backTo)) })}
        </PageCard>
      )}
    </RecordScreen>
  );
}
