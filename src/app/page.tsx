import { getPublishedPortfolio } from "@/lib/portfolio";
import { Navbar } from "@/components/public/Navbar";
import { HeroSection } from "@/components/public/HeroSection";
import { PartySection } from "@/components/public/PartySection";
import { ProjectsSection } from "@/components/public/ProjectsSection";
import { ExperienceSection } from "@/components/public/ExperienceSection";
import { CollaboratorsSection } from "@/components/public/CollaboratorsSection";
import { ContactSection } from "@/components/public/ContactSection";
import { Footer } from "@/components/public/Footer";

export const revalidate = 3600;

export default async function HomePage() {
  const { settings, members, projects, experiences, collaborators, visibility } =
    await getPublishedPortfolio();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar studioName={settings.studioName} navItems={visibility.navItems} />
      <main className="flex-1">
        <HeroSection
          settings={settings}
          memberCount={members.length}
          projectCount={projects.length}
          visibility={visibility}
        />
        {visibility.sections.party && <PartySection members={members} />}
        {visibility.sections.projects && <ProjectsSection projects={projects} />}
        {visibility.sections.experience && (
          <ExperienceSection experiences={experiences} />
        )}
        {visibility.sections.collaborators && (
          <CollaboratorsSection collaborators={collaborators} />
        )}
        {visibility.sections.contact && <ContactSection settings={settings} />}
      </main>
      <Footer settings={settings} navItems={visibility.navItems} />
    </div>
  );
}
