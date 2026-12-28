import "server-only";
import { sampleContent } from "@/lib/sample-content";
import { sampleAlbums } from "../data/sample-albums";
import type { TrekAlbum } from "../types/album.types";

/** Replace the body once travellers can upload albums. */
export async function getAlbums(): Promise<TrekAlbum[]> {
  return sampleContent(sampleAlbums);
}
