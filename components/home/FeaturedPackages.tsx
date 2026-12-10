"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PackageItem } from "@/lib/packages";
import { starListingCardTitle } from "@/lib/package-card-title";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { CategoryFilters } from "@/components/packages/CategoryFilters";
import { PackageCarousel } from "@/components/packages/PackageCarousel";
import type { HomeContent } from "@/lib/home-content-shared";
import { DEFAULT_HOME_CONTENT } from "@/lib/home-content-shared";

type FeaturedPackagesProps = {
  threeStar: PackageItem[];
  fourStar: PackageItem[];
  fiveStar: PackageItem[];
  heading?: HomeContent["featured"];
};

export function FeaturedPackages({
  threeStar,
  fourStar,
  fiveStar,
  heading = DEFAULT_HOME_CONTENT.featured,
}: FeaturedPackagesProps) {
  const groups = [
    {
      id: undefined as string | undefined,
      title: "3 Star Umrah Packages",
      description:
        "Reliable economy comfort with flights included, courtyard-friendly hotels, and full visa support for first-time and returning pilgrims.",
      packages: threeStar,
      seeMoreHref: "/3-star-umrah-packages",
      titleOverride: starListingCardTitle(3),
    },
    {
      id: undefined as string | undefined,
      title: "4 Star Umrah Packages",
      description:
        "Executive hotels closer to the Haram with elevated dining, quieter rooms, and family configurations for 7, 10 or 12 nights.",
      packages: fourStar,
      seeMoreHref: "/4-star-umrah-packages",
      titleOverride: starListingCardTitle(4),
    },
    {
      id: "5-star" as string | undefined,
      title: "5 Star Umrah Packages",
      description:
        "Clock Tower and courtyard VIP stays for pilgrims who want footsteps-from-Haram luxury with white-glove UK & Saudi support.",
      packages: fiveStar,
      seeMoreHref: "/5-star-umrah-packages",
      titleOverride: starListingCardTitle(5),
    },
  ];

  return (
    <section id="packages" className="bg-cream pt-6 pb-12 md:pt-12 md:pb-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={heading.eyebrow}
          title={heading.title}
          description={heading.description}
        />
        <Reveal delay={100}>
          <CategoryFilters active="all" />
        </Reveal>

        <div className="mt-8 space-y-10 md:mt-14 md:space-y-16">
          {groups.map((group) =>
            group.packages.length ? (
              <div key={group.title} id={group.id}>
                <Reveal>
                  <div className="mb-6 max-w-2xl">
                    <h3 className="mb-2 font-display text-xl font-semibold uppercase tracking-wide text-charcoal md:text-2xl">
                      {group.title}
                    </h3>
                    <p className="text-sm text-muted">{group.description}</p>
                  </div>
                </Reveal>
                <PackageCarousel
                  packages={group.packages}
                  limit={3}
                  titleOverride={group.titleOverride}
                />
                <div className="mt-6 flex justify-center sm:justify-start">
                  <Link
                    href={group.seeMoreHref}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark"
                  >
                    See more
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </div>
            ) : null
          )}
        </div>
      </div>
    </section>
  );
}
