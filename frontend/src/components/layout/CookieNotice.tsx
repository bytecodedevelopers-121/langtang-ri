"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { routes } from "@/config/routes";
import { chooseCookies, reopenCookieChoice, useCookieChoice, useIsCookieChoiceReopened } from "@/lib/cookie-choice";

// Both look the same on purpose: refusing must be as easy as agreeing.
const button = "h-12 grow rounded-full border border-brand px-7 font-button text-[15px] text-brand transition-colors hover:bg-brand hover:text-white sm:grow-0";

/** Asks before any cookie that isn't needed is set. The page can be used without answering. */
export function CookieNotice() {
  const choice = useCookieChoice();
  const isReopened = useIsCookieChoiceReopened();
  const notice = useRef<HTMLElement>(null);

  // Opened from the footer: bring keyboard and screen reader users to it.
  useEffect(() => {
    if (isReopened) notice.current?.focus();
  }, [isReopened]);

  if (choice === undefined || (choice !== null && !isReopened)) return null;

  return (
    <section
      ref={notice}
      tabIndex={-1}
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(15_23_42/0.12)] outline-none print:hidden"
    >
      <div className="mx-auto flex max-w-[1320px] flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <p className="text-sm leading-6 text-body">
          May we use Google Analytics cookies to see how visitors use this site, so that we can improve it? They are only set if you accept.{" "}
          <Link href={routes.privacy} prefetch={false} className="text-brand underline">Privacy Policy</Link>
        </p>
        <div className="flex shrink-0 gap-3">
          <button type="button" className={button} onClick={() => chooseCookies("denied")}>Decline</button>
          <button type="button" className={button} onClick={() => chooseCookies("granted")}>Accept</button>
        </div>
      </div>
    </section>
  );
}

/** In the footer, so that a choice can be changed at any time. */
export const CookieSettingsButton = () => (
  <button type="button" onClick={reopenCookieChoice} className="hover:text-brand">Cookie Settings</button>
);
