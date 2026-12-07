import { requireAdmin } from "@/lib/admin";
import { canViewInquiries } from "@/lib/admin-roles";
import { prisma } from "@/lib/db";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const admin = await prisma.adminUser.findFirst({
    where: {
      id: session.user.id,
      deletedAt: null,
      isActive: true,
    },
    select: { role: true },
  });
  const role = admin?.role ?? session.user.role;

  return (
    <AdminDashboardClient canViewInquiries={canViewInquiries(role)} />
  );
}
