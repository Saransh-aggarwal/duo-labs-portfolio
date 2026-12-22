import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export type SocialLinks = {
  github?: string;
  x?: string;
  linkedin?: string;
  website?: string;
};

export type SectionToggles = {
  party: boolean;
  projects: boolean;
  experience: boolean;
  collaborators: boolean;
  contact: boolean;
};

export type SkillItem = {
  name: string;
  level: number; // 1 to 100
};

export const DEFAULT_SECTION_TOGGLES: SectionToggles = {
  party: true,
  projects: true,
  experience: true,
  collaborators: true,
  contact: true,
};

export const studioSettings = pgTable("studio_settings", {
  id: text("id").primaryKey(),
  studioName: text("studio_name").notNull(),
  tagline: text("tagline").notNull(),
  heroSubtitle: text("hero_subtitle").notNull(),
  studioNote: text("studio_note").notNull().default(""),
  availabilityStatus: text("availability_status").notNull().default("open"),
  availabilityLabel: text("availability_label").notNull().default("OPEN FOR PROJECTS"),
  contactEmail: text("contact_email").notNull().default(""),
  contactPhone: text("contact_phone").notNull().default(""),
  notificationWebhookUrl: text("notification_webhook_url").notNull().default(""),
  gmailUser: text("gmail_user").notNull().default(""),
  gmailAppPasswordEnc: text("gmail_app_password_enc").notNull().default(""),
  notificationEmails: jsonb("notification_emails")
    .$type<string[]>()
    .notNull()
    .default([]),
  bookingUrl: text("booking_url").notNull().default(""),
  location: text("location").notNull().default(""),
  contactFormEnabled: boolean("contact_form_enabled").notNull().default(true),
  sectionToggles: jsonb("section_toggles")
    .$type<SectionToggles>()
    .notNull()
    .default(DEFAULT_SECTION_TOGGLES),
  socials: jsonb("socials").$type<SocialLinks>().notNull().default({}),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const members = pgTable("members", {
  id: text("id").primaryKey(),
  slotLabel: text("slot_label").notNull().default("P1"),
  name: text("name").notNull(),
  role: text("role").notNull(),
  specialty: text("specialty").notNull().default(""),
  bio: text("bio").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  skills: jsonb("skills").$type<SkillItem[]>().notNull().default([]),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  githubUrl: text("github_url").notNull().default(""),
  linkedinUrl: text("linkedin_url").notNull().default(""),
  websiteUrl: text("website_url").notNull().default(""),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  summary: text("summary").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("Web App"),
  contributor: text("contributor").notNull().default("CO-OP"),
  techStack: text("tech_stack").array().notNull().default([]),
  thumbnailUrl: text("thumbnail_url").notNull().default(""),
  liveUrl: text("live_url").notNull().default(""),
  repoUrl: text("repo_url").notNull().default(""),
  readmeUrl: text("readme_url").notNull().default(""),
  architectureNotes: text("architecture_notes").notNull().default(""),
  mermaidDiagram: text("mermaid_diagram").notNull().default(""),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const experiences = pgTable("experiences", {
  id: text("id").primaryKey(),
  role: text("role").notNull(),
  organization: text("organization").notNull(),
  period: text("period").notNull(),
  description: text("description").notNull().default(""),
  contributor: text("contributor").notNull().default("CO-OP"),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const collaborators = pgTable("collaborators", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  company: text("company").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  quote: text("quote").notNull().default(""),
  websiteUrl: text("website_url").notNull().default(""),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  senderName: text("sender_name").notNull(),
  senderEmail: text("sender_email").notNull(),
  budgetRange: text("budget_range").notNull().default(""),
  brief: text("brief").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
