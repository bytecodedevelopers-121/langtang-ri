type Refresh = (tags: string[], paths?: string[]) => Promise<void>;

let refresh: Refresh | undefined;

/** Called once by config/container.ts. */
export const setFrontendRefresh = (handler: Refresh): void => {
  refresh = handler;
};

/**
 * Tells the public website that cached tags/paths are stale. Stored and repeated until the website confirms
 * (modules/cache-refresh). Never throws, so it can't fail the write that triggered it.
 */
export const revalidateFrontendTags: Refresh = async (tags, paths) => refresh?.(tags, paths);
