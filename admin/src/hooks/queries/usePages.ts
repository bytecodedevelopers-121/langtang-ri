import { createResourceHooks } from "@/lib/resource";
import { pageService } from "@/services/page.service";

export const pageHooks = createResourceHooks("pages", "Page", pageService);
