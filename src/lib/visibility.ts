import type { PortfolioData, SectionToggles, VisibilityManifest } from "./types";

/**
 * Pure hide-if-empty + master toggle visibility engine.
 * A section renders publicly only when its admin toggle is ON and it has published data.
 */
export function computeVisibility(data: PortfolioData): VisibilityManifest {
  const toggles: SectionToggles = {
    party: data.settings.sectionToggles?.party !== false,
    projects: data.settings.sectionToggles?.projects !== false,
    experience: data.settings.sectionToggles?.experience !== false,
    collaborators: data.settings.sectionToggles?.collaborators !== false,
    contact: data.settings.sectionToggles?.contact !== false,
  };

  const publishedMembers = data.members.filter((m) => m.published);
  const publishedProjects = data.projects.filter((p) => p.published);
  const publishedExperiences = data.experiences.filter((e) => e.published);
  const publishedCollaborators = data.collaborators.filter((c) => c.published);

  const contactConfigured = Boolean(
    data.settings.contactEmail.trim() ||
      data.settings.contactPhone?.trim() ||
      data.settings.bookingUrl.trim() ||
      data.settings.contactFormEnabled
  );

  const sections: SectionToggles = {
    party: toggles.party && publishedMembers.length > 0,
    projects: toggles.projects && publishedProjects.length > 0,
    experience: toggles.experience && publishedExperiences.length > 0,
    collaborators: toggles.collaborators && publishedCollaborators.length > 0,
    contact: toggles.contact && contactConfigured,
  };

  const navItems: VisibilityManifest["navItems"] = [];
  if (sections.party) {
    navItems.push({
      key: "party",
      label: publishedMembers.length === 1 ? "Builder" : "Team",
      href: "/#party",
    });
  }
  if (sections.projects) {
    navItems.push({ key: "projects", label: "Projects", href: "/#projects" });
  }
  if (sections.experience) {
    navItems.push({ key: "experience", label: "Experience", href: "/#experience" });
  }
  if (sections.collaborators) {
    navItems.push({ key: "collaborators", label: "Allies", href: "/#collaborators" });
  }
  if (sections.contact) {
    navItems.push({ key: "contact", label: "Contact", href: "/#contact" });
  }

  const unreadMessages = data.messages.filter((m) => !m.isRead).length;

  return {
    sections,
    toggles,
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
      contact: { configured: contactConfigured, unreadMessages },
    },
  };
}
