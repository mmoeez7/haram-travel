import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth } from "@/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminToaster } from "@/components/admin/AdminToaster";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const isLoginRoute = pathname.startsWith("/admin/login");

  // Never wrap the login screen in AdminShell — even if a session exists —
  // so a middleware/session mismatch cannot render shell+login and loop.
  if (isLoginRoute) {
    return (
      <div className="min-h-screen bg-cream text-ink">
        <AdminToaster />
        {children}
      </div>
    );
  }

  const session = await auth();

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-cream text-ink">
        <AdminToaster />
        {children}
      </div>
    );
  }

  const admin = session.user.id
    ? await prisma.adminUser.findFirst({
        where: {
          id: session.user.id,
          deletedAt: null,
          isActive: true,
        },
        select: { role: true, name: true, email: true },
      })
    : null;

  return (
    <AdminShell
      user={{
        name: admin?.name ?? session.user.name,
        email: admin?.email ?? session.user.email,
        role: admin?.role ?? session.user.role,
      }}
    >
      <AdminToaster />
      {children}
    </AdminShell>
  );
}
