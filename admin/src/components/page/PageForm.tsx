import { useForm, Controller } from "react-hook-form";
import { Eye, FileText, Link2, Search } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { SideColumn, SidePanel } from "@/components/form/SideColumn";
import { RichTextEditor } from "@/components/form/RichTextEditor";
import type { Page, PageFormValues } from "@/types/page";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().optional(),
  content: z.string().optional(),
  parentId: z.string().optional(),
  pageOrder: z.number().optional(),
  isActive: z.boolean(),
  metaTitle: z.string().optional(),
  metaKeywords: z.string().optional(),
  metaDescription: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface PageFormProps {
  defaultValues?: Page;
  /** Other pages, for the parent picker — excludes the page being edited. */
  pages?: Page[];
  onSubmit: (data: PageFormValues) => Promise<boolean>;
  submitLabel: string;
}

export function PageForm({ defaultValues, pages = [], onSubmit, submitLabel }: PageFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      slug: defaultValues?.slug ?? "",
      content: defaultValues?.content ?? "",
      parentId: defaultValues?.parentId ?? "",
      pageOrder: defaultValues?.pageOrder ?? 0,
      isActive: defaultValues?.isActive ?? true,
      metaTitle: defaultValues?.meta?.metaTitle ?? "",
      metaKeywords: defaultValues?.meta?.metaKeywords ?? "",
      metaDescription: defaultValues?.meta?.metaDescription ?? "",
    },
  });
  const { register, control, formState: { errors } } = form;

  const parentOptions = pages
    .filter((p) => p.id !== defaultValues?.id)
    .map((p) => ({ value: p.id, label: p.title }));

  const submit = (values: FormValues) => {
    return onSubmit({
      title: values.title,
      slug: values.slug || undefined,
      content: values.content,
      parentId: values.parentId || null,
      pageOrder: values.pageOrder,
      isActive: values.isActive,
      metaTitle: values.metaTitle,
      metaKeywords: values.metaKeywords,
      metaDescription: values.metaDescription,
    });
  };

  return (
    <FormShell form={form} onSubmit={submit} submitLabel={submitLabel}>
      <SideColumn
        side={
          <>
            <SidePanel title="Visibility" icon={Eye}>
              <Checkbox label="Active" {...register("isActive")} />
            </SidePanel>
            <SidePanel title="Address" icon={Link2}>
              <Input id="page-slug" label="Slug" hint="Leave blank to auto-generate from the title" error={errors.slug?.message} {...register("slug")} />
              {/* Controlled, so the saved parent still shows when the list of pages arrives later. */}
              <Controller
                name="parentId"
                control={control}
                render={({ field }) => (
                  <Select id="page-parentId" label="Parent Page" placeholder="None (top-level)" options={parentOptions} error={errors.parentId?.message} {...field} />
                )}
              />
            </SidePanel>
          </>
        }
      >
        <FormSection title="Content" icon={FileText} columns={2}>
          <div className="sm:col-span-2">
            <Input id="page-title" label="Title" required error={errors.title?.message} {...register("title")} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Body</label>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  placeholder="Write the page content…"
                />
              )}
            />
            {errors.content && <p data-form-error className="mt-1 text-xs text-red-600">{errors.content.message}</p>}
          </div>
        </FormSection>

        <FormSection title="SEO" icon={Search} description="Overrides for search engines" columns={2}>
          <Input id="page-metaTitle" label="Meta Title" error={errors.metaTitle?.message} {...register("metaTitle")} />
          <Input id="page-metaKeywords" label="Meta Keywords" error={errors.metaKeywords?.message} {...register("metaKeywords")} />
          <div className="sm:col-span-2">
            <Textarea
              id="page-metaDescription"
              label="Meta Description"
              rows={2}
              error={errors.metaDescription?.message}
              {...register("metaDescription")}
            />
          </div>
        </FormSection>
      </SideColumn>
    </FormShell>
  );
}
