"use server";

import { requireAdmin } from "@/lib/auth";
import { portfolioStore } from "@/lib/store";
import { revalidatePortfolio } from "@/lib/portfolio";
import {
  collaboratorSchema,
  experienceSchema,
  memberSchema,
  projectSchema,
  slugify,
  studioSettingsSchema,
} from "@/lib/validators";
import type { SectionKey, SkillItem } from "@/lib/types";

export async function toggleSectionVisibilityAction(
  section: SectionKey,
  enabled: boolean
) {
  await requireAdmin();
  await portfolioStore.toggleSectionVisibility(section, enabled);
  revalidatePortfolio();
  return { ok: true };
}

export async function saveStudioSettingsAction(formData: FormData) {
  await requireAdmin();
  const parsed = studioSettingsSchema.safeParse({
    studioName: formData.get("studioName"),
    tagline: formData.get("tagline"),
    heroSubtitle: formData.get("heroSubtitle"),
    studioNote: formData.get("studioNote") ?? "",
    availabilityStatus: formData.get("availabilityStatus") ?? "open",
    availabilityLabel: formData.get("availabilityLabel") ?? "OPEN FOR PROJECTS",
    contactEmail: formData.get("contactEmail") ?? "",
    contactPhone: formData.get("contactPhone") ?? "",
    notificationWebhookUrl: formData.get("notificationWebhookUrl") ?? "",
    bookingUrl: formData.get("bookingUrl") ?? "",
    location: formData.get("location") ?? "",
    contactFormEnabled: formData.get("contactFormEnabled") === "on",
    sectionToggles: {
      party: formData.get("toggleParty") === "on",
      projects: formData.get("toggleProjects") === "on",
      experience: formData.get("toggleExperience") === "on",
      collaborators: formData.get("toggleCollaborators") === "on",
      contact: formData.get("toggleContact") === "on",
    },
    socials: {
      github: (formData.get("socialGithub") as string) ?? "",
      x: (formData.get("socialX") as string) ?? "",
      linkedin: (formData.get("socialLinkedin") as string) ?? "",
      website: (formData.get("socialWebsite") as string) ?? "",
    },
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  }

  await portfolioStore.updateSettings(parsed.data);
  revalidatePortfolio();
  return { ok: true };
}

function parseSkillsText(raw: string): SkillItem[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, levelPart] = line.split(":");
      const level = Number.parseInt((levelPart ?? "80").trim(), 10);
      return {
        name: (namePart ?? "").trim(),
        level: Number.isFinite(level) ? Math.max(1, Math.min(100, level)) : 80,
      };
    })
    .filter((s) => s.name.length > 0);
}

export async function saveMemberAction(formData: FormData) {
  await requireAdmin();
  const id = (formData.get("id") as string)?.trim() || undefined;
  const skills = parseSkillsText((formData.get("skillsText") as string) ?? "");
  const parsed = memberSchema.safeParse({
    slotLabel: formData.get("slotLabel") ?? "P1",
    name: formData.get("name"),
    role: formData.get("role"),
    specialty: formData.get("specialty") ?? "",
    bio: formData.get("bio") ?? "",
    avatarUrl: formData.get("avatarUrl") ?? "",
    skills,
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    githubUrl: formData.get("githubUrl") ?? "",
    linkedinUrl: formData.get("linkedinUrl") ?? "",
    websiteUrl: formData.get("websiteUrl") ?? "",
    published: formData.get("published") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid member fields." };
  }

  await portfolioStore.upsertMember({ ...parsed.data, id });
  revalidatePortfolio();
  return { ok: true };
}

export async function toggleMemberPublishedAction(id: string, published: boolean) {
  await requireAdmin();
  await portfolioStore.toggleMemberPublished(id, published);
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteMemberAction(id: string) {
  await requireAdmin();
  await portfolioStore.deleteMember(id);
  revalidatePortfolio();
  return { ok: true };
}

export async function saveProjectAction(formData: FormData) {
  await requireAdmin();
  const id = (formData.get("id") as string)?.trim() || undefined;
  const title = (formData.get("title") as string) ?? "";
  const techRaw = (formData.get("techStackText") as string) ?? "";
  const techStack = techRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const parsed = projectSchema.safeParse({
    title,
    slug: (formData.get("slug") as string)?.trim() || slugify(title),
    summary: formData.get("summary"),
    description: formData.get("description") ?? "",
    category: formData.get("category") ?? "Web App",
    contributor: formData.get("contributor") ?? "CO-OP",
    techStack,
    thumbnailUrl: formData.get("thumbnailUrl") ?? "",
    liveUrl: formData.get("liveUrl") ?? "",
    repoUrl: formData.get("repoUrl") ?? "",
    readmeUrl: formData.get("readmeUrl") ?? "",
    architectureNotes: formData.get("architectureNotes") ?? "",
    mermaidDiagram: formData.get("mermaidDiagram") ?? "",
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid project fields." };
  }

  await portfolioStore.upsertProject({ ...parsed.data, id });
  revalidatePortfolio();
  return { ok: true };
}

export async function toggleProjectPublishedAction(id: string, published: boolean) {
  await requireAdmin();
  await portfolioStore.toggleProjectPublished(id, published);
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteProjectAction(id: string) {
  await requireAdmin();
  await portfolioStore.deleteProject(id);
  revalidatePortfolio();
  return { ok: true };
}

export async function saveExperienceAction(formData: FormData) {
  await requireAdmin();
  const id = (formData.get("id") as string)?.trim() || undefined;
  const parsed = experienceSchema.safeParse({
    role: formData.get("role"),
    organization: formData.get("organization"),
    period: formData.get("period"),
    description: formData.get("description") ?? "",
    contributor: formData.get("contributor") ?? "CO-OP",
    published: formData.get("published") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid experience fields." };
  }

  await portfolioStore.upsertExperience({ ...parsed.data, id });
  revalidatePortfolio();
  return { ok: true };
}

export async function toggleExperiencePublishedAction(id: string, published: boolean) {
  await requireAdmin();
  await portfolioStore.toggleExperiencePublished(id, published);
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteExperienceAction(id: string) {
  await requireAdmin();
  await portfolioStore.deleteExperience(id);
  revalidatePortfolio();
  return { ok: true };
}

export async function saveCollaboratorAction(formData: FormData) {
  await requireAdmin();
  const id = (formData.get("id") as string)?.trim() || undefined;
  const parsed = collaboratorSchema.safeParse({
    name: formData.get("name"),
    role: formData.get("role"),
    company: formData.get("company") ?? "",
    avatarUrl: formData.get("avatarUrl") ?? "",
    quote: formData.get("quote") ?? "",
    websiteUrl: formData.get("websiteUrl") ?? "",
    published: formData.get("published") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid collaborator fields." };
  }

  await portfolioStore.upsertCollaborator({ ...parsed.data, id });
  revalidatePortfolio();
  return { ok: true };
}

export async function toggleCollaboratorPublishedAction(id: string, published: boolean) {
  await requireAdmin();
  await portfolioStore.toggleCollaboratorPublished(id, published);
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteCollaboratorAction(id: string) {
  await requireAdmin();
  await portfolioStore.deleteCollaborator(id);
  revalidatePortfolio();
  return { ok: true };
}

export async function markMessageReadAction(id: string, isRead: boolean) {
  await requireAdmin();
  await portfolioStore.markMessageRead(id, isRead);
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteMessageAction(id: string) {
  await requireAdmin();
  await portfolioStore.deleteMessage(id);
  revalidatePortfolio();
  return { ok: true };
}

export async function saveGmailConnectionAction(formData: FormData) {
  await requireAdmin();
  const gmailUser = ((formData.get("gmailUser") as string) ?? "").trim().toLowerCase();
  const rawPass = ((formData.get("gmailAppPassword") as string) ?? "").replace(/\s+/g, "");

  if (!gmailUser || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmailUser)) {
    return { error: "Please enter a valid Gmail address." };
  }

  const current = await portfolioStore.getAll();
  const keepExisting = !rawPass && Boolean(current.settings.gmailAppPasswordEnc);
  if (!keepExisting && rawPass.length < 8) {
    return {
      error: "Please enter your 16-character Google App Password (spaces are ignored).",
    };
  }

  const { encryptSecret } = await import("@/lib/crypto");
  const encryptedPass = keepExisting
    ? current.settings.gmailAppPasswordEnc
    : encryptSecret(rawPass);

  const existingRecipients = Array.isArray(current.settings.notificationEmails)
    ? current.settings.notificationEmails
    : [];
  const nextRecipients = existingRecipients.includes(gmailUser)
    ? existingRecipients
    : [gmailUser, ...existingRecipients];

  await portfolioStore.updateGmailSettings({
    gmailUser,
    gmailAppPasswordEnc: encryptedPass,
    notificationEmails: nextRecipients,
  });
  revalidatePortfolio();
  return { ok: true };
}

export async function disconnectGmailAction() {
  await requireAdmin();
  await portfolioStore.updateGmailSettings({
    gmailUser: "",
    gmailAppPasswordEnc: "",
  });
  revalidatePortfolio();
  return { ok: true };
}

export async function addNotificationEmailAction(formData: FormData) {
  await requireAdmin();
  const email = ((formData.get("email") as string) ?? "").trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid Gmail / email address." };
  }

  const current = await portfolioStore.getAll();
  const existing = Array.isArray(current.settings.notificationEmails)
    ? current.settings.notificationEmails
    : [];
  if (existing.includes(email)) {
    return { error: "This email is already in the notification list." };
  }

  await portfolioStore.updateGmailSettings({
    notificationEmails: [...existing, email],
  });
  revalidatePortfolio();
  return { ok: true };
}

export async function removeNotificationEmailAction(emailToRemove: string) {
  await requireAdmin();
  const clean = emailToRemove.trim().toLowerCase();
  const current = await portfolioStore.getAll();
  const existing = Array.isArray(current.settings.notificationEmails)
    ? current.settings.notificationEmails
    : [];
  await portfolioStore.updateGmailSettings({
    notificationEmails: existing.filter((e) => e.toLowerCase() !== clean),
  });
  revalidatePortfolio();
  return { ok: true };
}

export async function sendTestGmailAction(origin: string) {
  await requireAdmin();
  const current = await portfolioStore.getAll();
  const { sendGmailTestEmail } = await import("@/lib/mailer");
  const safeOrigin = origin && origin.startsWith("http") ? origin : "http://localhost:3000";
  return sendGmailTestEmail({
    settings: current.settings,
    adminMessagesUrl: `${safeOrigin}/admin/messages`,
  });
}
