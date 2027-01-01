import { ListScreen } from "@/components/resource/ListScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { pageHooks } from "@/hooks/queries/usePages";

export default function PagesPage() {
  return (
    <ListScreen
      hooks={pageHooks}
      title="Terms & Policies"
      one="page"
      subject="page"
      label={({ title }) => title}
      columns={[{ key: "slug", header: "Address", render: ({ slug }) => (slug ? `/${slug}` : "—") }]}
      createPath={PATHS.PAGE_CREATE}
      editPath={PATHS.PAGE_DETAIL}
      websiteUrl={({ slug }) => WEBSITE.page(slug)}
      deleteWarning="It moves to the Trash, where you can restore it."
      hasTrash
    />
  );
}
