import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, History } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { FieldInput } from "@/components/site-page/FieldInput";
import { HistoryDrawer } from "@/components/site-page/HistoryDrawer";
import { ItemsInput } from "@/components/site-page/ItemsInput";
import { PreviewPane } from "@/components/site-page/PreviewPane";
import { SectionList } from "@/components/site-page/SectionList";
import { WebsiteStatus } from "@/components/site-page/WebsiteStatus";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FullPageSpinner } from "@/components/ui/FullPageSpinner";
import { Modal } from "@/components/ui/Modal";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePermission } from "@/hooks/usePermission";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { getErrorMessage, getFieldErrors } from "@/lib/apiError";
import { formatDateTime } from "@/lib/formatDate";
import { queryKeys } from "@/lib/queryKeys";
import NotFoundPage from "@/pages/NotFoundPage";
import { sitePageService } from "@/services/sitePage.service";
import { toast } from "@/store/toast.store";
import type { FieldValue, PageContent, SitePage } from "@/types/sitePage";
import { cn } from "@/utils";
import { DraftStore, type DraftState } from "./draftStore";
import { pageForms, SEO, seoForm, type PageForm, type SectionForm } from "./pageForms";
import { usePreview } from "./usePreview";

/** By place, e.g. "faq.items.0.answer". */
type Problems = Record<string, string>;

const within = (problems: Problems, prefix: string): Problems =>
  Object.fromEntries(Object.entries(problems).flatMap(([name, message]) => (name === prefix ? [["", message]] : name.startsWith(`${prefix}.`) ? [[name.slice(prefix.length + 1), message]] : [])));

const without = (problems: Problems, prefix: string): Problems => Object.fromEntries(Object.entries(problems).filter(([name]) => name !== prefix && !name.startsWith(`${prefix}.`)));

function setField(content: PageContent, section: string, name: string, value: FieldValue): PageContent {
  if (section === SEO) return { ...content, seo: { ...content.seo, [name]: value } };
  return { ...content, sections: content.sections.map((item) => (item.type === section ? { ...item, data: { ...item.data, [name]: value } } : item)) };
}

function saveText({ save, page, error }: DraftState): string {
  if (save === "failed") return `Not saved. ${error ?? ""}`;
  if (save === "conflict") return "Not saved";
  if (save !== "saved") return "Saving…";
  if (page.checkFirst) return "Draft saved";
  if (page.hasUnpublishedChanges) return "Draft saved, not published yet";
  return page.publishedAt ? `Published ${formatDateTime(page.publishedAt)}` : "No changes yet";
}

/** Brings a field into view and puts the cursor in it. */
function focusField(form: HTMLElement | null, name: string) {
  const fields = [...(form?.querySelectorAll<HTMLElement>("[data-field]") ?? [])];
  const field = fields.find(({ dataset }) => dataset.field === name);
  if (!field) return;
  field.scrollIntoView({ block: "center" });
  const input = field.querySelector<HTMLElement>('[aria-invalid="true"]') ?? field.querySelector<HTMLElement>("input, textarea, select, button");
  input?.focus({ preventScroll: true });
}

function SourceNote({ form }: { form: SectionForm }) {
  const canOpen = usePermission(form.source?.permission ?? "");
  if (!form.source && !form.note) return null;
  return (
    <p className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
      {form.note}
      {form.source && (
        <>
          {form.source.text} {canOpen ? <Link to={form.source.path} className="font-medium text-indigo-600 hover:underline">{form.source.label}</Link> : form.source.label}. The section is hidden while there are none.
        </>
      )}
    </p>
  );
}

function Editor({ initial, form }: { initial: SitePage; form: PageForm }) {
  const { key } = initial;
  const qc = useQueryClient();
  const canEdit = usePermission("update:website");
  const canPublish = usePermission("publish:website");

  const [store] = useState(() => new DraftStore(initial, { get: () => sitePageService.get(key), saveDraft: (version, content) => sitePageService.saveDraft(key, version, content) }));
  const state = useSyncExternalStore(store.subscribe, store.getState);
  const { page, content, save, isBusy } = state;
  const hasChanges = save !== "saved" || page.hasUnpublishedChanges;

  const [open, setOpen] = useState<string | null>(null);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [dialog, setDialog] = useState<"publish" | "discard" | "history" | null>(null);
  const [problems, setProblems] = useState<Problems>({});
  /** The first thing to fix after a refused publish. The form starts afresh after each one, with that item open. */
  const [toFix, setToFix] = useState({ field: "", attempt: 0 });
  const formRef = useRef<HTMLFieldSetElement>(null);
  const [isResolving, setIsResolving] = useState(false);

  // A click in the preview opens that section's form.
  const { frame, ...preview } = usePreview(key, setOpen);
  const { send } = preview;
  const openSection = useCallback(
    (type: string) => {
      setOpen(type);
      if (type !== SEO) send({ type: "select", section: type });
    },
    [send],
  );

  useEffect(() => {
    if (!toFix.attempt) return;
    // A frame later, once a text editor in the form can take the cursor.
    const frame = requestAnimationFrame(() => focusField(formRef.current, toFix.field));
    return () => cancelAnimationFrame(frame);
  }, [toFix]);

  useUnsavedChangesGuard(save !== "saved");
  useEffect(() => store.stop, [store]);

  // The preview shows what the server has, so it catches up after each save.
  useEffect(() => {
    if (page.version !== initial.version) send({ type: "refresh" });
  }, [page.version, initial.version, send]);

  useEffect(() => {
    const onFocus = () => {
      store.checkForChanges().then(
        (changed) => changed && toast.success(`${changed.updatedBy ?? "Someone else"} changed this page. You now see their version.`),
        () => {}, // Only a check. Saving reports its own errors.
      );
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [store]);

  const change = (section: string, name: string, value: FieldValue) => {
    store.edit((current) => setField(current, section, name, value));
    // Items may have moved, so their messages would point at the wrong ones.
    setProblems((current) => without(current, `${section}.${name}`));
  };

  const act = async (action: Parameters<DraftStore["act"]>[0], done: string) => {
    try {
      if (!(await store.act(action))) {
        if (store.getState().save === "failed") toast.error("Your last changes aren't saved yet. Please try again once they are.");
        return;
      }
      setProblems({});
      toast.success(done);
      void qc.invalidateQueries({ queryKey: queryKeys.sitePages.history(key) });
      void qc.invalidateQueries({ queryKey: queryKeys.cacheRefresh });
    } catch (error) {
      const found = getFieldErrors(error) ?? [];
      setProblems(Object.fromEntries(found.map(({ field, message }) => [field, message])));
      if (found[0]) {
        openSection(found[0].field.split(".")[0]!);
        setTab("edit");
        const { field } = found[0];
        setToFix(({ attempt }) => ({ field, attempt: attempt + 1 }));
      }
      toast.error(getErrorMessage(error));
    } finally {
      setDialog(null);
    }
  };

  const resolve = async (choice: () => Promise<void>) => {
    setIsResolving(true);
    try {
      await choice();
      setProblems({});
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsResolving(false);
    }
  };

  const openForm = open === SEO ? seoForm : open ? form.sections[open] : undefined;
  const openData: Record<string, FieldValue> = open === SEO ? { ...content.seo } : (content.sections.find(({ type }) => type === open)?.data ?? {});

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100vh-7rem)]">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="mr-auto">
          <h1 className="text-2xl font-bold text-gray-900">{page.title}</h1>
          <p role="status" aria-label="Draft" className={cn("text-xs", save === "failed" || save === "conflict" ? "text-red-600" : "text-gray-500")}>
            {saveText(state)}
            {save === "failed" && (
              <button type="button" onClick={() => void store.flush()} className="ml-2 font-medium underline">
                Try again
              </button>
            )}
          </p>
        </div>
        <WebsiteStatus />
        <Button variant="ghost" size="sm" leftIcon={<History className="h-4 w-4" />} onClick={() => setDialog("history")}>
          History
        </Button>
        {canEdit && (
          <Button variant="outline" size="sm" disabled={!hasChanges || isBusy} onClick={() => setDialog("discard")}>
            Discard changes
          </Button>
        )}
        {canPublish && (
          <Button size="sm" disabled={!hasChanges || isBusy} onClick={() => setDialog("publish")}>
            Publish
          </Button>
        )}
      </header>
      {page.checkFirst && <Alert variant="warning" title="Not on the website yet" message={page.checkFirst} />}
      {!canEdit && <Alert variant="info" message="You can look at this page, but not change it." />}
      {canEdit && !canPublish && <Alert variant="info" message="Your changes are saved as a draft. Someone who may publish puts them on the website." />}

      <div role="group" aria-label="View" className="flex rounded-lg bg-gray-100 p-1 lg:hidden">
        {(["edit", "preview"] as const).map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={cn("flex-1 rounded-md py-1.5 text-sm capitalize", tab === name ? "bg-white font-medium shadow-sm" : "text-gray-600")}>
            {name}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        <div className={cn("w-full overflow-y-auto lg:block lg:w-[360px] lg:shrink-0", tab === "preview" && "hidden")}>
          {openForm && open ? (
            <section aria-label={openForm.label} className="rounded-xl border border-gray-200 bg-white p-4">
              <button type="button" onClick={() => setOpen(null)} className="mb-3 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
                <ArrowLeft className="h-4 w-4" /> All sections
              </button>
              <h2 className="mb-3 text-lg font-semibold text-gray-900">{openForm.label}</h2>
              {/* Keyed, so that nothing half-open carries over from one section to the next. */}
              <fieldset key={`${open} ${toFix.attempt}`} ref={formRef} disabled={!canEdit || isBusy} className="min-w-0 space-y-5">
                <SourceNote form={openForm} />
                {openForm.fields.map((field) => {
                  const value = openData[field.name];
                  const place = `${open}.${field.name}`;
                  const errors = within(problems, place);
                  return (
                    <div key={field.name} data-field={place}>
                      {field.kind === "items" ? (
                        <ItemsInput place={place} field={field} items={Array.isArray(value) ? value : []} onChange={(items) => change(open, field.name, items)} errors={errors} disabled={!canEdit || isBusy} />
                      ) : (
                        <FieldInput field={field} value={typeof value === "string" ? value : ""} onChange={(text) => change(open, field.name, text)} error={errors[""]} disabled={!canEdit || isBusy} />
                      )}
                    </div>
                  );
                })}
              </fieldset>
            </section>
          ) : (
            <SectionList
              form={form}
              sections={content.sections}
              onChange={(sections) => store.edit((current) => ({ ...current, sections }))}
              onOpen={openSection}
              problems={new Set(Object.keys(problems).map((name) => name.split(".")[0]!))}
              canEdit={canEdit && !isBusy}
            />
          )}
        </div>
        <div className={cn("min-w-0 flex-1 lg:flex", tab === "preview" ? "flex h-[70vh] lg:h-auto" : "hidden")}>
          <PreviewPane frame={frame} preview={preview} />
        </div>
      </div>

      <ConfirmDialog
        isOpen={dialog === "publish"}
        title={page.checkFirst ? "Put this page on the website?" : "Publish this page?"}
        message={page.checkFirst ? `Visitors will see it within a few seconds. ${page.checkFirst}` : "Visitors will see these changes within a few seconds. You can bring back the version before it from History."}
        confirmLabel="Publish"
        variant="success"
        isLoading={isBusy}
        onCancel={() => setDialog(null)}
        onConfirm={() => void act((version) => sitePageService.publish(key, version), "Published.")}
      />
      <ConfirmDialog
        isOpen={dialog === "discard"}
        title="Discard your changes?"
        message={page.checkFirst ? "The draft goes back to the text it started with. Everything you changed will be lost." : "The draft goes back to what visitors see now. Everything changed since the last publish will be lost."}
        confirmLabel="Discard changes"
        isLoading={isBusy}
        onCancel={() => setDialog(null)}
        onConfirm={() => void act((version) => sitePageService.discard(key, version), "Changes discarded.")}
      />
      {dialog === "history" && (
        <HistoryDrawer
          pageKey={key}
          canRestore={canEdit && !isBusy}
          hasUnpublishedChanges={hasChanges}
          onClose={() => setDialog(null)}
          onRestore={({ id }) => void act((version) => sitePageService.restore(key, id, version), "That version is now your draft. Publish it to show it to visitors.")}
        />
      )}
      <Modal
        isOpen={save === "conflict"}
        onClose={() => {}}
        title="Someone else changed this page"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" disabled={isResolving} onClick={() => void resolve(() => store.takeTheirs())}>
              Use their version
            </Button>
            <Button disabled={isResolving} onClick={() => void resolve(() => store.keepMine())}>
              Keep mine
            </Button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">They saved while you were editing. Use their version and lose what you typed since, or keep yours and replace theirs. If you aren&apos;t sure, talk to them first.</p>
      </Modal>
    </div>
  );
}

export default function PageEditorPage() {
  const { key = "" } = useParams();
  const form = Object.hasOwn(pageForms, key) ? pageForms[key] : undefined;
  // Always fresh: an old copy would start with a conflict.
  const { data, error } = useQuery({ queryKey: queryKeys.sitePages.detail(key), queryFn: () => sitePageService.get(key), enabled: Boolean(form), staleTime: Infinity, gcTime: 0 });
  usePageTitle(data?.data.title ?? "Website");

  if (!form) return <NotFoundPage />;
  if (error) return <Alert variant="error" message={getErrorMessage(error)} />;
  if (!data) return <FullPageSpinner />;
  return <Editor key={key} initial={data.data} form={form} />;
}
