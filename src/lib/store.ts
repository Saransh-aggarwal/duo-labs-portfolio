import { normalizeThumbnail } from "./thumbnail";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/default-portfolio";
import { getDb, getSqlClient, isPostgresConfigured } from "@/db";
import * as schema from "@/db/schema";
import type {
  Collaborator,
  ContributorTag,
  Experience,
  Member,
  Message,
  PortfolioData,
  Project,
  SectionKey,
  SectionToggles,
  StorageMode,
  StudioSettings,
} from "./types";

const globalForStore = globalThis as unknown as {
  __duoPortfolioMemory?: PortfolioData;
  __duoTablesEnsured?: Promise<void> | null;
};

const DEFAULT_TOGGLES: SectionToggles = {
  party: true,
  projects: true,
  experience: true,
  collaborators: true,
  contact: true,
};

function getJsonFilePath(): string {
  if (process.env.VERCEL) {
    return "/tmp/duo-labs-portfolio.json";
  }
  return path.join(process.cwd(), ".data", "portfolio.json");
}

function cloneDefault(): PortfolioData {
  return JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO_DATA)) as PortfolioData;
}

function normalizeSettings(raw: Partial<StudioSettings> | undefined): StudioSettings {
  const d = DEFAULT_PORTFOLIO_DATA.settings;
  return {
    ...d,
    ...raw,
    contactPhone: raw?.contactPhone ?? "",
    notificationWebhookUrl: raw?.notificationWebhookUrl ?? "",
    gmailUser: raw?.gmailUser ?? "",
    gmailAppPasswordEnc: raw?.gmailAppPasswordEnc ?? "",
    notificationEmails: Array.isArray(raw?.notificationEmails)
      ? raw.notificationEmails.filter((e): e is string => typeof e === "string" && e.includes("@"))
      : [],
    sectionToggles: {
      ...DEFAULT_TOGGLES,
      ...(raw?.sectionToggles ?? {}),
    },
    socials: {
      ...d.socials,
      ...(raw?.socials ?? {}),
    },
  };
}

function normalizeProject(raw: Partial<Project>): Project {
  return {
    id: raw.id || `proj-${crypto.randomUUID().slice(0, 8)}`,
    title: raw.title || "Untitled Project",
    slug: raw.slug || "untitled-project",
    summary: raw.summary || "",
    description: raw.description || "",
    category: raw.category || "Web App",
    contributor: (raw.contributor as ContributorTag) || "CO-OP",
    techStack: Array.isArray(raw.techStack) ? raw.techStack : [],
    thumbnailUrl: normalizeThumbnail(raw.thumbnailUrl || ""),
    liveUrl: raw.liveUrl || "",
    repoUrl: raw.repoUrl || "",
    readmeUrl: raw.readmeUrl || "",
    architectureNotes: raw.architectureNotes || "",
    mermaidDiagram: raw.mermaidDiagram || "",
    featured: Boolean(raw.featured),
    published: raw.published !== false,
    sortOrder: typeof raw.sortOrder === "number" ? raw.sortOrder : 0,
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

function normalizeMember(raw: Partial<Member>): Member {
  return {
    id: raw.id || `member-${crypto.randomUUID().slice(0, 8)}`,
    slotLabel: raw.slotLabel || "P1",
    name: raw.name || "Builder",
    role: raw.role || "",
    specialty: raw.specialty || "",
    bio: raw.bio || "",
    avatarUrl: raw.avatarUrl || "",
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    email: raw.email || "",
    phone: raw.phone || "",
    githubUrl: raw.githubUrl || "",
    linkedinUrl: raw.linkedinUrl || "",
    websiteUrl: raw.websiteUrl || "",
    published: raw.published !== false,
    sortOrder: typeof raw.sortOrder === "number" ? raw.sortOrder : 0,
  };
}

function normalizeData(raw: Partial<PortfolioData>): PortfolioData {
  const d = cloneDefault();
  return {
    settings: normalizeSettings(raw.settings),
    members: Array.isArray(raw.members) ? raw.members.map(normalizeMember) : d.members,
    projects: Array.isArray(raw.projects) ? raw.projects.map(normalizeProject) : d.projects,
    experiences: Array.isArray(raw.experiences) ? raw.experiences : d.experiences,
    collaborators: Array.isArray(raw.collaborators) ? raw.collaborators : d.collaborators,
    messages: Array.isArray(raw.messages) ? raw.messages : [],
  };
}

async function readJsonStore(): Promise<{ data: PortfolioData; mode: StorageMode }> {
  const filePath = getJsonFilePath();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = normalizeData(JSON.parse(raw) as Partial<PortfolioData>);
    globalForStore.__duoPortfolioMemory = parsed;
    return { data: parsed, mode: "json-local" };
  } catch {
    if (globalForStore.__duoPortfolioMemory) {
      return { data: normalizeData(globalForStore.__duoPortfolioMemory), mode: "memory" };
    }
    const fresh = cloneDefault();
    globalForStore.__duoPortfolioMemory = fresh;
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(fresh, null, 2), "utf8");
      return { data: fresh, mode: "json-local" };
    } catch {
      return { data: fresh, mode: "memory" };
    }
  }
}

async function writeJsonStore(data: PortfolioData): Promise<void> {
  globalForStore.__duoPortfolioMemory = data;
  const filePath = getJsonFilePath();
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Read-only filesystem fallback stays in memory
  }
}

export function getStorageMode(): StorageMode {
  if (isPostgresConfigured()) return "postgres";
  return process.env.VERCEL ? "memory" : "json-local";
}

function mapSettings(row: typeof schema.studioSettings.$inferSelect): StudioSettings {
  return normalizeSettings({
    id: row.id,
    studioName: row.studioName,
    tagline: row.tagline,
    heroSubtitle: row.heroSubtitle,
    studioNote: row.studioNote,
    availabilityStatus: (row.availabilityStatus as StudioSettings["availabilityStatus"]) ?? "open",
    availabilityLabel: row.availabilityLabel,
    contactEmail: row.contactEmail,
    contactPhone: row.contactPhone,
    notificationWebhookUrl: row.notificationWebhookUrl,
    gmailUser: row.gmailUser,
    gmailAppPasswordEnc: row.gmailAppPasswordEnc,
    notificationEmails: row.notificationEmails ?? [],
    bookingUrl: row.bookingUrl,
    location: row.location,
    contactFormEnabled: row.contactFormEnabled,
    sectionToggles: row.sectionToggles ?? DEFAULT_TOGGLES,
    socials: row.socials ?? {},
    updatedAt: row.updatedAt.toISOString(),
  });
}

function mapMember(row: typeof schema.members.$inferSelect): Member {
  return normalizeMember({
    id: row.id,
    slotLabel: row.slotLabel,
    name: row.name,
    role: row.role,
    specialty: row.specialty,
    bio: row.bio,
    avatarUrl: row.avatarUrl,
    skills: row.skills ?? [],
    email: row.email,
    phone: row.phone,
    githubUrl: row.githubUrl,
    linkedinUrl: row.linkedinUrl,
    websiteUrl: row.websiteUrl,
    published: row.published,
    sortOrder: row.sortOrder,
  });
}

function mapProject(row: typeof schema.projects.$inferSelect): Project {
  return normalizeProject({
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    description: row.description,
    category: row.category,
    contributor: (row.contributor as ContributorTag) ?? "CO-OP",
    techStack: row.techStack ?? [],
    thumbnailUrl: row.thumbnailUrl,
    liveUrl: row.liveUrl,
    repoUrl: row.repoUrl,
    readmeUrl: row.readmeUrl,
    architectureNotes: row.architectureNotes,
    mermaidDiagram: row.mermaidDiagram,
    featured: row.featured,
    published: row.published,
    sortOrder: row.sortOrder,
    updatedAt: row.updatedAt.toISOString(),
  });
}

function mapExperience(row: typeof schema.experiences.$inferSelect): Experience {
  return {
    id: row.id,
    role: row.role,
    organization: row.organization,
    period: row.period,
    description: row.description,
    contributor: (row.contributor as ContributorTag) ?? "CO-OP",
    published: row.published,
    sortOrder: row.sortOrder,
  };
}

function mapCollaborator(row: typeof schema.collaborators.$inferSelect): Collaborator {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    company: row.company,
    avatarUrl: row.avatarUrl,
    quote: row.quote,
    websiteUrl: row.websiteUrl,
    published: row.published,
    sortOrder: row.sortOrder,
  };
}

function mapMessage(row: typeof schema.messages.$inferSelect): Message {
  return {
    id: row.id,
    senderName: row.senderName,
    senderEmail: row.senderEmail,
    budgetRange: row.budgetRange,
    brief: row.brief,
    isRead: row.isRead,
    createdAt: row.createdAt.toISOString(),
  };
}

async function ensurePostgresTables() {
  if (globalForStore.__duoTablesEnsured) {
    return globalForStore.__duoTablesEnsured;
  }
  const promise = (async () => {
    const sql = getSqlClient();
    await sql`
      CREATE TABLE IF NOT EXISTS studio_settings (
        id text PRIMARY KEY,
        studio_name text NOT NULL,
        tagline text NOT NULL,
        hero_subtitle text NOT NULL,
        studio_note text NOT NULL DEFAULT '',
        availability_status text NOT NULL DEFAULT 'open',
        availability_label text NOT NULL DEFAULT 'OPEN FOR PROJECTS',
        contact_email text NOT NULL DEFAULT '',
        contact_phone text NOT NULL DEFAULT '',
        notification_webhook_url text NOT NULL DEFAULT '',
        gmail_user text NOT NULL DEFAULT '',
        gmail_app_password_enc text NOT NULL DEFAULT '',
        notification_emails jsonb NOT NULL DEFAULT '[]'::jsonb,
        booking_url text NOT NULL DEFAULT '',
        location text NOT NULL DEFAULT '',
        contact_form_enabled boolean NOT NULL DEFAULT true,
        section_toggles jsonb NOT NULL DEFAULT '{"party":true,"projects":true,"experience":true,"collaborators":true,"contact":true}'::jsonb,
        socials jsonb NOT NULL DEFAULT '{}'::jsonb,
        updated_at timestamp NOT NULL DEFAULT now()
      )
    `;
    await sql`ALTER TABLE studio_settings ADD COLUMN IF NOT EXISTS contact_phone text NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE studio_settings ADD COLUMN IF NOT EXISTS notification_webhook_url text NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE studio_settings ADD COLUMN IF NOT EXISTS gmail_user text NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE studio_settings ADD COLUMN IF NOT EXISTS gmail_app_password_enc text NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE studio_settings ADD COLUMN IF NOT EXISTS notification_emails jsonb NOT NULL DEFAULT '[]'::jsonb`;
    await sql`ALTER TABLE studio_settings ADD COLUMN IF NOT EXISTS section_toggles jsonb NOT NULL DEFAULT '{"party":true,"projects":true,"experience":true,"collaborators":true,"contact":true}'::jsonb`;

    await sql`
      CREATE TABLE IF NOT EXISTS members (
        id text PRIMARY KEY,
        slot_label text NOT NULL DEFAULT 'P1',
        name text NOT NULL,
        role text NOT NULL,
        specialty text NOT NULL DEFAULT '',
        bio text NOT NULL DEFAULT '',
        avatar_url text NOT NULL DEFAULT '',
        skills jsonb NOT NULL DEFAULT '[]'::jsonb,
        email text NOT NULL DEFAULT '',
        phone text NOT NULL DEFAULT '',
        github_url text NOT NULL DEFAULT '',
        linkedin_url text NOT NULL DEFAULT '',
        website_url text NOT NULL DEFAULT '',
        published boolean NOT NULL DEFAULT true,
        sort_order integer NOT NULL DEFAULT 0
      )
    `;
    await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS email text NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT ''`;

    await sql`
      CREATE TABLE IF NOT EXISTS projects (
        id text PRIMARY KEY,
        title text NOT NULL,
        slug text NOT NULL,
        summary text NOT NULL,
        description text NOT NULL DEFAULT '',
        category text NOT NULL DEFAULT 'Web App',
        contributor text NOT NULL DEFAULT 'CO-OP',
        tech_stack text[] NOT NULL DEFAULT ARRAY[]::text[],
        thumbnail_url text NOT NULL DEFAULT '',
        live_url text NOT NULL DEFAULT '',
        repo_url text NOT NULL DEFAULT '',
        readme_url text NOT NULL DEFAULT '',
        architecture_notes text NOT NULL DEFAULT '',
        mermaid_diagram text NOT NULL DEFAULT '',
        featured boolean NOT NULL DEFAULT false,
        published boolean NOT NULL DEFAULT true,
        sort_order integer NOT NULL DEFAULT 0,
        updated_at timestamp NOT NULL DEFAULT now()
      )
    `;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS readme_url text NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS architecture_notes text NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS mermaid_diagram text NOT NULL DEFAULT ''`;

    await sql`
      CREATE TABLE IF NOT EXISTS experiences (
        id text PRIMARY KEY,
        role text NOT NULL,
        organization text NOT NULL,
        period text NOT NULL,
        description text NOT NULL DEFAULT '',
        contributor text NOT NULL DEFAULT 'CO-OP',
        published boolean NOT NULL DEFAULT true,
        sort_order integer NOT NULL DEFAULT 0
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS collaborators (
        id text PRIMARY KEY,
        name text NOT NULL,
        role text NOT NULL,
        company text NOT NULL DEFAULT '',
        avatar_url text NOT NULL DEFAULT '',
        quote text NOT NULL DEFAULT '',
        website_url text NOT NULL DEFAULT '',
        published boolean NOT NULL DEFAULT true,
        sort_order integer NOT NULL DEFAULT 0
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS messages (
        id text PRIMARY KEY,
        sender_name text NOT NULL,
        sender_email text NOT NULL,
        budget_range text NOT NULL DEFAULT '',
        brief text NOT NULL,
        is_read boolean NOT NULL DEFAULT false,
        created_at timestamp NOT NULL DEFAULT now()
      )
    `;
  })().catch((err) => {
    globalForStore.__duoTablesEnsured = null;
    throw err;
  });

  globalForStore.__duoTablesEnsured = promise;
  return promise;
}

async function seedPostgresIfEmpty() {
  await ensurePostgresTables();
  const db = getDb();
  const existing = await db.select().from(schema.studioSettings).limit(1);
  if (existing.length > 0) return;

  const d = DEFAULT_PORTFOLIO_DATA;
  await db.insert(schema.studioSettings).values({
    id: "default",
    studioName: d.settings.studioName,
    tagline: d.settings.tagline,
    heroSubtitle: d.settings.heroSubtitle,
    studioNote: d.settings.studioNote,
    availabilityStatus: d.settings.availabilityStatus,
    availabilityLabel: d.settings.availabilityLabel,
    contactEmail: d.settings.contactEmail,
    contactPhone: d.settings.contactPhone,
    notificationWebhookUrl: d.settings.notificationWebhookUrl,
    bookingUrl: d.settings.bookingUrl,
    location: d.settings.location,
    contactFormEnabled: d.settings.contactFormEnabled,
    sectionToggles: d.settings.sectionToggles,
    socials: d.settings.socials,
  });

  if (d.members.length) {
    await db.insert(schema.members).values(d.members);
  }
  if (d.projects.length) {
    await db.insert(schema.projects).values(
      d.projects.map((p) => ({
        ...p,
        updatedAt: new Date(p.updatedAt),
      }))
    );
  }
  if (d.experiences.length) {
    await db.insert(schema.experiences).values(d.experiences);
  }
  if (d.collaborators.length) {
    await db.insert(schema.collaborators).values(d.collaborators);
  }
}

export const portfolioStore = {
  async getAll(): Promise<PortfolioData> {
    if (isPostgresConfigured()) {
      const db = getDb();
      await seedPostgresIfEmpty();
      const [settingsRows, memberRows, projectRows, expRows, allyRows, msgRows] =
        await Promise.all([
          db.select().from(schema.studioSettings).limit(1),
          db.select().from(schema.members).orderBy(asc(schema.members.sortOrder)),
          db.select().from(schema.projects).orderBy(asc(schema.projects.sortOrder)),
          db.select().from(schema.experiences).orderBy(asc(schema.experiences.sortOrder)),
          db
            .select()
            .from(schema.collaborators)
            .orderBy(asc(schema.collaborators.sortOrder)),
          db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt)),
        ]);

      return {
        settings: settingsRows[0]
          ? mapSettings(settingsRows[0])
          : DEFAULT_PORTFOLIO_DATA.settings,
        members: memberRows.map(mapMember),
        projects: projectRows.map(mapProject),
        experiences: expRows.map(mapExperience),
        collaborators: allyRows.map(mapCollaborator),
        messages: msgRows.map(mapMessage),
      };
    }

    const { data } = await readJsonStore();
    return {
      ...data,
      members: [...data.members].sort((a, b) => a.sortOrder - b.sortOrder),
      projects: [...data.projects].sort((a, b) => a.sortOrder - b.sortOrder),
      experiences: [...data.experiences].sort((a, b) => a.sortOrder - b.sortOrder),
      collaborators: [...data.collaborators].sort((a, b) => a.sortOrder - b.sortOrder),
      messages: [...data.messages].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    };
  },

  async updateSettings(
    input: Partial<Omit<StudioSettings, "id" | "updatedAt">>
  ): Promise<StudioSettings> {
    const now = new Date();
    if (isPostgresConfigured()) {
      const db = getDb();
      await seedPostgresIfEmpty();
      const [row] = await db
        .update(schema.studioSettings)
        .set({ ...input, updatedAt: now })
        .where(eq(schema.studioSettings.id, "default"))
        .returning();
      return mapSettings(row);
    }

    const { data } = await readJsonStore();
    const updated: StudioSettings = normalizeSettings({
      ...data.settings,
      ...input,
      id: "default",
      updatedAt: now.toISOString(),
    });
    data.settings = updated;
    await writeJsonStore(data);
    return updated;
  },

  async updateGmailSettings(input: {
    gmailUser?: string;
    gmailAppPasswordEnc?: string;
    notificationEmails?: string[];
  }): Promise<StudioSettings> {
    return this.updateSettings(input);
  },

  async toggleSectionVisibility(section: SectionKey, enabled: boolean): Promise<void> {
    const current = await this.getAll();
    const nextToggles: SectionToggles = {
      ...DEFAULT_TOGGLES,
      ...current.settings.sectionToggles,
      [section]: enabled,
    };
    if (isPostgresConfigured()) {
      await getDb()
        .update(schema.studioSettings)
        .set({ sectionToggles: nextToggles, updatedAt: new Date() })
        .where(eq(schema.studioSettings.id, "default"));
      return;
    }
    const { data } = await readJsonStore();
    data.settings = {
      ...data.settings,
      sectionToggles: nextToggles,
      updatedAt: new Date().toISOString(),
    };
    await writeJsonStore(data);
  },

  async upsertMember(input: Omit<Member, "id"> & { id?: string }): Promise<Member> {
    const id = input.id || `member-${crypto.randomUUID().slice(0, 8)}`;
    const record: Member = { ...input, id };
    if (isPostgresConfigured()) {
      const db = getDb();
      const [existing] = await db
        .select()
        .from(schema.members)
        .where(eq(schema.members.id, id));
      if (existing) {
        const [row] = await db
          .update(schema.members)
          .set(record)
          .where(eq(schema.members.id, id))
          .returning();
        return mapMember(row);
      }
      const [row] = await db.insert(schema.members).values(record).returning();
      return mapMember(row);
    }

    const { data } = await readJsonStore();
    const idx = data.members.findIndex((m) => m.id === id);
    if (idx >= 0) data.members[idx] = record;
    else data.members.push(record);
    await writeJsonStore(data);
    return record;
  },

  async toggleMemberPublished(id: string, published: boolean): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb()
        .update(schema.members)
        .set({ published })
        .where(eq(schema.members.id, id));
      return;
    }
    const { data } = await readJsonStore();
    const item = data.members.find((m) => m.id === id);
    if (item) {
      item.published = published;
      await writeJsonStore(data);
    }
  },

  async deleteMember(id: string): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb().delete(schema.members).where(eq(schema.members.id, id));
      return;
    }
    const { data } = await readJsonStore();
    data.members = data.members.filter((m) => m.id !== id);
    await writeJsonStore(data);
  },

  async upsertProject(
    input: Omit<Project, "id" | "updatedAt"> & { id?: string }
  ): Promise<Project> {
    const id = input.id || `proj-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date();
    const record: Project = { ...input, id, updatedAt: now.toISOString() };
    if (isPostgresConfigured()) {
      const db = getDb();
      const [existing] = await db
        .select()
        .from(schema.projects)
        .where(eq(schema.projects.id, id));
      if (existing) {
        const [row] = await db
          .update(schema.projects)
          .set({ ...input, id, updatedAt: now })
          .where(eq(schema.projects.id, id))
          .returning();
        return mapProject(row);
      }
      const [row] = await db
        .insert(schema.projects)
        .values({ ...input, id, updatedAt: now })
        .returning();
      return mapProject(row);
    }

    const { data } = await readJsonStore();
    const idx = data.projects.findIndex((p) => p.id === id);
    if (idx >= 0) data.projects[idx] = record;
    else data.projects.push(record);
    await writeJsonStore(data);
    return record;
  },

  async toggleProjectPublished(id: string, published: boolean): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb()
        .update(schema.projects)
        .set({ published, updatedAt: new Date() })
        .where(eq(schema.projects.id, id));
      return;
    }
    const { data } = await readJsonStore();
    const item = data.projects.find((p) => p.id === id);
    if (item) {
      item.published = published;
      item.updatedAt = new Date().toISOString();
      await writeJsonStore(data);
    }
  },

  async deleteProject(id: string): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb().delete(schema.projects).where(eq(schema.projects.id, id));
      return;
    }
    const { data } = await readJsonStore();
    data.projects = data.projects.filter((p) => p.id !== id);
    await writeJsonStore(data);
  },

  async upsertExperience(
    input: Omit<Experience, "id"> & { id?: string }
  ): Promise<Experience> {
    const id = input.id || `exp-${crypto.randomUUID().slice(0, 8)}`;
    const record: Experience = { ...input, id };
    if (isPostgresConfigured()) {
      const db = getDb();
      const [existing] = await db
        .select()
        .from(schema.experiences)
        .where(eq(schema.experiences.id, id));
      if (existing) {
        const [row] = await db
          .update(schema.experiences)
          .set(record)
          .where(eq(schema.experiences.id, id))
          .returning();
        return mapExperience(row);
      }
      const [row] = await db.insert(schema.experiences).values(record).returning();
      return mapExperience(row);
    }

    const { data } = await readJsonStore();
    const idx = data.experiences.findIndex((e) => e.id === id);
    if (idx >= 0) data.experiences[idx] = record;
    else data.experiences.push(record);
    await writeJsonStore(data);
    return record;
  },

  async toggleExperiencePublished(id: string, published: boolean): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb()
        .update(schema.experiences)
        .set({ published })
        .where(eq(schema.experiences.id, id));
      return;
    }
    const { data } = await readJsonStore();
    const item = data.experiences.find((e) => e.id === id);
    if (item) {
      item.published = published;
      await writeJsonStore(data);
    }
  },

  async deleteExperience(id: string): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb().delete(schema.experiences).where(eq(schema.experiences.id, id));
      return;
    }
    const { data } = await readJsonStore();
    data.experiences = data.experiences.filter((e) => e.id !== id);
    await writeJsonStore(data);
  },

  async upsertCollaborator(
    input: Omit<Collaborator, "id"> & { id?: string }
  ): Promise<Collaborator> {
    const id = input.id || `ally-${crypto.randomUUID().slice(0, 8)}`;
    const record: Collaborator = { ...input, id };
    if (isPostgresConfigured()) {
      const db = getDb();
      const [existing] = await db
        .select()
        .from(schema.collaborators)
        .where(eq(schema.collaborators.id, id));
      if (existing) {
        const [row] = await db
          .update(schema.collaborators)
          .set(record)
          .where(eq(schema.collaborators.id, id))
          .returning();
        return mapCollaborator(row);
      }
      const [row] = await db.insert(schema.collaborators).values(record).returning();
      return mapCollaborator(row);
    }

    const { data } = await readJsonStore();
    const idx = data.collaborators.findIndex((c) => c.id === id);
    if (idx >= 0) data.collaborators[idx] = record;
    else data.collaborators.push(record);
    await writeJsonStore(data);
    return record;
  },

  async toggleCollaboratorPublished(id: string, published: boolean): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb()
        .update(schema.collaborators)
        .set({ published })
        .where(eq(schema.collaborators.id, id));
      return;
    }
    const { data } = await readJsonStore();
    const item = data.collaborators.find((c) => c.id === id);
    if (item) {
      item.published = published;
      await writeJsonStore(data);
    }
  },

  async deleteCollaborator(id: string): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb()
        .delete(schema.collaborators)
        .where(eq(schema.collaborators.id, id));
      return;
    }
    const { data } = await readJsonStore();
    data.collaborators = data.collaborators.filter((c) => c.id !== id);
    await writeJsonStore(data);
  },

  async addMessage(
    input: Omit<Message, "id" | "isRead" | "createdAt">
  ): Promise<Message> {
    const id = `msg-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date();
    const record: Message = {
      ...input,
      id,
      isRead: false,
      createdAt: now.toISOString(),
    };
    if (isPostgresConfigured()) {
      const [row] = await getDb()
        .insert(schema.messages)
        .values({ ...input, id, isRead: false, createdAt: now })
        .returning();
      return mapMessage(row);
    }

    const { data } = await readJsonStore();
    data.messages.unshift(record);
    await writeJsonStore(data);
    return record;
  },

  async markMessageRead(id: string, isRead: boolean): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb()
        .update(schema.messages)
        .set({ isRead })
        .where(eq(schema.messages.id, id));
      return;
    }
    const { data } = await readJsonStore();
    const item = data.messages.find((m) => m.id === id);
    if (item) {
      item.isRead = isRead;
      await writeJsonStore(data);
    }
  },

  async deleteMessage(id: string): Promise<void> {
    if (isPostgresConfigured()) {
      await getDb().delete(schema.messages).where(eq(schema.messages.id, id));
      return;
    }
    const { data } = await readJsonStore();
    data.messages = data.messages.filter((m) => m.id !== id);
    await writeJsonStore(data);
  },
};
