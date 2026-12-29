import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Search } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { GooglePreview } from "@/components/form/GooglePreview";
import { BEST_DESCRIPTION, BEST_TITLE, lengthHint, metaDescriptionField, metaTitleField, TITLE_ENDING } from "@/components/form/seoFields";
import { SideColumn, SidePanel } from "@/components/form/SideColumn";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { WEBSITE } from "@/constants/WEBSITE";
import { searchDescription } from "@/lib/searchDescription";
import { slugify } from "@/lib/slugify";
import type { PackageSeo, PackageWithDetails } from "@/types/package";

/** The limits match backend/src/modules/package/dto/update-package.dto.ts. */
const schema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "The address can’t be empty")
    .max(150, "Keep this under 150 characters")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use only small letters (a-z), numbers and single hyphens"),
  metaTitle: metaTitleField,
  metaDescription: metaDescriptionField,
  imageAlt: z.string().trim().max(200, "Keep this under 200 characters"),
});

type FormValues = z.infer<typeof schema>;

interface PackageSeoFormProps {
  item: PackageWithDetails;
  onSubmit: (values: PackageSeo) => Promise<boolean>;
}

export function PackageSeoForm({ item, onSubmit }: PackageSeoFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { slug: item.slug, metaTitle: item.metaTitle ?? "", metaDescription: item.metaDescription ?? "", imageAlt: item.imageAlt ?? "" },
  });
  const { register, control, setValue, formState: { errors } } = form;
  const { slug, metaTitle, metaDescription } = useWatch({ control }) as FormValues;

  const days = `${item.durationDays} ${item.durationDays === 1 ? "day" : "days"}`;
  // What the website falls back to: frontend/src/app/(pages)/packages/[slug]/page.tsx.
  const description = metaDescription.trim() || searchDescription(item.details?.overview) || `${item.name}: ${days} of ${item.activity.name.toLowerCase()} in ${item.destination.name}.`;
  const cleanSlug = register("slug", { onBlur: () => setValue("slug", slugify(form.getValues("slug")), { shouldDirty: true, shouldValidate: true }) });

  return (
    <FormShell form={form} onSubmit={onSubmit} submitLabel="Save SEO">
      <SideColumn
        side={
          <SidePanel title="Google preview" icon={Eye} description="Roughly how this package looks in the results.">
            <GooglePreview title={`${metaTitle.trim() || item.name}${TITLE_ENDING}`} path={`/packages/${slug}`} description={description} />
          </SidePanel>
        }
      >
        <FormSection title="Search engines" icon={Search} columns={1}>
          <Input
            id="seo-slug"
            label="Page address (slug)"
            required
            error={errors.slug?.message}
            hint={
              slug === item.slug
                ? `${WEBSITE.package(slug) ?? `/packages/${slug}`}. Best kept as it is once the page is on Google.`
                : "Links to the old address will lead to the new one by themselves."
            }
            {...cleanSlug}
          />
          <Input
            id="seo-title"
            label="SEO title"
            placeholder={item.name}
            error={errors.metaTitle?.message}
            hint={lengthHint(metaTitle, BEST_TITLE, `Empty: the package’s name. “${TITLE_ENDING.trim()}” is added at the end.`)}
            {...register("metaTitle")}
          />
          <Textarea
            id="seo-description"
            label="SEO description"
            rows={3}
            error={errors.metaDescription?.message}
            hint={lengthHint(metaDescription, BEST_DESCRIPTION, "Empty: the start of the overview.")}
            {...register("metaDescription")}
          />
          <Input
            id="seo-imageAlt"
            label="Photo description (alt text)"
            placeholder="e.g. Trekkers crossing a suspension bridge in Langtang"
            error={errors.imageAlt?.message}
            hint="What the main photo shows, for Google and for people who can’t see it."
            {...register("imageAlt")}
          />
        </FormSection>
      </SideColumn>
    </FormShell>
  );
}
