import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { HeroInquiryForm } from "@/components/home/HeroInquiryForm";
import type { HomeContent } from "@/lib/home-content-shared";
import { DEFAULT_HOME_CONTENT } from "@/lib/home-content-shared";

function HeroCopy({ hero }: { hero: HomeContent["hero"] }) {
  const secondaryIsHash = hero.secondaryCtaHref.startsWith("#");
  return (
    <div className="relative z-10 max-w-xl space-y-3 text-left text-white sm:space-y-4 md:max-w-2xl">
      <p className="hero-enter font-display text-xs font-semibold uppercase tracking-[0.14em] text-gold-soft sm:text-sm md:text-base md:tracking-[0.18em]">
        {hero.eyebrow}
      </p>

      <h1 className="hero-enter hero-enter-delay-1 font-display text-[25px] font-semibold leading-[1.14] tracking-tight sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
        {hero.titleBefore}{" "}
        <br className="sm:hidden" />
        <span className="text-gold-soft">{hero.titleHighlight}</span>
      </h1>

      <div className="hero-enter hero-enter-delay-2 flex flex-wrap items-center gap-3 sm:gap-6 md:gap-8">
        <div>
          <p className="font-display text-xl font-semibold text-gold-soft sm:text-2xl md:text-3xl">
            {hero.ratingValue}
          </p>
          <p className="mt-0.5 text-[11px] leading-tight text-white/80 sm:text-xs md:text-sm">
            {hero.ratingLabel}
          </p>
        </div>
        <div className="h-8 w-px bg-white/25 sm:h-10" aria-hidden />
        <div>
          <p className="font-display text-xl font-semibold text-gold-soft sm:text-2xl md:text-3xl">
            {hero.pilgrimsValue}
          </p>
          <p className="mt-0.5 text-[11px] leading-tight text-white/80 sm:text-xs md:text-sm">
            {hero.pilgrimsLabel}
          </p>
        </div>
      </div>

      <p className="hero-enter hero-enter-delay-3 hidden max-w-xl text-xs leading-relaxed text-slate-200 sm:block sm:text-sm md:text-base">
        {hero.subtitle}
      </p>

      <div className="hero-enter hero-enter-delay-4 relative z-30 flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3">
        <Link
          href={hero.primaryCtaHref || "/umrah-packages"}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-5 text-xs font-bold uppercase tracking-wider text-charcoal transition duration-200 hover:bg-gold-dark hover:text-white sm:h-12 sm:px-7 sm:text-sm"
        >
          {hero.primaryCtaLabel}
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
        </Link>
        {secondaryIsHash ? (
          <a
            href={hero.secondaryCtaHref || "#video-reviews"}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/20 px-5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md sm:h-12 sm:px-6 sm:text-sm"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/45 sm:h-6 sm:w-6">
              <Play className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" aria-hidden />
            </span>
            {hero.secondaryCtaLabel}
          </a>
        ) : (
          <Link
            href={hero.secondaryCtaHref || "/reviews"}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/20 px-5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md sm:h-12 sm:px-6 sm:text-sm"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/45 sm:h-6 sm:w-6">
              <Play className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" aria-hidden />
            </span>
            {hero.secondaryCtaLabel}
          </Link>
        )}
      </div>
    </div>
  );
}

function HeroOverlays() {
  return (
    <>
      <div
        className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/25 sm:to-transparent"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/40"
        aria-hidden
      />
    </>
  );
}

export function Hero({
  content = DEFAULT_HOME_CONTENT.hero,
}: {
  content?: HomeContent["hero"];
}) {
  return (
    <section className="relative w-full bg-cream pt-4 pb-6 sm:pt-6 sm:pb-8 md:pt-8 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex min-h-[380px] items-center overflow-hidden rounded-2xl border border-[#EAE3D6] px-5 pt-16 pb-24 shadow-xl sm:min-h-[500px] sm:rounded-3xl sm:px-12 sm:pt-12 sm:pb-14 lg:min-h-[540px] lg:px-14 lg:pt-14 lg:pb-16 xl:min-h-[560px]">
          <div className="absolute inset-0 md:hidden">
            <Image
              src={content.imageMobile || "/images/hero-mobile.jpg"}
              alt={content.imageAltMobile || "The Holy Kaaba in Makkah"}
              fill
              priority
              quality={75}
              sizes="100vw"
              className="object-cover object-[center_right] sm:object-center"
            />
          </div>

          <div className="absolute inset-0 hidden md:block">
            <Image
              src={content.imageDesktop || "/images/hero-desktop.jpg"}
              alt={content.imageAltDesktop || "Al-Masjid an-Nabawi in Madinah"}
              fill
              priority
              quality={75}
              sizes="(min-width: 1280px) 1280px, 100vw"
              className="object-cover object-center"
            />
          </div>

          <HeroOverlays />
          <HeroCopy hero={content} />
        </div>

        <div className="hero-enter hero-enter-delay-5 relative z-20 mx-auto -mt-16 max-w-6xl px-0 sm:-mt-12 sm:px-2 lg:-mt-14">
          <HeroInquiryForm pageUrl="/" />
        </div>
      </div>
    </section>
  );
}
