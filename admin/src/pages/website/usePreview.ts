import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { sitePageService } from "@/services/sitePage.service";

const SLOW_AFTER_MS = 15_000;

/**
 * The website itself in a frame, showing the draft. The two talk by messages.
 * Matches frontend/src/components/preview/PreviewBridge.tsx.
 */
export function usePreview(pageKey: string, onSelect: (section: string) => void) {
  const frame = useRef<HTMLIFrameElement>(null);
  const { data, isError, refetch, dataUpdatedAt } = useQuery({
    queryKey: queryKeys.sitePages.preview(pageKey),
    queryFn: () => sitePageService.createPreview(pageKey),
    staleTime: Infinity,
    gcTime: 0,
  });
  const url = data?.data.url;
  const origin = url ? new URL(url).origin : null;
  // Which opening of the frame has answered, or has kept us waiting too long.
  const [readyFor, setReadyFor] = useState(0);
  const [slowFor, setSlowFor] = useState(0);
  const isReady = Boolean(url) && readyFor === dataUpdatedAt;

  useEffect(() => {
    if (!origin) return;
    const onMessage = (event: MessageEvent<{ source?: string; type?: string; section?: string }>) => {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow || event.data?.source !== "langtang-website") return;
      if (event.data.type === "ready") setReadyFor(dataUpdatedAt);
      if (event.data.type === "select" && event.data.section) onSelect(event.data.section);
      // The pass lasts a few hours. The wait keeps a website that refuses every pass from being asked non-stop.
      if (event.data.type === "expired" && Date.now() - dataUpdatedAt > 10_000) void refetch();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [origin, dataUpdatedAt, onSelect, refetch]);

  useEffect(() => {
    if (!url || isReady) return;
    const timer = setTimeout(() => setSlowFor(dataUpdatedAt), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [url, isReady, dataUpdatedAt]);

  const send = useCallback(
    (message: { type: "refresh" } | { type: "select"; section: string }) => {
      if (origin) frame.current?.contentWindow?.postMessage({ source: "langtang-admin", ...message }, origin);
    },
    [origin],
  );

  return {
    frame,
    url,
    /** Changes with each new pass, so the frame starts afresh. */
    openedAt: dataUpdatedAt,
    isReady,
    hasFailed: isError || (Boolean(url) && !isReady && slowFor === dataUpdatedAt),
    send,
    reload: () => void refetch(),
  };
}

export type Preview = Omit<ReturnType<typeof usePreview>, "frame">;
