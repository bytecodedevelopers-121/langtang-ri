import { useEffect } from "react";
import { COMPANY_INFO } from "@/constants";

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | ${COMPANY_INFO.name} Admin`;
  }, [title]);
}
