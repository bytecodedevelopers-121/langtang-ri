import { Container } from "@/components/ui/Container";
import { getAlbums } from "@/features/albums/api/get-albums";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { AlbumCarousel } from "./AlbumCarousel";

export async function TrekAlbums(text: HomeSections["albums"]) {
  const albums = await getAlbums();
  if (albums.length === 0) return null;

  return (
    <section id="albums" className="py-10">
      <Container>
        <AlbumCarousel albums={albums} {...text} />
      </Container>
    </section>
  );
}
