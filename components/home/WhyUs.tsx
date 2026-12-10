import { Building2, Shield, CreditCard, Headset } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CardRail } from "@/components/ui/CardRail";
import type { HomeContent, HomeWhyItem } from "@/lib/home-content-shared";
import { DEFAULT_HOME_CONTENT } from "@/lib/home-content-shared";

const iconMap = {
  building: Building2,
  shield: Shield,
  credit: CreditCard,
  headset: Headset,
} as const;

const iconTone: Record<HomeWhyItem["icon"], string> = {
  building: "bg-[#f3ebdc] text-charcoal",
  shield: "bg-[#e8f1fb] text-[#2f6fed]",
  credit: "bg-[#e8f1fb] text-[#2f6fed]",
  headset: "bg-[#f7efd8] text-[#d4af37]",
};

export function WhyUs({
  content = DEFAULT_HOME_CONTENT.whyUs,
}: {
  content?: HomeContent["whyUs"];
}) {
  return (
    <section id="why-us" className="bg-ivory py-12 md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          description={content.description}
        />
        <CardRail cols="md:grid-cols-2 xl:grid-cols-4">
          {content.items.map(({ icon, title, text }) => {
            const Icon = iconMap[icon] ?? Building2;
            return (
              <article
                key={title}
                className="card-lift rounded-xl border border-border bg-white p-4 hover:border-gold/50 md:rounded-2xl md:p-6"
              >
                <div
                  className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl md:mb-4 md:h-12 md:w-12 ${iconTone[icon] ?? iconTone.building}`}
                >
                  <Icon className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <h3 className="font-display text-base font-semibold uppercase tracking-wide text-charcoal md:text-lg">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted md:mt-3 md:text-sm">
                  {text}
                </p>
              </article>
            );
          })}
        </CardRail>
      </div>
    </section>
  );
}
