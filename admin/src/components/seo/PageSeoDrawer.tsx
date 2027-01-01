import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { GooglePreview } from "@/components/form/GooglePreview";
import { BEST_DESCRIPTION, BEST_TITLE, lengthHint, metaDescriptionField, metaTitleField, TITLE_ENDING } from "@/components/form/seoFields";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { PageText } from "@/constants/PAGE_SEO";
import type { PageSeo } from "@/services/pageSeo.service";

const schema = z.object({ metaTitle: metaTitleField, metaDescription: metaDescriptionField });

type FormValues = z.infer<typeof schema>;

export interface SeoPage extends PageSeo {
  name: string;
  /** What the website shows while nothing is saved. */
  own: PageText;
}

interface PageSeoDrawerProps {
  page: SeoPage;
  onSubmit: (page: PageSeo) => Promise<boolean>;
  onClose: () => void;
}

export function PageSeoDrawer({ page: { path, name, own, ...saved }, onSubmit, onClose }: PageSeoDrawerProps) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { metaTitle: saved.metaTitle ?? "", metaDescription: saved.metaDescription ?? "" },
  });
  const { metaTitle, metaDescription } = useWatch({ control }) as FormValues;
  const save = handleSubmit(async ({ metaTitle: title, metaDescription: description }) => {
    if (await onSubmit({ path, metaTitle: title || null, metaDescription: description || null })) onClose();
  });

  return (
    <Drawer
      isOpen
      onClose={onClose}
      title={`SEO: ${name}`}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => void save()} isLoading={isSubmitting}>Save SEO</Button>
        </div>
      }
    >
      <form className="space-y-4" noValidate onSubmit={(event) => void save(event)}>
        <GooglePreview title={`${metaTitle.trim() || own.title}${TITLE_ENDING}`} path={path} description={metaDescription.trim() || own.description} />
        <Input
          id="page-seo-title"
          label="SEO title"
          placeholder={own.title}
          error={errors.metaTitle?.message}
          hint={lengthHint(metaTitle, BEST_TITLE, `Empty: the website’s own title. “${TITLE_ENDING.trim()}” is added at the end.`)}
          {...register("metaTitle")}
        />
        <Textarea
          id="page-seo-description"
          label="SEO description"
          rows={4}
          placeholder={own.description}
          error={errors.metaDescription?.message}
          hint={lengthHint(metaDescription, BEST_DESCRIPTION, "Empty: the website’s own description.")}
          {...register("metaDescription")}
        />
        {/* Lets Enter save from the title. */}
        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </Drawer>
  );
}
