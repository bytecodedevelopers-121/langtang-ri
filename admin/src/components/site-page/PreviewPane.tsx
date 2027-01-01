import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ExternalLink, Monitor, RefreshCw, Smartphone } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import type { Preview } from "@/pages/website/usePreview";
import { cn } from "@/utils";

const DEVICES = {
  desktop: { label: "Computer", width: 1280, icon: Monitor },
  phone: { label: "Phone", width: 390, icon: Smartphone },
} as const;
type Device = keyof typeof DEVICES;

const toolButton = "inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs text-gray-600 transition-colors hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40";

/** Shows the website at its real width, scaled down to fit. */
export function PreviewPane({ frame, preview }: { frame: RefObject<HTMLIFrameElement | null>; preview: Preview }) {
  const [device, setDevice] = useState<Device>("desktop");
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { width } = DEVICES[device];
  const scale = Math.min(1, size.width / width);

  return (
    <section aria-label="Preview" className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
      <div className="flex items-center gap-1 border-b border-gray-200 bg-white px-2 py-1.5">
        {(Object.keys(DEVICES) as Device[]).map((key) => {
          const { label, icon: Icon } = DEVICES[key];
          return (
            <button key={key} type="button" aria-pressed={device === key} onClick={() => setDevice(key)} className={cn(toolButton, device === key && "bg-indigo-50 text-indigo-700")}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          );
        })}
        <button type="button" onClick={preview.reload} className={cn(toolButton, "ml-auto")}>
          <RefreshCw className="h-4 w-4" /> Reload
        </button>
        {preview.url && (
          <a href={preview.url} target="_blank" rel="noopener noreferrer" className={toolButton}>
            <ExternalLink className="h-4 w-4" /> Open in a tab
          </a>
        )}
      </div>
      {preview.hasFailed && (
        <div className="p-2">
          <Alert variant="warning" message="The preview isn't loading. Your work is still being saved. Try Reload, or open the preview in a tab." />
        </div>
      )}
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden">
        {preview.url && size.width > 0 && (
          <iframe
            key={preview.openedAt}
            ref={frame}
            src={preview.url}
            title="Preview of the page"
            className="absolute top-0 left-1/2 origin-top border-0 bg-white"
            style={{ width, height: size.height / scale, transform: `translateX(-50%) scale(${scale})` }}
          />
        )}
        {!preview.isReady && !preview.hasFailed && (
          <div className="absolute inset-0 grid place-items-center bg-gray-100">
            <Spinner />
          </div>
        )}
      </div>
    </section>
  );
}
