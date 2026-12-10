import { Suspense } from "react";
import dynamic from "next/dynamic";
import { createMetadata } from "@/lib/seo";
import { getHomeContent } from "@/lib/home-content";
import { Hero } from "@/components/home/Hero";
import { FeaturedPackagesSection } from "@/components/home/FeaturedPackagesSection";
import { WhyUs } from "@/components/home/WhyUs";
import { Steps } from "@/components/home/Steps";
import { SeoContent } from "@/components/content/SeoContent";
import { Testimonials } from "@/components/home/Testimonials";
import { VideoReviews } from "@/components/home/VideoReviews";
import { FAQ } from "@/components/home/FAQ";
import { BlogGuides } from "@/components/home/BlogGuides";

const PackageMatcher = dynamic(
  () =>
    import("@/components/home/PackageMatcher").then((m) => m.PackageMatcher),
  {
    loading: () => (
      <section className="bg-cream py-12 md:py-16" aria-hidden>
        <div className="mx-auto h-64 max-w-3xl animate-pulse rounded-2xl bg-border/40" />
      </section>
    ),
  }
);

export async function generateMetadata() {
  const content = await getHomeContent();
  return createMetadata({
    title: content.metaTitle,
    description: content.metaDescription,
    path: "/",
  });
}

function SectionFallback({ className = "h-48" }: { className?: string }) {
  return (
    <div className="bg-cream px-5 py-10" aria-hidden>
      <div className={`mx-auto max-w-7xl animate-pulse rounded-xl bg-border/40 ${className}`} />
    </div>
  );
}

export default async function HomePage() {
  const content = await getHomeContent();

  return (
    <>
      <Hero content={content.hero} />
      <Suspense fallback={<SectionFallback className="h-72" />}>
        <FeaturedPackagesSection heading={content.featured} />
      </Suspense>
      <PackageMatcher />
      <WhyUs content={content.whyUs} />
      <Steps content={content.steps} />
      {/* Mobile: SEO after video reviews. Desktop: SEO before testimonials. */}
      <div className="flex flex-col">
        <div className="order-3 md:order-1">
          <SeoContent html={content.seoHtml} />
        </div>
        <div className="order-1 md:order-2">
          <Suspense fallback={<SectionFallback />}>
            <Testimonials limit={3} showSeeMore />
          </Suspense>
        </div>
        <div className="order-2 md:order-3">
          <Suspense fallback={<SectionFallback />}>
            <VideoReviews limit={4} showSeeMore />
          </Suspense>
        </div>
      </div>
      <FAQ content={content.faq} />
      <Suspense fallback={<SectionFallback />}>
        <BlogGuides />
      </Suspense>
    </>
  );
}
