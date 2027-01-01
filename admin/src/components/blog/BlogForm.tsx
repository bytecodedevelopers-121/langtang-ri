import { useForm, Controller } from "react-hook-form";
import { Eye, FileText, Image as ImageIcon, Search, Tags } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormSection } from "@/components/form/FormSection";
import { FormShell } from "@/components/form/FormShell";
import { SideColumn, SidePanel } from "@/components/form/SideColumn";
import { RichTextEditor } from "@/components/form/RichTextEditor";
import { MultiSelectTags } from "@/components/ui/MultiSelectTags";
import { AttachmentField } from "@/components/media/AttachmentField";
import { BlogAuthorFormDrawer } from "@/components/blog-author/BlogAuthorFormDrawer";
import { ScopedCategoryCreateDrawer } from "@/components/category/ScopedCategoryCreateDrawer";
import { useInlineCreate } from "@/hooks/useInlineCreate";
import { useBlogAuthors, useCreateBlogAuthor } from "@/hooks/queries/useBlogAuthors";
import { useCategoriesByTypeKey } from "@/hooks/useCategoriesByTypeKey";
import { useCreateCategory } from "@/hooks/queries/useCategories";
import type { Blog, BlogFormValues } from "@/types/blog";
import type { CreateBlogAuthorDto } from "@/types/blog-author";

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  slug: z.string().optional(),
  abstract: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  blogDate: z.string().min(1, "Date is required"),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  authorIds: z.array(z.string()),
  categoryIds: z.array(z.string()),
  metaTitle: z.string().optional(),
  metaKeywords: z.string().optional(),
  metaDescription: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface BlogFormProps {
  defaultValues?: Blog;
  onSubmit: (data: BlogFormValues) => Promise<boolean>;
  submitLabel: string;
}

export function BlogForm({ defaultValues, onSubmit, submitLabel }: BlogFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      slug: defaultValues?.slug ?? "",
      abstract: defaultValues?.abstract ?? "",
      content: defaultValues?.content ?? "",
      blogDate: (defaultValues?.blogDate ?? new Date().toISOString()).slice(0, 10),
      isActive: defaultValues?.isActive ?? true,
      isFeatured: defaultValues?.isFeatured ?? false,
      authorIds: defaultValues?.authors.map((a) => a.id) ?? [],
      categoryIds: defaultValues?.categories.map((c) => c.id) ?? [],
      metaTitle: defaultValues?.meta?.metaTitle ?? "",
      metaKeywords: defaultValues?.meta?.metaKeywords ?? "",
      metaDescription: defaultValues?.meta?.metaDescription ?? "",
    },
  });
  const { register, control, formState: { errors } } = form;

  const { data: authorsData } = useBlogAuthors({ perPage: 200, isActive: true });
  const authorOptions = (authorsData?.data.items ?? []).map((a) => ({ value: a.id, label: a.name }));

  // Blog categorization uses the generic Category/CategoryType taxonomy,
  // scoped to whichever CategoryType has key "blog".
  const blogCategories = useCategoriesByTypeKey("blog");



  const authorCreate = useInlineCreate(useCreateBlogAuthor(), (res) => ({ value: res.data.id, label: res.data.name }));
  const categoryCreate = useInlineCreate(useCreateCategory(), (res) => ({ value: res.data.id, label: res.data.title }));

  const submit = (values: FormValues) => {
    return onSubmit({
      title: values.title,
      slug: values.slug || undefined,
      abstract: values.abstract,
      content: values.content,
      blogDate: values.blogDate,
      isActive: values.isActive,
      isFeatured: values.isFeatured,
      authorIds: values.authorIds,
      categoryIds: values.categoryIds,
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
              <Checkbox label="Feature (shown first on the home page)" {...register("isFeatured")} />
              <Input id="blog-blogDate" label="Date" type="date" required error={errors.blogDate?.message} {...register("blogDate")} />
            </SidePanel>
            <SidePanel title="Authors and categories" icon={Tags}>
              <Controller
                name="authorIds"
                control={control}
                render={({ field }) => (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">Authors</label>
                    <MultiSelectTags
                      options={authorOptions}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Add author…"
                      create={{
                        label: "Author",
                        render: ({ isOpen, onClose, onCreated }) => (
                          <BlogAuthorFormDrawer
                            isOpen={isOpen}
                            onClose={onClose}
                            author={null}
                            onSubmit={(data) => authorCreate.submit(data as CreateBlogAuthorDto, onCreated)}
                            isLoading={authorCreate.isLoading}
                            error={authorCreate.error}
                            onDismissError={authorCreate.clearError}
                          />
                        ),
                      }}
                    />
                  </div>
                )}
              />
              <Controller
                name="categoryIds"
                control={control}
                render={({ field }) => (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">Categories</label>
                    {blogCategories.categoryType ? (
                      <MultiSelectTags
                        options={blogCategories.options}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Add category…"
                        create={{
                          label: "Category",
                          render: ({ isOpen, onClose, onCreated }) => (
                            <ScopedCategoryCreateDrawer
                              isOpen={isOpen}
                              onClose={onClose}
                              typeLabel="Blog"
                              onSubmit={(data) =>
                                categoryCreate.submit({ ...data, typeId: blogCategories.categoryType!.id }, onCreated)
                              }
                              isLoading={categoryCreate.isLoading}
                              error={categoryCreate.error}
                              onDismissError={categoryCreate.clearError}
                            />
                          ),
                        }}
                      />
                    ) : (
                      <p className="text-xs text-gray-500">
                        No "blog" category type exists yet — create one under Category Types first.
                      </p>
                    )}
                  </div>
                )}
              />
            </SidePanel>
            <SidePanel title="Images" icon={ImageIcon}>
              <AttachmentField
                label="Thumbnail"
                hint="Shown uncropped on blog cards and listings. 1200 × 900 px — 4:3."
                ownerType="blog"
                ownerId={defaultValues?.id}
                role="FEATURED"
              />
              <AttachmentField
                label="Banner Image"
                hint="Wide strip at the top of the post's detail page. 1650 × 650 px — ~2.5:1."
                ownerType="blog"
                ownerId={defaultValues?.id}
                role="SINGLE_BANNER"
              />
            </SidePanel>
          </>
        }
      >
        <FormSection title="Content" icon={FileText} columns={2}>
          <div className="sm:col-span-2">
            <Input id="blog-title" label="Title" required error={errors.title?.message} {...register("title")} />
          </div>
          <div className="sm:col-span-2">
            <Input id="blog-slug" label="Slug" hint="Leave blank to auto-generate from the title" error={errors.slug?.message} {...register("slug")} />
          </div>
          <div className="sm:col-span-2">
            <Textarea id="blog-abstract" label="Abstract" rows={2} error={errors.abstract?.message} {...register("abstract")} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Body <span className="text-red-500">*</span>
            </label>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <RichTextEditor value={field.value} onChange={field.onChange} placeholder="Write the blog post…" />
              )}
            />
            {errors.content && <p data-form-error className="mt-1 text-xs text-red-600">{errors.content.message}</p>}
          </div>
        </FormSection>

        <FormSection title="SEO" icon={Search} description="Overrides for search engines" columns={2}>
          <Input id="blog-metaTitle" label="Meta Title" error={errors.metaTitle?.message} {...register("metaTitle")} />
          <Input id="blog-metaKeywords" label="Meta Keywords" error={errors.metaKeywords?.message} {...register("metaKeywords")} />
          <div className="sm:col-span-2">
            <Textarea
              id="blog-metaDescription"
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
