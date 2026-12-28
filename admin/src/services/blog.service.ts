import { createResourceService } from "@/lib/resource";
import type { Blog, BlogFormValues } from "@/types/blog";

export const blogService = createResourceService<Blog, BlogFormValues>("/blogs");
