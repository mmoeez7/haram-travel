import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createMetadata } from "@/lib/seo";
import { getPackageDetailBySlug } from "@/lib/packages";
import { packageDetailDisplayTitle } from "@/lib/package-card-title";
import { packageHref } from "@/lib/package-paths";
import { PackageDetailHero } from "@/components/packages/PackageDetailHero";
import { PackageDetailBody } from "@/components/packages/PackageDetailBody";
import { PackageDetailSidebar } from "@/components/packages/PackageDetailSidebar";
import { PackageHotelDetails } from "@/components/packages/PackageHotelDetails";
import { PackageTrustStrip } from "@/components/packages/PackageTrustStrip";
import { HeroInquiryForm } from "@/components/home/HeroInquiryForm";
import { CustomQuote } from "@/components/home/CustomQuote";
import { Testimonials } from "@/components/home/Testimonials";

type PageProps = {
  params: Promise<{ slug: string[] }>;
};

function pathFromParams(slug: string[]) {
  return slug.map((part) => decodeURIComponent(part)).join("/");
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const pathSlug = pathFromParams(slug);
  const pkg = await getPackageDetailBySlug(pathSlug);
  if (!pkg) {
    return { title: "Package not found" };
  }
  const displayTitle = packageDetailDisplayTitle(pkg);
  return createMetadata({
    title: displayTitle,
    description:
      pkg.shortDescription?.trim() ||
      `${pkg.subtitle}. From £${pkg.priceFrom}pp with UK flights and walking-distance hotels.`,
    path: packageHref(pathSlug),
  });
}

export default async function PackageDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const pathSlug = pathFromParams(slug);
  const pkg = await getPackageDetailBySlug(pathSlug);
  if (!pkg) notFound();

  return (
    <>
      <section className="bg-cream pt-8 pb-12 sm:pt-10 md:pt-12 md:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Desktop: content left + sticky booking right. Mobile: package content first, then booking. */}
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10">
            <div className="order-1 min-w-0 space-y-8 md:space-y-12">
              <PackageDetailHero pkg={pkg} />
              <PackageDetailBody pkg={pkg} />
            </div>

            <div className="order-2 min-w-0 lg:pt-10">
              <PackageDetailSidebar pkg={pkg} />
            </div>
          </div>

          <div className="mt-8 md:mt-12">
            <PackageHotelDetails hotels={pkg.hotels} />
          </div>

          <div className="mt-8 md:mt-12">
            <HeroInquiryForm
              packageTitle={packageDetailDisplayTitle(pkg)}
              pageUrl={packageHref(pathSlug)}
            />
          </div>

          <div className="mt-8 md:mt-12">
            <PackageTrustStrip />
          </div>
        </div>
      </section>

      <CustomQuote />
      <Suspense fallback={null}>
        <Testimonials limit={3} showSeeMore />
      </Suspense>
    </>
  );
}
