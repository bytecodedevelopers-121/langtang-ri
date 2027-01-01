import type { TrekAlbum } from '@prisma/client';
import { escapeHtml as esc } from '../../lib/escape-html';

/** Tells staff that an album is waiting. */
export function albumAlertEmail(album: TrekAlbum, photoCount: number): { subject: string; html: string } {
  return {
    subject: `New trek album: ${album.trekName.replace(/[\r\n]+/g, ' ')}`,
    html: `
    <body style="font-family: Verdana, sans-serif; font-size:12pt;">
      <p>${esc(album.name)} sent ${photoCount} ${photoCount === 1 ? 'photo' : 'photos'} from ${esc(album.trekName)}.</p>
      <p style="white-space:pre-line;">${esc(album.story)}</p>
      <p>It stays off the website until you publish it in the admin, under Trek Albums.</p>
    </body>
  `,
  };
}
