import { getErrorMessage, getErrorStatus } from "@/lib/apiError";
import type { ApiResponse } from "@/types/api.types";
import type { PageContent, SitePage } from "@/types/sitePage";

const SAVE_AFTER_MS = 800;
const RETRY_AFTER_MS = 5_000;

export interface DraftState {
  /** As the server last confirmed it. */
  page: SitePage;
  /** What is on the screen. */
  content: PageContent;
  /** conflict: someone else saved first, so nothing is sent until the user chooses. */
  save: "saved" | "waiting" | "saving" | "failed" | "conflict";
  error: string | null;
  /** While publishing, discarding or restoring, nothing can be typed. */
  isBusy: boolean;
}

interface DraftApi {
  get: () => Promise<ApiResponse<SitePage>>;
  saveDraft: (version: number, content: PageContent) => Promise<ApiResponse<SitePage>>;
}

/**
 * Saves the page while it is being edited: shortly after the last change, one request at a time, and again by itself
 * if the connection drops. It never overwrites what someone else saved without asking.
 */
export class DraftStore {
  private state: DraftState;
  private api: DraftApi;
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private running: Promise<void> | null = null;

  constructor(page: SitePage, api: DraftApi) {
    this.api = api;
    this.state = { page, content: page.content, save: "saved", error: null, isBusy: false };
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  getState = (): DraftState => this.state;

  private set(change: Partial<DraftState>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }

  private adopt(page: SitePage) {
    this.set({ page, content: page.content, save: "saved", error: null });
  }

  private schedule(delay: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), delay);
  }

  edit(change: (content: PageContent) => PageContent) {
    if (this.state.isBusy) return;
    const isConflict = this.state.save === "conflict";
    this.set({ content: change(this.state.content), save: isConflict ? "conflict" : "waiting" });
    if (!isConflict) this.schedule(SAVE_AFTER_MS);
  }

  /** Saves what is waiting, now. False when it could not be saved. */
  flush = async (): Promise<boolean> => {
    clearTimeout(this.timer);
    this.running ??= this.saveUntilDone().finally(() => {
      this.running = null;
    });
    await this.running;
    return this.getState().save === "saved";
  };

  private async saveUntilDone() {
    while (!["saved", "conflict"].includes(this.state.save)) {
      const { content, page } = this.state;
      this.set({ save: "saving" });
      try {
        const { data } = await this.api.saveDraft(page.version, content);
        // More may have been typed meanwhile.
        this.set({ page: data, save: this.state.content === content ? "saved" : "waiting", error: null });
      } catch (error) {
        const status = getErrorStatus(error);
        if (status === 409) return this.set({ save: "conflict" });
        this.set({ save: "failed", error: getErrorMessage(error, "You seem to be offline.") });
        // Trying again helps when the connection or the server is down, not when the server refuses.
        if (status === undefined || status >= 500) this.schedule(RETRY_AFTER_MS);
        return;
      }
    }
  }

  /** Publishes, discards or restores. False when someone else changed the page first. Throws any other error. */
  async act(action: (version: number) => Promise<ApiResponse<SitePage>>): Promise<boolean> {
    this.set({ isBusy: true });
    try {
      if (!(await this.flush())) return false;
      this.adopt((await action(this.state.page.version)).data);
      return true;
    } catch (error) {
      if (getErrorStatus(error) !== 409) throw error;
      this.set({ save: "conflict" });
      return false;
    } finally {
      this.set({ isBusy: false });
    }
  }

  /** Shows what others saved, if nothing here would be lost. Returns the page when it changed. */
  async checkForChanges(): Promise<SitePage | null> {
    const canAdopt = () => this.state.save === "saved" && !this.state.isBusy;
    if (!canAdopt()) return null;
    const { data } = await this.api.get();
    if (!canAdopt() || data.version <= this.state.page.version) return null;
    this.adopt(data);
    return data;
  }

  async takeTheirs() {
    this.adopt((await this.api.get()).data);
  }

  async keepMine() {
    const { data } = await this.api.get();
    this.set({ page: data, save: "waiting" });
    await this.flush();
  }

  /** On leaving the page. */
  stop = () => {
    void this.flush();
  };
}
