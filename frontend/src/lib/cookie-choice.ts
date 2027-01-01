import { useSyncExternalStore } from "react";

export type CookieChoice = "granted" | "denied";

const KEY = "cookie-choice";
/** Visitors are asked again after a year. */
const VALID_FOR = 365 * 86_400_000;

const listeners = new Set<() => void>();
/** Used when the browser doesn't let the site store anything: the choice then lasts until the page is left. */
let unsaved: string | null = null;
let isReopened = false;

const tellAll = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Chosen in another tab.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readChoice(): CookieChoice | null {
  let saved = unsaved;
  try {
    saved = localStorage.getItem(KEY) ?? unsaved;
  } catch {}
  const [choice, madeAt] = saved?.split(" ") ?? [];
  const isValid = (choice === "granted" || choice === "denied") && Date.now() - Number(madeAt) < VALID_FOR;
  return isValid ? choice : null;
}

export function chooseCookies(choice: CookieChoice): void {
  unsaved = `${choice} ${Date.now()}`;
  try {
    localStorage.setItem(KEY, unsaved);
  } catch {}
  isReopened = false;
  tellAll();
}

/** Shows the notice again. Until something else is chosen, the last choice still counts. */
export function reopenCookieChoice(): void {
  isReopened = true;
  tellAll();
}

/** Null when nothing was chosen yet, and undefined until the browser has been asked: pages are built ahead of time. */
export const useCookieChoice = (): CookieChoice | null | undefined => useSyncExternalStore<CookieChoice | null | undefined>(subscribe, readChoice, () => undefined);

export const useIsCookieChoiceReopened = (): boolean => useSyncExternalStore(subscribe, () => isReopened, () => false);
