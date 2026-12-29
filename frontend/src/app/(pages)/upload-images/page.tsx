import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { AlbumForm } from "@/components/upload-images/AlbumForm";
import { routes } from "@/config/routes";
import { fixedPageMetadata } from "@/lib/seo/page-metadata";

export const generateMetadata = () => fixedPageMetadata("/upload-images");

// The list of years has to move on.
export const revalidate = 86400;

export default function UploadImagesPage() {
  return (
    <>
      <BreadcrumbBar crumbs={[{ label: "Home", path: routes.home }, { label: "Share Your Trek Album", path: routes.uploadImages }]} />
      <div className="bg-surface pt-10 pb-16">
        <Container>
          <div className="mx-auto max-w-[980px]">
            <h1 className="mb-8 text-center font-display text-4xl leading-[1.2] text-ink md:text-5xl">Share Your Trek Album</h1>
            <AlbumForm thisYear={new Date().getFullYear()} />
          </div>
        </Container>
      </div>
    </>
  );
}
