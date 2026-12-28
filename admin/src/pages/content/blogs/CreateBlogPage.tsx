import { BlogForm } from "@/components/blog/BlogForm";
import { CreateScreen } from "@/components/resource/CreateScreen";
import { PATHS } from "@/constants/PATHS";
import { blogHooks } from "@/hooks/queries/useBlogs";

export default function CreateBlogPage() {
  return (
    <CreateScreen hooks={blogHooks} title="Add Blog Post" listPath={PATHS.BLOGS} next={({ id }) => PATHS.BLOG_DETAIL(id)}>
      {(form) => <BlogForm {...form} />}
    </CreateScreen>
  );
}
