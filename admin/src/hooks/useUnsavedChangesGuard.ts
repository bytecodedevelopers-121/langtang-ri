import { createContext, useContext, useEffect, useId } from "react";
import { useBlocker } from "react-router-dom";
import { hasUnsavedChanges, setFormDirty } from "@/lib/unsavedChanges";

const MESSAGE = "You have unsaved changes. If you leave, they will be lost.";

/** For a part of a page that wants to know about the form inside it, such as a tab. */
export const UnsavedChangesContext = createContext<((isUnsaved: boolean) => void) | null>(null);

/** Tells `useUnsavedChangesPrompt` that this form would lose something. Any number of forms can be on one page. */
export function useUnsavedChangesGuard(isDirty: boolean) {
  const id = useId();
  const report = useContext(UnsavedChangesContext);
  useEffect(() => {
    setFormDirty(id, isDirty);
    report?.(isDirty);
    return () => {
      setFormDirty(id, false);
      report?.(false);
    };
  }, [id, isDirty, report]);
}

/**
 * Used once, in the layout, because the router allows only one blocker. Asks before leaving a page
 * with unsaved changes, whether by a link, the back button, a refresh or closing the tab.
 */
export function useUnsavedChangesPrompt() {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => currentLocation.pathname !== nextLocation.pathname && hasUnsavedChanges());

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm(MESSAGE)) blocker.proceed();
    else blocker.reset();
  }, [blocker]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);
}
