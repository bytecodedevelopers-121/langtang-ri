import { BlogForm } from "@/components/blog/BlogForm";
import { EditScreen } from "@/components/resource/EditScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { blogHooks } from "@/hooks/queries/useBlogs";

export default function BlogDetailPage() {
  return (
    <EditScreen
      hooks={blogHooks}
      one="blog post"
      listPath={PATHS.BLOGS}
      title={({ title }) => title}
      websiteUrl={({ isActive, deletedAt, slug }) => (isActive && !deletedAt ? WEBSITE.blogPost(slug) : undefined)}
    >
      {(item, form) => <BlogForm defaultValues={item} {...form} />}
    </EditScreen>
  );
}
