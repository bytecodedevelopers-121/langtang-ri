import { useEffect } from "react";
import { useRouteError } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { PATHS } from "@/constants/PATHS";

/**
 * In place of a page that failed. The router catches these errors before ErrorBoundary can. The usual cause is a new
 * version of the admin going live while an old one was open, which loading the page again puts right.
 */
export default function RouteErrorPage() {
  const error = useRouteError();
  useEffect(() => console.error("A page failed:", error), [error]);

  return (
    <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-bold text-gray-900">This page couldn’t be opened</h1>
      <p className="max-w-sm text-sm text-gray-600">The admin may have been updated while you had it open. Reload the page to get the latest version.</p>
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="max-w-lg overflow-auto rounded-lg bg-gray-900 p-3 text-left text-xs whitespace-pre-wrap text-red-300">{error.message}</pre>
      )}
      <div className="mt-2 flex gap-2">
        <Button onClick={() => window.location.reload()}>Reload the page</Button>
        {/* A full load, because a part that failed to load isn't asked for again. */}
        <Button variant="secondary" onClick={() => window.location.assign(PATHS.DASHBOARD)}>Back to dashboard</Button>
      </div>
    </div>
  );
}
