"use client";

import { useEffect } from "react";
import { StatusMessage } from "@/components/sections/StatusMessage";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <StatusMessage
      title="Something went wrong"
      action={
        <button type="button" onClick={reset} className="h-[58px] rounded-full bg-brand px-[30px] font-button text-[15px] text-white hover:bg-brand-dark">
          Try again
        </button>
      }
    >
      We couldn’t load this page. Please try again in a moment.
    </StatusMessage>
  );
}
