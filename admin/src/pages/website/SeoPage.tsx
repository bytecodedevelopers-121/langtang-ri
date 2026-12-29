import { useState } from "react";
import { Pencil } from "lucide-react";
import { PageCard } from "@/components/layout/PageCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSeoDrawer, type SeoPage as Page } from "@/components/seo/PageSeoDrawer";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { destinationText, pageTexts, regionText, type PageText } from "@/constants/PAGE_SEO";
import { usePageSeo, usePublicDestinations, useSavePageSeo } from "@/hooks/queries/usePageSeo";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import { getErrorMessage } from "@/lib/apiError";
import { mapRegions } from "@/lib/nepalMap/map-regions";

const FIXED = Object.entries<PageText>(pageTexts).map(([path, own]) => ({ path, name: own.title, own }));
const REGIONS = mapRegions.map(({ slug, name }) => ({ path: `/regions/${slug}`, name: `${name} region`, own: regionText(slug, name) }));

/** Titles and descriptions for search engines, for every page without an editor of its own. */
export default function SeoPage() {
  usePageTitle("SEO");
  const canEdit = usePermission("publish:website");
  const { data, isLoading, error } = usePageSeo();
  const destinations = usePublicDestinations();
  const { mutateAsync } = useSavePageSeo();
  const { save } = useSave();
  const [editing, setEditing] = useState<string | null>(null);

  const columns: DataTableColumn<Page>[] = [
    { key: "name", header: "Page", render: ({ name, path }) => <div><p className="text-gray-900">{name}</p><p className="text-xs text-gray-500">{path}</p></div> },
    {
      key: "texts",
      header: "On Google",
      render: ({ metaTitle, metaDescription, own }) => (
        <div className="max-w-xl">
          <p className="break-words text-gray-900">{metaTitle ?? own.title}</p>
          <p className="line-clamp-2 text-xs break-words text-gray-500">{metaDescription ?? own.description}</p>
        </div>
      ),
    },
    { key: "state", header: "Text", render: ({ metaTitle, metaDescription }) => (metaTitle || metaDescription ? <Badge label="Yours" variant="green" /> : <Badge label="Standard" variant="gray" />) },
    {
      key: "actions",
      header: "",
      render: ({ name, path }) => (
        <div className="text-right">
          {canEdit && <Button variant="outline" size="sm" leftIcon={<Pencil className="h-3.5 w-3.5" />} aria-label={`Edit SEO of ${name}`} onClick={() => setEditing(path)}>Edit</Button>}
        </div>
      ),
    },
  ];

  const groups = [
    { title: "Pages", pages: FIXED },
    { title: "Destinations", pages: (destinations.data?.data.items ?? []).map(({ slug, name }) => ({ path: `/destinations/${slug}`, name, own: destinationText(name) })) },
    { title: "Regions", pages: REGIONS },
  ].map(({ title, pages }) => ({ title, pages: pages.map((page): Page => ({ metaTitle: null, metaDescription: null, ...data?.data.find(({ path }) => path === page.path), ...page })) }));
  const page = groups.flatMap(({ pages }) => pages).find(({ path }) => path === editing);
  const failure = error ?? destinations.error;

  return (
    <div className="space-y-6">
      <PageHeader title="SEO" />
      <Alert variant="info" message="Packages, blog posts and everything under Pages have their own SEO fields, where you edit them. All other pages are here. Changes are live as soon as you save." />
      {failure && <Alert variant="error" message={getErrorMessage(failure)} />}
      {/* Not without what was saved: the form would start empty and replace it. */}
      {!error && groups.filter(({ pages }) => pages.length > 0).map(({ title, pages }) => (
        <PageCard key={title} padding="sm">
          <h2 className="mb-3 text-base font-semibold text-gray-900">{title}</h2>
          <DataTable columns={columns} data={pages} isLoading={isLoading} />
        </PageCard>
      ))}
      {page && <PageSeoDrawer key={page.path} page={page} onSubmit={save(mutateAsync)} onClose={() => setEditing(null)} />}
    </div>
  );
}
