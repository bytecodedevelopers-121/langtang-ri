import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { captchaToken } from "./Captcha";
import { CheckedForm } from "./CheckedForm";
import { Field, TextInput } from "./fields";
import { fieldProblem } from "./field-problem";
import { SubmitButton } from "./SubmitButton";

// The script itself never loads here.
vi.mock("next/script", async () => {
  const { useEffect } = await import("react");
  return { default: function Script({ onReady }: { onReady: () => void }) { useEffect(onReady, [onReady]); return null; } };
});

let answer: ((token: string) => void) | undefined;
beforeEach(() => {
  vi.stubGlobal("turnstile", { render: (_box: HTMLElement, options: { callback: typeof answer }) => { answer = options.callback; return "1"; }, remove: vi.fn() });
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const input = (attributes: Record<string, string>) => Object.assign(document.createElement("input"), attributes);

it.each([
  ["text", " ", "Please fill this in."],
  ["email", "a@b", "full email address"],
  ["email", "a b@example.com", "full email address"],
  ["email", "name@example.com", undefined],
  ["tel", "-----", "full phone number"],
  ["tel", "call me", "digits"],
  ["tel", "1234567890123456", "full phone number"],
  ["tel", "(984) 123-4567", undefined],
])("a %s field with %j", (type, value, problem) => {
  const found = fieldProblem(input({ type, value, required: "true" }));
  if (problem) expect(found).toContain(problem);
  else expect(found).toBeUndefined();
});

function show() {
  const onSubmit = vi.fn<(form: FormData) => Promise<void>>(async () => {});
  render(
    <CheckedForm onSubmit={onSubmit}>
      <Field label="Name" htmlFor="name" required><TextInput id="name" name="name" required /></Field>
      <SubmitButton isSending={false} error="">Send</SubmitButton>
    </CheckedForm>,
  );
  return { onSubmit, name: screen.getByLabelText(/Name/), send: () => fireEvent.click(screen.getByRole("button", { name: "Send" })) };
}

it("explains a mistake under its field, moves there, and stops once it is corrected", async () => {
  const { onSubmit, name, send } = show();
  fireEvent.input(name, { target: { value: "  " } });
  send();
  expect(name).toHaveFocus();
  expect(name).toHaveAccessibleDescription("Please fill this in.");
  expect(name).toBeInvalid();
  fireEvent.input(name, { target: { value: "Asha" } });
  expect(screen.queryByText("Please fill this in.")).toBeNull();
  send();
  await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
  expect(captchaToken(onSubmit.mock.calls[0]![0])).toBeUndefined();
});

it("sends nothing before the captcha is done, and asks for a new answer for each try", async () => {
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "key");
  const { onSubmit, name, send } = show();
  fireEvent.input(name, { target: { value: "Asha" } });
  send();
  expect(screen.getByText(/wait until the security check is done/)).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();

  act(() => answer!("first"));
  expect(screen.queryByText(/security check/)).toBeNull();
  send();
  await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
  expect(captchaToken(onSubmit.mock.calls[0]![0])).toBe("first");
  await act(async () => {});
  send();
  expect(onSubmit).toHaveBeenCalledOnce();
  act(() => answer!("second"));
  send();
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
  expect(captchaToken(onSubmit.mock.calls[1]![0])).toBe("second");
});
