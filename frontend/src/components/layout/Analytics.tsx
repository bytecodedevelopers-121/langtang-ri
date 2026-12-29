"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useCookieChoice } from "@/lib/cookie-choice";
import { CookieNotice } from "./CookieNotice";

/** Google's cookies may be on this address or on the domain above it, so every one is tried. */
function removeAnalyticsCookies() {
  const parts = window.location.hostname.split(".");
  const domains = ["", ...parts.map((_, index) => `; domain=.${parts.slice(index).join(".")}`)];
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0]!;
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

/** Google Analytics, only for visitors who agreed to it. `id` has been checked to be a plain id, so it is safe inside the script. */
export function Analytics({ id }: { id: string }) {
  const choice = useCookieChoice();

  // Google's own switch: a script that has already loaded can't be unloaded.
  useEffect(() => {
    Object.assign(window, { [`ga-disable-${id}`]: choice !== "granted" });
    if (choice === "denied") removeAnalyticsCookies();
  }, [choice, id]);

  return (
    <>
      <CookieNotice />
      {choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${id}");`}
          </Script>
        </>
      )}
    </>
  );
}
