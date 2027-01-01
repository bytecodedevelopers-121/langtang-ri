import { useSyncExternalStore } from "react";

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const never = () => () => {};

/** The first day a trip can start. Undefined at first: only the browser knows today's date, as pages are built ahead of time. */
export const useTomorrow = (): string | undefined => useSyncExternalStore(never, tomorrow, () => undefined);
