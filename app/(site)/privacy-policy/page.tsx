import Link from "next/link";
import { createMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PrivacyContent, privacySections } from "@/components/privacy/PrivacyContent";

export const metadata = createMetadata({
  title: "Privacy & Customer Data Policy",
  description:
    "Privacy policy for Haram Travel — how we collect, use, and protect pilgrim data.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <section className="overflow-x-hidden bg-cream py-8 pb-28 sm:py-12 md:py-16 md:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
        <span className="mb-2.5 inline-block rounded-full bg-gold-soft/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-dark sm:mb-3 sm:px-3 sm:text-xs sm:tracking-[0.14em]">
          Customer Terms & Data Policy
        </span>
        <h1 className="max-w-full break-words font-display text-lg font-semibold uppercase leading-snug tracking-normal text-charcoal sm:text-3xl sm:tracking-wide md:text-4xl lg:text-5xl">
          Privacy & Customer Data Policy
        </h1>

        <div className="mt-5 grid gap-4 sm:mt-8 md:mt-10 md:gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit rounded-xl border border-border bg-white p-3 sm:p-4 md:rounded-2xl md:p-5 lg:sticky lg:top-28">
            <h2 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted sm:mb-3 sm:text-xs md:mb-4">
              Policy Navigation
            </h2>
            <nav className="flex flex-col gap-0.5 sm:gap-1">
              {privacySections.map((section, index) => (
                <Link
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-start gap-2 rounded-lg px-2 py-2 text-[12px] leading-snug text-ink transition hover:bg-cream hover:text-gold-dark sm:gap-2.5 sm:px-2.5 sm:text-xs md:text-sm lg:px-3"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-l from-gold to-gold-dark text-[10px] font-bold text-charcoal">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 break-words">{section.title}</span>
                </Link>
              ))}
            </nav>
          </aside>
          <PrivacyContent />
        </div>
      </div>
    </section>
  );
}
