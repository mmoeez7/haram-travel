import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { HeroInquiryForm } from "@/components/home/HeroInquiryForm";

type Crumb = { label: string; href?: string };

type CategoryListingHeroProps = {
  title: string;
  description: string;
  eyebrow?: string;
  breadcrumbs: Crumb[];
  imageSrc: string;
  imageAlt: string;
  pageUrl: string;
};

/** Keep full source resolution — no Next/Image resize pass. */
function heroImageSrc(src: string) {
  if (!src.includes("images.unsplash.com")) return src;
  try {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    url.searchParams.set("w", "3200");
    url.searchParams.set("q", "90");
    url.searchParams.set("dpr", "2");
    return url.toString();
  } catch {
    return src;
  }
}

export function CategoryListingHero({
  title,
  description,
  eyebrow,
  breadcrumbs,
  imageSrc,
  imageAlt,
  pageUrl,
}: CategoryListingHeroProps) {
  const src = heroImageSrc(imageSrc.trim());
  const hasImage = Boolean(src);

  return (
    <section className="relative w-full bg-cream pt-4 pb-6 sm:pt-6 sm:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`relative flex min-h-[320px] items-end overflow-hidden rounded-2xl border border-[#EAE3D6] px-5 pb-24 pt-10 shadow-xl sm:min-h-[420px] sm:rounded-3xl sm:px-12 sm:pb-28 sm:pt-12 lg:min-h-[460px] lg:px-14 ${
            hasImage ? "text-white" : "bg-[#1a1a1a] text-white"
          }`}
        >
          {hasImage ? (
            <div className="absolute inset-0">
              {/* Native img: avoids next/image downscaling inside the hero box */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={imageAlt}
                decoding="async"
                fetchPriority="high"
                className="h-full w-full object-cover object-center"
              />
            </div>
          ) : null}

          <div
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/10"
            aria-hidden
          />

          <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
            <div className="[&_ol]:justify-center">
              <Breadcrumbs tone="onDark" items={breadcrumbs} />
            </div>
            {eyebrow ? (
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-gold-soft sm:text-sm">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="mt-2 max-w-3xl break-words font-display text-2xl font-semibold uppercase leading-snug tracking-wide sm:text-4xl md:text-5xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:mt-4 sm:text-base">
              {description}
            </p>
          </div>
        </div>

        <div className="relative z-20 mx-auto -mt-14 max-w-6xl px-0 sm:-mt-16 sm:px-2 lg:-mt-14">
          <HeroInquiryForm pageUrl={pageUrl} />
        </div>
      </div>
    </section>
  );
}
