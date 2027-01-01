"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useFormState } from "./form-state";

interface Turnstile {
  render: (box: HTMLElement, options: Record<string, unknown>) => string | undefined;
  remove: (id: string) => void;
}

/** The API reads the answer under this name. */
export const CAPTCHA_FIELD = "captchaToken";

/** Undefined while the site has no captcha. */
export const captchaToken = (form: FormData): string | undefined => form.get(CAPTCHA_FIELD)?.toString();

/** Cloudflare Turnstile, for inside a CheckedForm. Nothing without a key: see .env.example. */
export function Captcha() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const { tries } = useFormState();
  return siteKey ? <Widget key={tries} siteKey={siteKey} /> : null;
}

function Widget({ siteKey }: { siteKey: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [token, setToken] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  const problem = useFormState().problems[CAPTCHA_FIELD];

  useEffect(() => {
    const { turnstile } = window as { turnstile?: Turnstile };
    if (!isLoaded || !box.current || !turnstile) return;
    const id = turnstile.render(box.current, {
      sitekey: siteKey,
      theme: "light",
      // The wide one needs 300px.
      size: box.current.clientWidth < 300 ? "compact" : "flexible",
      "response-field": false,
      callback: (answer: string) => {
        setToken(answer);
        setHasFailed(false);
      },
      // Turnstile then starts over by itself.
      "expired-callback": () => setToken(""),
      "error-callback": () => {
        setToken("");
        setHasFailed(true);
        return true;
      },
    });
    return () => {
      if (id) turnstile.remove(id);
    };
  }, [isLoaded, siteKey]);

  return (
    <div>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setIsLoaded(true)} onError={() => setHasFailed(true)} />
      <div ref={box} className="min-h-[65px] max-w-[400px]" />
      <input type="hidden" name={CAPTCHA_FIELD} value={token} />
      <p role="alert" className="text-[13px] leading-5 text-brand">
        {hasFailed ? "The security check couldn’t load. Please check your connection, turn off any ad blocker for this page, then refresh it." : !token && problem}
      </p>
    </div>
  );
}
