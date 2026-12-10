import { requireAdmin } from "@/lib/admin";
import { ADMIN_WRITE_ROLES } from "@/lib/admin-roles";
import { getHomeContent } from "@/lib/home-content";
import { AdminHomeClient } from "@/components/admin/AdminHomeClient";

export default async function AdminHomePage() {
  await requireAdmin({ roles: ADMIN_WRITE_ROLES });
  const content = await getHomeContent();
  return <AdminHomeClient initial={content} />;
}
