import { PageHero } from "@/components/sections/PageHero";
import { TeamMemberCard } from "@/components/team/TeamMemberCard";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { getTeam } from "@/features/team/api/get-team";
import { fixedPageMetadata } from "@/lib/seo/page-metadata";

export const generateMetadata = () => fixedPageMetadata("/team");

export default async function TeamPage() {
  const team = await getTeam();

  return (
    <>
      {/* The design's banner has no photo yet, so this borrows one from the home page. */}
      <PageHero
        title="Our Team"
        description="Meet the people who plan your trip and walk it with you."
        image="/images/home/cta-sunset.webp"
        path={routes.team}
      />
      <section aria-label="Team members" className="py-16 lg:py-24">
        <Container>
          {team.length > 0 ? (
            <ul className="grid gap-6 xl:grid-cols-2">
              {team.map((member) => <TeamMemberCard key={member.id} member={member} />)}
            </ul>
          ) : (
            <p className="text-center text-lg text-body">Our team will be introduced here soon.</p>
          )}
        </Container>
      </section>
    </>
  );
}
