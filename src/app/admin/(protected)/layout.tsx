import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminPortfolio } from "@/lib/portfolio";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  const { data, visibility } = await getAdminPortfolio();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar
        studioName={data.settings.studioName}
        visibility={visibility}
        userLabel={session.user}
      />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
