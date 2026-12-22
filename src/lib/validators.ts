import { isInlineThumbnail, normalizeThumbnail } from "./thumbnail";
import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or relative path" }
  )
  .default("");

export const skillItemSchema = z.object({
  name: z.string().trim().min(1).max(32),
  level: z.coerce.number().int().min(1).max(100),
});

export const sectionTogglesSchema = z.object({
  party: z.boolean().default(true),
  projects: z.boolean().default(true),
  experience: z.boolean().default(true),
  collaborators: z.boolean().default(true),
  contact: z.boolean().default(true),
});

export const studioSettingsSchema = z.object({
  studioName: z.string().trim().min(1, "Studio name is required").max(40),
  tagline: z.string().trim().min(1, "Tagline is required").max(120),
  heroSubtitle: z.string().trim().min(1, "Subtitle is required").max(1000),
  studioNote: z.string().trim().max(400).default(""),
  availabilityStatus: z.enum(["open", "limited", "booked"]).default("open"),
  availabilityLabel: z.string().trim().min(1).max(40).default("OPEN FOR PROJECTS"),
  contactEmail: z
    .string()
    .trim()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Enter a valid email or leave empty",
    })
    .default(""),
  contactPhone: z.string().trim().max(32).default(""),
  notificationWebhookUrl: optionalUrl,
  bookingUrl: optionalUrl,
  location: z.string().trim().max(60).default(""),
  contactFormEnabled: z.boolean().default(true),
  sectionToggles: sectionTogglesSchema.default({
    party: true,
    projects: true,
    experience: true,
    collaborators: true,
    contact: true,
  }),
  socials: z
    .object({
      github: optionalUrl.optional(),
      x: optionalUrl.optional(),
      linkedin: optionalUrl.optional(),
      website: optionalUrl.optional(),
    })
    .default({}),
});

export const memberSchema = z.object({
  slotLabel: z.string().trim().min(1).max(12).default("P1"),
  name: z.string().trim().min(1, "Name is required").max(60),
  role: z.string().trim().min(1, "Role is required").max(80),
  specialty: z.string().trim().max(80).default(""),
  bio: z.string().trim().max(400).default(""),
  avatarUrl: optionalUrl,
  skills: z.array(skillItemSchema).max(10).default([]),
  email: z
    .string()
    .trim()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Enter a valid email or leave empty",
    })
    .default(""),
  phone: z.string().trim().max(32).default(""),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  websiteUrl: optionalUrl,
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(80),
  slug: z.string().trim().max(90).default(""),
  summary: z.string().trim().min(1, "Summary is required").max(1000),
  description: z.string().trim().max(12000).default(""),
  category: z.string().trim().min(1).max(40).default("Web App"),
  contributor: z.enum(["CO-OP", "P1", "P2", "SOLO"]).default("CO-OP"),
  techStack: z.array(z.string().trim().min(1).max(32)).max(16).default([]),
  thumbnailUrl: z.union([optionalUrl, z.string().refine(isInlineThumbnail)]).transform(normalizeThumbnail),
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
  readmeUrl: optionalUrl,
  architectureNotes: z.string().trim().max(6000).default(""),
  mermaidDiagram: z.string().trim().max(8000).default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(1, "Role is required").max(80),
  organization: z.string().trim().min(1, "Organization is required").max(80),
  period: z.string().trim().min(1, "Period is required").max(40),
  description: z.string().trim().max(600).default(""),
  contributor: z.enum(["CO-OP", "P1", "P2", "SOLO"]).default("CO-OP"),
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const collaboratorSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  role: z.string().trim().min(1, "Role is required").max(80),
  company: z.string().trim().max(80).default(""),
  avatarUrl: optionalUrl,
  quote: z.string().trim().max(400).default(""),
  websiteUrl: optionalUrl,
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const contactMessageSchema = z.object({
  senderName: z.string().trim().min(2, "Please enter your name").max(80),
  senderEmail: z.string().trim().email("Please enter a valid email").max(120),
  budgetRange: z.string().trim().max(60).default(""),
  brief: z.string().trim().min(10, "Please share at least a short project brief (10+ chars)").max(2000),
  website: z.string().max(200).optional(),
});

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || `project-${Date.now()}`
  );
}
