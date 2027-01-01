import { ListScreen } from "@/components/resource/ListScreen";
import { Badge } from "@/components/ui/Badge";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { testimonialHooks } from "@/hooks/queries/useTestimonials";

export default function TestimonialsPage() {
  return (
    <ListScreen
      hooks={testimonialHooks}
      title="Testimonials"
      one="testimonial"
      subject="testimonial"
      label={({ name }) => name}
      columns={[
        {
          key: "content",
          header: "Contains",
          render: ({ quote, videoUrl }) => (
            <span className="flex gap-1.5">
              {quote && <Badge label="Review" variant="gray" />}
              {videoUrl && <Badge label="Video" variant="yellow" />}
            </span>
          ),
        },
        { key: "package", header: "Package", render: ({ package: trip }) => trip?.name ?? "—" },
        { key: "rating", header: "Stars", render: ({ rating }) => rating ?? "—" },
      ]}
      filters={[
        {
          name: "kind",
          label: "Kind",
          all: "Reviews and videos",
          options: [{ value: "written", label: "With a review" }, { value: "video", label: "With a video" }],
        },
      ]}
      createPath={PATHS.TESTIMONIAL_CREATE}
      editPath={PATHS.TESTIMONIAL_DETAIL}
      websiteUrl={() => WEBSITE.testimonials()}
      deleteWarning="It will disappear from the website. The photo stays in the Media Library."
      canReorder
    />
  );
}
