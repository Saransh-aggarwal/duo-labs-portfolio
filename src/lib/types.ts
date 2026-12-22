export type AvailabilityStatus = "open" | "limited" | "booked";
export type ContributorTag = "CO-OP" | "P1" | "P2" | "SOLO";
export type SectionKey = "party" | "projects" | "experience" | "collaborators" | "contact";

export interface SocialLinks {
  github?: string;
  x?: string;
  linkedin?: string;
  website?: string;
}

export interface SectionToggles {
  party: boolean;
  projects: boolean;
  experience: boolean;
  collaborators: boolean;
  contact: boolean;
}

export interface SkillItem {
  name: string;
  level: number; // 1-100
}

export interface StudioSettings {
  id: string;
  studioName: string;
  tagline: string;
  heroSubtitle: string;
  studioNote: string;
  availabilityStatus: AvailabilityStatus;
  availabilityLabel: string;
  contactEmail: string;
  contactPhone: string;
  notificationWebhookUrl: string;
  gmailUser: string;
  gmailAppPasswordEnc: string;
  notificationEmails: string[];
  bookingUrl: string;
  location: string;
  contactFormEnabled: boolean;
  sectionToggles: SectionToggles;
  socials: SocialLinks;
  updatedAt: string;
}

export interface GmailConfigSummary {
  gmailUser: string;
  connected: boolean;
  source: "admin" | "env" | "none";
  notificationEmails: string[];
  hasCustomKey: boolean;
}

export interface Member {
  id: string;
  slotLabel: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  avatarUrl: string;
  skills: SkillItem[];
  email: string;
  phone: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  published: boolean;
  sortOrder: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string;
  contributor: ContributorTag;
  techStack: string[];
  thumbnailUrl: string;
  liveUrl: string;
  repoUrl: string;
  readmeUrl: string;
  architectureNotes: string;
  mermaidDiagram: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
  contributor: ContributorTag;
  published: boolean;
  sortOrder: number;
}

export interface Collaborator {
  id: string;
  name: string;
  role: string;
  company: string;
  avatarUrl: string;
  quote: string;
  websiteUrl: string;
  published: boolean;
  sortOrder: number;
}

export interface Message {
  id: string;
  senderName: string;
  senderEmail: string;
  budgetRange: string;
  brief: string;
  isRead: boolean;
  createdAt: string;
}

export interface PortfolioData {
  settings: StudioSettings;
  members: Member[];
  projects: Project[];
  experiences: Experience[];
  collaborators: Collaborator[];
  messages: Message[];
}

export type StorageMode = "postgres" | "json-local" | "memory";

export interface VisibilityManifest {
  sections: SectionToggles;
  toggles: SectionToggles;
  navItems: Array<{
    key: SectionKey;
    label: string;
    href: string;
  }>;
  counts: {
    party: { published: number; total: number };
    projects: { published: number; total: number };
    experience: { published: number; total: number };
    collaborators: { published: number; total: number };
    contact: { configured: boolean; unreadMessages: number };
  };
}
