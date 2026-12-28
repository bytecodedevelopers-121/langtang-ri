import { getNavigation } from "@/features/navigation/api/get-navigation";
import { HeaderBar } from "./HeaderBar";

export async function SiteHeader() {
  return <HeaderBar links={await getNavigation()} />;
}
