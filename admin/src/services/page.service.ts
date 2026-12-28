import { createResourceService } from "@/lib/resource";
import type { Page, PageFormValues } from "@/types/page";

export const pageService = createResourceService<Page, PageFormValues>("/pages");
