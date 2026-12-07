import { ADMIN_INQUIRY_ROLES } from "@/lib/admin-api-auth";
import { requireAdmin } from "@/lib/admin";
import { AdminInquiriesClient } from "@/components/admin/AdminInquiriesClient";

export default async function AdminInquiriesPage() {
  await requireAdmin({ roles: ADMIN_INQUIRY_ROLES });
  return <AdminInquiriesClient />;
}
