import { connection } from "next/server";
import Script from "next/script";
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
      <Script
        id="microsoft-clarity"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "tmhdk4e1iq");`,
        }}
      />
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
