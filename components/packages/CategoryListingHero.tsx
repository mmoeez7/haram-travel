import Link from "next/link";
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

/** Full-frame Unsplash URL — no CDN crop that zooms/softens the hero. */
function heroImageSrc(src: string) {
  if (!src.includes("images.unsplash.com")) return src;
  try {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    url.searchParams.set("w", "2400");
    url.searchParams.set("q", "90");
    url.searchParams.delete("crop");
    url.searchParams.delete("dpr");
    return url.toString();
  } catch {
    return src;
  }
}

function HeroBreadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[11px] sm:text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li
              key={`${i}-${item.href ?? item.label}`}
              className="flex items-center gap-1.5 sm:gap-2"
            >
              {i > 0 ? <span className="text-white/40">/</span> : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-white/80 transition hover:text-gold-soft"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={
                    isLast
                      ? "font-semibold text-gold-soft"
                      : "text-white/90"
                  }
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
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
    <section className="relative w-full bg-cream pt-4 pb-5 sm:pt-6 sm:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`relative flex min-h-[200px] flex-col overflow-hidden rounded-2xl border border-[#EAE3D6] shadow-xl sm:min-h-[420px] sm:rounded-3xl lg:min-h-[480px] ${
            hasImage ? "text-white" : "bg-[#1a1a1a] text-white"
          }`}
        >
          {hasImage ? (
            <div className="absolute inset-0">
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

          {/* Mobile: bottom wash. Desktop: left + bottom for left-aligned copy */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/45 sm:to-black/15"
            aria-hidden
          />
          <div
            className="absolute inset-0 hidden bg-gradient-to-t from-black/55 via-transparent to-transparent sm:block"
            aria-hidden
          />

          <div className="relative z-10 flex min-h-[200px] flex-1 flex-col justify-between px-4 py-3.5 sm:min-h-[420px] sm:px-10 sm:py-8 lg:min-h-[480px] lg:px-12 lg:py-10">
            <div className="self-start rounded-full bg-black/45 px-3 py-1.5 backdrop-blur-sm sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
              <HeroBreadcrumbs items={breadcrumbs} />
            </div>

            <div className="mt-6 max-w-xl text-left sm:mt-auto sm:pb-16 lg:pb-20">
              {eyebrow ? (
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-soft sm:text-xs md:text-sm">
                  {eyebrow}
                </p>
              ) : null}
              <h1 className="mt-1.5 break-words font-display text-[22px] font-semibold uppercase leading-[1.15] tracking-wide sm:mt-2 sm:text-4xl md:text-5xl">
                {title}
              </h1>
              {/* Desktop: description inside hero, left-aligned */}
              <p className="mt-3 hidden max-w-lg text-sm leading-relaxed text-white/90 sm:mt-4 sm:block sm:text-base">
                {description}
              </p>
            </div>
          </div>
        </div>

        {/* Mobile: description below image, left-aligned */}
        <p className="mt-4 text-left text-sm leading-relaxed text-muted sm:hidden">
          {description}
        </p>

        {/* Mobile: form under copy. Desktop: overlaps hero bottom */}
        <div className="relative z-20 mt-5 sm:-mt-14 sm:px-2 lg:-mt-16">
          <HeroInquiryForm pageUrl={pageUrl} />
        </div>
      </div>
    </section>
  );
}
