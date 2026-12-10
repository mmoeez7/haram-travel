import {
  ClipboardList,
  FileCheck2,
  Car,
  Landmark,
  Clock3,
  BadgeCheck,
  Sparkles,
  Headset,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CardRail } from "@/components/ui/CardRail";
import type { HomeContent, HomeStepItem } from "@/lib/home-content-shared";
import { DEFAULT_HOME_CONTENT } from "@/lib/home-content-shared";

const iconMap = {
  clipboard: ClipboardList,
  file: FileCheck2,
  car: Car,
  landmark: Landmark,
} as const;

const badgeMeta: Record<
  HomeStepItem["icon"],
  { badgeTone: string; BadgeIcon: typeof Clock3; iconTone: string }
> = {
  clipboard: {
    badgeTone: "bg-red-50 text-call-border",
    BadgeIcon: Clock3,
    iconTone: "text-[#c47a3a]",
  },
  file: {
    badgeTone: "bg-[#e8f1fb] text-[#2f6fed]",
    BadgeIcon: BadgeCheck,
    iconTone: "text-[#2f6fed]",
  },
  car: {
    badgeTone: "bg-teal-50 text-teal-700",
    BadgeIcon: Sparkles,
    iconTone: "text-teal-600",
  },
  landmark: {
    badgeTone: "bg-emerald-50 text-emerald-700",
    BadgeIcon: Headset,
    iconTone: "text-gold-dark",
  },
};

export function Steps({
  content = DEFAULT_HOME_CONTENT.steps,
}: {
  content?: HomeContent["steps"];
}) {
  return (
    <section id="hotel-guide" className="hidden bg-cream py-12 md:block md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          description={content.description}
        />

        <div className="relative">
          <div
            className="pointer-events-none absolute top-[4.5rem] right-[8%] left-[8%] hidden h-[3px] rounded-full bg-[#7cb89a] xl:block"
            aria-hidden
          />

          <CardRail cols="md:grid-cols-2 xl:grid-cols-4">
            {content.items.map((item) => {
              const meta = badgeMeta[item.icon] ?? badgeMeta.clipboard;
              const Icon = iconMap[item.icon] ?? ClipboardList;
              const BadgeIcon = meta.BadgeIcon;
              return (
                <article
                  key={`${item.num}-${item.title}`}
                  className={`card-lift relative flex h-full flex-col rounded-xl bg-white p-4 shadow-sm md:rounded-2xl md:p-6 ${
                    item.highlighted
                      ? "border-2 border-gold"
                      : "border border-border"
                  }`}
                >
                  <div className="mb-4 flex items-start justify-between gap-3 md:mb-5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-l from-gold to-gold-dark text-xs font-bold text-charcoal shadow-sm md:h-9 md:w-9 md:text-sm">
                      {item.num}
                    </span>
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-cream md:h-10 md:w-10 ${meta.iconTone}`}
                    >
                      <Icon className="h-4 w-4 md:h-5 md:w-5" />
                    </span>
                  </div>

                  <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-charcoal md:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-xs leading-relaxed text-muted md:mt-3 md:text-sm">
                    {item.text}
                  </p>

                  <span
                    className={`mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold md:mt-5 md:px-3 md:py-1.5 md:text-xs ${meta.badgeTone}`}
                  >
                    <BadgeIcon className="h-3 w-3 md:h-3.5 md:w-3.5" />
                    {item.badge}
                  </span>
                </article>
              );
            })}
          </CardRail>
        </div>
      </div>
    </section>
  );
}
