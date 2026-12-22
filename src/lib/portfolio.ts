import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { requireAdmin } from "./auth";
import { portfolioStore, getStorageMode } from "./store";
import { computeVisibility } from "./visibility";

export const PORTFOLIO_CACHE_TAG = "portfolio";

export const getAdminPortfolio = async () => {
  await requireAdmin();
  const data = await portfolioStore.getAll();
  const visibility = computeVisibility(data);
  return { data, visibility, storageMode: getStorageMode() };
};

export const getPublishedPortfolio = unstable_cache(
  async () => {
    const data = await portfolioStore.getAll();
    const visibility = computeVisibility(data);
    // Strip private notification secrets before exposing settings to public pages
    const publicSettings = {
      ...data.settings,
      notificationWebhookUrl: "",
      gmailUser: "",
      gmailAppPasswordEnc: "",
      notificationEmails: [],
    };
    return {
      settings: publicSettings,
      members: data.members.filter((m) => m.published),
      projects: data.projects.filter((p) => p.published),
      experiences: data.experiences.filter((e) => e.published),
      collaborators: data.collaborators.filter((c) => c.published),
      visibility,
    };
  },
  ["published-portfolio-v1"],
  { tags: [PORTFOLIO_CACHE_TAG], revalidate: 3600 }
);

export function revalidatePortfolio() {
  revalidateTag(PORTFOLIO_CACHE_TAG, "max");
  revalidatePath("/");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/studio");
  revalidatePath("/admin/team");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/experience");
  revalidatePath("/admin/collaborators");
  revalidatePath("/admin/notifications");
  revalidatePath("/admin/messages");
}
