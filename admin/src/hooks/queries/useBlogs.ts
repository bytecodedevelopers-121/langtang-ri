import { createResourceHooks } from "@/lib/resource";
import { blogService } from "@/services/blog.service";

export const blogHooks = createResourceHooks("blogs", "Blog post", blogService);
