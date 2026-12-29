import { Fragment, type ReactNode } from "react";
import { PreviewBridge } from "@/components/preview/PreviewBridge";
import type { LoadedPage } from "@/features/site-pages/api/get-page-content";
import { env } from "@/lib/env";

/** How to show each section of a page. */
export type SectionViews<Sections> = { [Type in keyof Sections]: (props: Sections[Type], isPreview: boolean) => ReactNode };

/** A page whose sections, in their order and with their text and photos, come from the admin. */
export function PageSections<Sections>({ page: { content, preview }, views }: { page: LoadedPage; views: SectionViews<Sections> }) {
  return (
    <>
      {content.sections
        .filter(({ visible }) => visible)
        .map(({ type, data }) => {
          // mergeContent only lets known sections through, each with all of its fields.
          const view = views[type as keyof Sections] as (props: typeof data, isPreview: boolean) => ReactNode;
          return preview ? <div key={type} data-cms-section={type} className="scroll-mt-20">{view(data, true)}</div> : <Fragment key={type}>{view(data, false)}</Fragment>;
        })}
      {preview && <PreviewBridge adminOrigin={env.ADMIN_URL} expired={preview === "expired"} />}
    </>
  );
}
