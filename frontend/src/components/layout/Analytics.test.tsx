import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/script", () => ({ default: ({ src, id }: { src?: string; id?: string }) => <i data-testid="script" data-src={src ?? id} /> }));

async function open() {
  // A new visit: nothing kept in memory.
  vi.resetModules();
  const { Analytics } = await import("./Analytics");
  const { CookieSettingsButton } = await import("./CookieNotice");
  render(<><Analytics id="G-TEST1234" /><CookieSettingsButton /></>);
}
const notice = () => screen.queryByRole("region", { name: "Cookies" });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const scripts = () => screen.queryAllByTestId("script").length;
const isOff = () => (window as unknown as Record<string, unknown>)["ga-disable-G-TEST1234"];

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Google Analytics", () => {
  it("loads only after a visitor accepts, and remembers it", async () => {
    await open();
    expect(notice()).not.toBeNull();
    expect(scripts()).toBe(0);
    click("Accept");
    expect(notice()).toBeNull();
    expect(scripts()).toBe(2);
    expect(isOff()).toBe(false);

    cleanup();
    await open();
    expect(notice()).toBeNull();
    expect(scripts()).toBe(2);
  });

  it("never loads after declining", async () => {
    await open();
    click("Decline");
    cleanup();
    await open();
    expect(notice()).toBeNull();
    expect(scripts()).toBe(0);
  });

  it("stops, and removes its cookies, when a visitor changes their mind", async () => {
    await open();
    click("Accept");
    document.cookie = "_ga=1; path=/";
    document.cookie = "_ga_TEST1234=1; path=/";
    document.cookie = "other=1; path=/";
    click("Cookie Settings");
    expect(document.activeElement).toBe(notice());
    // Still the earlier choice, until there is another.
    expect(scripts()).toBe(2);
    click("Decline");
    expect(scripts()).toBe(0);
    expect(isOff()).toBe(true);
    expect(document.cookie).toBe("other=1");
  });

  it("asks again after a year", async () => {
    localStorage.setItem("cookie-choice", `granted ${Date.now() - 366 * 86_400_000}`);
    await open();
    expect(notice()).not.toBeNull();
    expect(scripts()).toBe(0);
  });

  it("follows a choice made in another tab, and works when nothing can be stored", async () => {
    await open();
    localStorage.setItem("cookie-choice", `denied ${Date.now()}`);
    act(() => void window.dispatchEvent(new Event("storage")));
    expect(notice()).toBeNull();

    cleanup();
    localStorage.clear();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    await open();
    click("Decline");
    expect(notice()).toBeNull();
  });
});
