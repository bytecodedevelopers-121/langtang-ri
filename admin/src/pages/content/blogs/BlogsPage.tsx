import { ListScreen } from "@/components/resource/ListScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { blogHooks } from "@/hooks/queries/useBlogs";
import { useCategoriesByTypeKey } from "@/hooks/useCategoriesByTypeKey";
import { formatDate } from "@/lib/formatDate";

export default function BlogsPage() {
  const { options: categories } = useCategoriesByTypeKey("blog");
  return (
    <ListScreen
      hooks={blogHooks}
      title="Blogs"
      one="blog post"
      subject="blog"
      label={({ title }) => title}
      columns={[
        { key: "authors", header: "Authors", render: ({ authors }) => authors.map(({ name }) => name).join(", ") || "—" },
        { key: "blogDate", header: "Date", render: ({ blogDate }) => formatDate(blogDate) },
        { key: "isFeatured", header: "Featured", render: ({ isFeatured }) => (isFeatured ? "Yes" : "—") },
      ]}
      filters={[{ name: "categoryId", label: "Category", all: "All categories", options: categories }]}
      createPath={PATHS.BLOG_CREATE}
      editPath={PATHS.BLOG_DETAIL}
      websiteUrl={({ slug }) => WEBSITE.blogPost(slug)}
      deleteWarning="It moves to the Trash, where you can restore it."
      hasTrash
    />
  );
}
