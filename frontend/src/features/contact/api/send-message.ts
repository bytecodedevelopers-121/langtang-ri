import { sendToApi, type SendResult } from "@/lib/api/send-to-api";

/** Mirrors backend/src/modules/contact-message/dto/create-contact-message.dto.ts. */
export interface NewMessage {
  name: string;
  email: string;
  phone: string;
  /** Staff can filter by this under Contact Messages in the admin. */
  type: "Contact form" | "Custom trip";
  /** The page it was sent from. */
  url: string;
  /** At most 3000 characters. */
  message: string;
  numberOfTraveller?: number;
  captchaToken?: string;
}

export const sendMessage = (message: NewMessage): Promise<SendResult<unknown>> =>
  sendToApi("/contacts", message, {
    failed: "We couldn’t send your message. Please check your details and your connection, then try again.",
    explained: [403, 429],
  });

/** "Label: answer" on a line each, leaving out what wasn't answered. */
export const toLines = (rows: [label: string, answer: string][]): string =>
  rows.flatMap(([label, answer]) => (answer ? [`${label}: ${answer}`] : [])).join("\n");
