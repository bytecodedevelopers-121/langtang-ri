import { UserRound } from "lucide-react";
import Image from "next/image";
import { RichText } from "@/components/ui/RichText";
import type { TeamMember } from "@/features/team/types/team-member.types";
import { toRichHtml } from "@/lib/content/rich-text";

/** Grows with the bio, so long ones are never cut off. */
export function TeamMemberCard({ member }: { member: TeamMember }) {
  const { name, position, bio, photoUrl } = member;
  return (
    <li className="flex flex-col gap-6 rounded-[40px] bg-[#f7f7f7] p-4 pb-8 sm:flex-row sm:gap-[35px] sm:pr-7">
      <div className="shrink-0 text-center sm:w-[274px]">
        <div className="relative grid aspect-[274/327] place-items-center overflow-hidden rounded-[20px] bg-line text-muted">
          {photoUrl ? (
            <Image src={photoUrl} alt={name} fill sizes="(min-width: 640px) 274px, 100vw" className="object-cover" />
          ) : (
            <UserRound aria-hidden="true" strokeWidth={1} className="size-24" />
          )}
        </div>
        <h2 className="mt-5 font-bold break-words text-ink">{name}</h2>
        <p className="mt-2 px-4 text-sm leading-6 break-words text-body/80">{position}</p>
      </div>
      <RichText html={toRichHtml(bio)} className="min-w-0 px-2 text-sm leading-6 text-body/80 sm:px-0" />
    </li>
  );
}
