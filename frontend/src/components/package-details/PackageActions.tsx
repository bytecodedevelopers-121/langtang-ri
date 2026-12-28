"use client";

import { FileDown, Share2 } from "lucide-react";
import { useState } from "react";

const button = "flex items-center gap-2 py-1 text-body hover:text-brand";

export function PackageActions({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  const print = () => {
    // Closed days would be missing from the PDF.
    for (const day of document.querySelectorAll<HTMLDetailsElement>("#itinerary details")) day.open = true;
    window.print();
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setMessage("Link copied");
    } catch (error) {
      // Closing the share sheet isn't a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Copy the address from your browser to share");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm print:hidden">
      <span role="status" className="text-brand">{message}</span>
      <button type="button" onClick={print} className={button}>
        <FileDown aria-hidden="true" strokeWidth={1.5} className="size-5" />
        Download PDF
      </button>
      <button type="button" onClick={share} className={button}>
        <Share2 aria-hidden="true" strokeWidth={1.5} className="size-5" />
        Share
      </button>
    </div>
  );
}
