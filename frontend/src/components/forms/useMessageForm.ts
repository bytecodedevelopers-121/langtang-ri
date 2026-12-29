import { useState, type SubmitEvent } from "react";
import { sendMessage, type NewMessage } from "@/features/contact/api/send-message";

/** Sends a form to Contact Messages in the admin. `read` turns its fields into the message. */
export function useMessageForm(read: (form: FormData, text: (name: string) => string) => NewMessage) {
  const [state, setState] = useState<"filling" | "sending" | "sent">("filling");
  const [error, setError] = useState("");

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "sending") return;
    const form = new FormData(event.currentTarget);
    setState("sending");
    setError("");
    const result = await sendMessage(read(form, (name) => String(form.get(name) ?? "").trim()));
    if ("error" in result) setError(result.error);
    setState("error" in result ? "filling" : "sent");
  };

  return { submit, error, isSending: state === "sending", isSent: state === "sent" };
}
