import type { Metadata } from "next";
import { StatusMessage } from "@/components/sections/StatusMessage";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusMessage title="This trail isn’t open yet" action={<ButtonLink href={routes.home} arrow>Back to Home</ButtonLink>}>
      The page you are looking for doesn’t exist, or we are still building it.
    </StatusMessage>
  );
}
