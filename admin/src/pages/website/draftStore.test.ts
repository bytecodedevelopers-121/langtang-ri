import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AxiosError, type AxiosResponse } from "axios";
import type { PageContent, SitePage } from "@/types/sitePage";
import { DraftStore } from "./draftStore";

const contentOf = (title: string): PageContent => ({ seo: { title, description: "" }, sections: [] });
const pageOf = (version: number, title: string) => ({ version, content: contentOf(title) }) as SitePage;
const reply = (data: SitePage) => ({ status: "success" as const, statusCode: 200, message: "", data }) as never;
const failure = (status?: number) => new AxiosError("x", undefined, undefined, undefined, status ? ({ status, data: { message: `error ${status}` } } as AxiosResponse) : undefined);

const api = { get: vi.fn(), saveDraft: vi.fn() };
let store: DraftStore;
const type = (title: string) => store.edit(() => contentOf(title));

beforeEach(() => {
  vi.useFakeTimers();
  store = new DraftStore(pageOf(1, "start"), api);
  api.saveDraft.mockImplementation(async (version: number, content: PageContent) => reply({ ...pageOf(version + 1, ""), content }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe("saving a page while it is edited", () => {
  it("waits for a pause, then saves once", async () => {
    type("a");
    type("ab");
    expect(api.saveDraft).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(800);
    expect(api.saveDraft.mock.calls).toEqual([[1, contentOf("ab")]]);
    expect(store.getState()).toMatchObject({ save: "saved", page: { version: 2 } });
  });

  it("never has two saves on their way, and doesn't lose what is typed during one", async () => {
    let finish = () => {};
    api.saveDraft.mockImplementationOnce((version: number, content: PageContent) => new Promise((resolve) => (finish = () => resolve(reply({ ...pageOf(version + 1, ""), content })))));
    type("a");
    await vi.advanceTimersByTimeAsync(800);
    type("ab");
    await vi.advanceTimersByTimeAsync(5_000);
    expect(api.saveDraft).toHaveBeenCalledTimes(1);
    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.saveDraft.mock.lastCall).toEqual([2, contentOf("ab")]);
    expect(store.getState()).toMatchObject({ save: "saved", content: contentOf("ab") });
  });

  it("tries again by itself after losing the connection, but not after a refusal", async () => {
    api.saveDraft.mockRejectedValueOnce(failure());
    type("a");
    await vi.advanceTimersByTimeAsync(800);
    expect(store.getState().save).toBe("failed");
    await vi.advanceTimersByTimeAsync(5_000);
    expect(store.getState().save).toBe("saved");

    api.saveDraft.mockRejectedValueOnce(failure(403));
    type("b");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(store.getState()).toMatchObject({ save: "failed", error: "error 403", content: contentOf("b") });
  });

  it("stops when someone else saved first, until the user chooses", async () => {
    const conflict = async () => {
      api.saveDraft.mockRejectedValueOnce(failure(409));
      type("mine");
      await vi.advanceTimersByTimeAsync(800);
      expect(store.getState().save).toBe("conflict");
      const calls = api.saveDraft.mock.calls.length;
      type("mine 2");
      await vi.advanceTimersByTimeAsync(60_000);
      expect(api.saveDraft).toHaveBeenCalledTimes(calls);
    };
    api.get.mockResolvedValue(reply(pageOf(7, "theirs")));
    await conflict();
    await store.keepMine();
    expect(api.saveDraft.mock.lastCall).toEqual([7, contentOf("mine 2")]);
    expect(store.getState().save).toBe("saved");

    await conflict();
    await store.takeTheirs();
    expect(store.getState()).toMatchObject({ save: "saved", content: contentOf("theirs"), page: { version: 7 } });
  });

  it("publishes only what was saved, and ignores typing meanwhile", async () => {
    type("a");
    const publish = vi.fn(async (version: number) => {
      type("too late");
      return reply({ ...pageOf(version + 1, "a") });
    });
    expect(await store.act(publish)).toBe(true);
    expect(publish).toHaveBeenCalledWith(2);
    expect(store.getState()).toMatchObject({ content: contentOf("a"), isBusy: false, page: { version: 3 } });

    api.saveDraft.mockRejectedValueOnce(failure(500));
    type("b");
    expect(await store.act(publish)).toBe(false);
    expect(publish).toHaveBeenCalledTimes(1);
  });

  it("shows other people's changes only when nothing would be lost", async () => {
    api.get.mockResolvedValue(reply(pageOf(5, "theirs")));
    type("mine");
    expect(await store.checkForChanges()).toBeNull();
    await store.flush();
    expect((await store.checkForChanges())?.version).toBe(5);
    expect(store.getState().content).toEqual(contentOf("theirs"));
  });
});
