import { PageForm } from "@/components/page/PageForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { pageHooks } from "@/hooks/queries/usePages";

export default function CreatePagePage() {
  const pages = pageHooks.useList({ perPage: 100 }).data?.data.items;
  return (
    <CreateScreen hooks={pageHooks} title="Add Page" listPath={PATHS.PAGES}>
      {(form) => <PageForm pages={pages} {...form} />}
    </CreateScreen>
  );
}
