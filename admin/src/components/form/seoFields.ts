import { z } from "zod";

/** The website adds this to every title: frontend/src/app/layout.tsx. */
export const TITLE_ENDING = " | Langtang Ri";

export const BEST_TITLE = 60 - TITLE_ENDING.length;
export const BEST_DESCRIPTION = 160;

/** The limits match the backend's DTOs. */
export const metaTitleField = z.string().trim().max(120, "Keep this under 120 characters");
export const metaDescriptionField = z.string().trim().max(320, "Keep this under 320 characters");

export const lengthHint = (text: string, best: number, whenEmpty: string) => {
  const { length } = text.trim();
  if (length === 0) return whenEmpty;
  return length > best ? `${length} characters. Google may cut it off after about ${best}.` : `${length} of about ${best} characters.`;
};
