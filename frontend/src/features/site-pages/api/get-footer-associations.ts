import "server-only";
import type { Association, HomeSections } from "../types/home.types";
import { getSitePage } from "./get-page-content";

/** From the home page's Associations section, whether or not that is hidden there. */
export async function getFooterAssociations(): Promise<Association[]> {
  const section = (await getSitePage("home")).content.sections.find(({ type }) => type === "associations");
  const { items } = section?.data as unknown as HomeSections["associations"];
  return items.filter(({ name, image, footer }) => name && image && footer === "yes");
}
