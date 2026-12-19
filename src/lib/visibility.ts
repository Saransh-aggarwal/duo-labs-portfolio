import type { PortfolioData, VisibilityManifest } from "./types";

/**
 * Pure hide-if-empty visibility engine.
 * Public navigation tabs and page sections are strictly derived from published records.
 */
export function computeVisibility(data: PortfolioData): VisibilityManifest {
  const publishedMembers = data.members.filter((m) => m.published);
  const publishedProjects = data.projects.filter((p) => p.published);
  const publishedExperiences = data.experiences.filter((e) => e.published);
  const publishedCollaborators = data.collaborators.filter((c) => c.published);

  const contactVisible = Boolean(
    data.settings.contactEmail.trim() ||
      data.settings.bookingUrl.trim() ||
      data.settings.contactFormEnabled
  );

  const sections = {
    party: publishedMembers.length > 0,
    projects: publishedProjects.length > 0,
    experience: publishedExperiences.length > 0,
    collaborators: publishedCollaborators.length > 0,
    contact: contactVisible,
  };

  const navItems: VisibilityManifest["navItems"] = [];
  if (sections.party) {
    navItems.push({
      key: "party",
      label: publishedMembers.length === 1 ? "Builder" : "Team",
      href: "#party",
    });
  }
  if (sections.projects) {
    navItems.push({ key: "projects", label: "Projects", href: "#projects" });
  }
  if (sections.experience) {
    navItems.push({ key: "experience", label: "Experience", href: "#experience" });
  }
  if (sections.collaborators) {
    navItems.push({ key: "collaborators", label: "Allies", href: "#collaborators" });
  }
  if (sections.contact) {
    navItems.push({ key: "contact", label: "Contact", href: "#contact" });
  }

  const unreadMessages = data.messages.filter((m) => !m.isRead).length;

  return {
    sections,
    navItems,
    counts: {
      party: { published: publishedMembers.length, total: data.members.length },
      projects: { published: publishedProjects.length, total: data.projects.length },
      experience: {
        published: publishedExperiences.length,
        total: data.experiences.length,
      },
      collaborators: {
        published: publishedCollaborators.length,
        total: data.collaborators.length,
      },
      contact: { configured: contactVisible, unreadMessages },
    },
  };
}
