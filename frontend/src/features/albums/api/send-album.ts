import { sendToApi, type SendResult } from "@/lib/api/send-to-api";

/** Mirrors backend/src/modules/trek-album/dto/create-trek-album.dto.ts. */
export interface NewAlbum {
  name: string;
  country: string;
  trekName: string;
  /** YYYY-MM, or empty. */
  trekMonth: string;
  story: string;
  photos: { file: Blob; caption: string }[];
  captchaToken?: string;
}

/** Matches MAX_ALBUM_PHOTOS in backend/src/config/multer.ts. */
export const MAX_PHOTOS = 10;

/** Waits for staff to publish it in the admin, under Trek Albums. */
export function sendAlbum({ photos, ...fields }: NewAlbum): Promise<SendResult<unknown>> {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) if (value !== undefined) form.append(name, value);
  form.append("captions", JSON.stringify(photos.map(({ caption }) => caption)));
  for (const { file } of photos) form.append("photos", file, "photo");
  return sendToApi("/trek-albums", form, {
    failed: "We couldn’t send your album. Please check your connection, then try again.",
    explained: [403, 429],
    // Slow connections need minutes for ten photos.
    timeoutMs: 300_000,
  });
}
