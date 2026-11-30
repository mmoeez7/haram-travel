import { connection } from "next/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingWidgets } from "@/components/layout/FloatingWidgets";
import { SiteLoader } from "@/components/layout/SiteLoader";
import { AdminToaster } from "@/components/admin/AdminToaster";
import { GetQuoteModalLazy } from "@/components/home/GetQuoteModalLazy";
import { getSiteNavItems } from "@/lib/nav";

/**
 * Request-time render via `connection()` so `next build` does not prerender
 * against Neon. Public list helpers use `unstable_cache` + tags for warm TTFB.
 */
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const navItems = await getSiteNavItems();

  return (
    <>
      <SiteLoader />
      <Header navItems={navItems} />
      <main>{children}</main>
      <Footer />
      <FloatingWidgets />
      <GetQuoteModalLazy />
      <AdminToaster />
    </>
  );
}
