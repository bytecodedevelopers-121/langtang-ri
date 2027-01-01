"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";

/** Messages between this page and the admin's editor. Matches admin/src/pages/website/usePreview.ts. */
type FromAdmin = { source: "langtang-admin"; type: "refresh" } | { source: "langtang-admin"; type: "select"; section: string };

const noSubscription = () => () => {};
const useIsEmbedded = () => useSyncExternalStore(noSubscription, () => window.parent !== window, () => true);

const sectionElement = (section: string) => document.querySelector<HTMLElement>(`[data-cms-section="${CSS.escape(section)}"]`);

function reveal(section: string) {
  const element = sectionElement(section);
  if (!element) return;
  element.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  element.animate([{ boxShadow: "inset 0 0 0 4px #4f46e5" }, { boxShadow: "inset 0 0 0 4px transparent" }], { duration: 1400, easing: "ease-in" });
}

interface PreviewBridgeProps {
  /** The only site that may talk to this page. */
  adminOrigin: string | null;
  /** There is no valid pass for this page, so it shows what is published. */
  expired: boolean;
}

/** Only on the page while a draft is being previewed. Visitors never load it. */
export function PreviewBridge({ adminOrigin, expired }: PreviewBridgeProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isEmbedded = useIsEmbedded();
  const [isRefreshing, startRefresh] = useTransition();
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!isEmbedded || !adminOrigin) return;
    const onMessage = (event: MessageEvent<FromAdmin>) => {
      if (event.origin !== adminOrigin || event.source !== window.parent || event.data?.source !== "langtang-admin") return;
      if (event.data.type === "refresh") startRefresh(() => router.refresh());
      if (event.data.type === "select") setSelected(event.data.section);
    };
    // Clicking picks a section to edit. Links would lead away from the page being edited.
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("a")) event.preventDefault();
      const section = target?.closest<HTMLElement>("[data-cms-section]")?.dataset.cmsSection;
      if (section) window.parent.postMessage({ source: "langtang-website", type: "select", section }, adminOrigin);
    };
    const onSubmit = (event: SubmitEvent) => event.preventDefault();
    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, [isEmbedded, adminOrigin, router]);

  // Tells the editor each time the page has caught up.
  useEffect(() => {
    if (!isEmbedded || !adminOrigin || isRefreshing) return;
    window.parent.postMessage({ source: "langtang-website", type: expired ? "expired" : "ready" }, adminOrigin);
  }, [isEmbedded, adminOrigin, isRefreshing, expired]);

  // Waits for a refresh, since a section that was just shown isn't on the page yet.
  useEffect(() => {
    if (!selected || isRefreshing) return;
    reveal(selected);
    const clear = setTimeout(() => setSelected(null));
    return () => clearTimeout(clear);
  }, [selected, isRefreshing]);

  if (isEmbedded) return null;
  return (
    <form action="/api/preview/exit" method="post" className="fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center justify-center gap-4 bg-ink px-4 py-3 text-sm text-white shadow-card">
      <input type="hidden" name="path" value={pathname} />
      <p>{expired ? "You are seeing the published page. To preview changes to it, open it from the admin." : "Preview: visitors can’t see these changes yet."}</p>
      <button type="submit" className="rounded-full bg-white px-4 py-1.5 font-medium text-ink hover:bg-blush">Leave preview</button>
    </form>
  );
}
