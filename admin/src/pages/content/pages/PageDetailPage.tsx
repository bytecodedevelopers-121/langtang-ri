import { PageForm } from "@/components/page/PageForm";
import { EditScreen } from "@/components/resource/EditScreen";
import { PATHS } from "@/constants/PATHS";
import { pageHooks } from "@/hooks/queries/usePages";

export default function PageDetailPage() {
  const pages = pageHooks.useList({ perPage: 100 }).data?.data.items;
  return (
    <EditScreen hooks={pageHooks} one="page" listPath={PATHS.PAGES} title={({ title }) => title}>
      {(page, form) => <PageForm defaultValues={page} pages={pages} {...form} />}
    </EditScreen>
  );
}
