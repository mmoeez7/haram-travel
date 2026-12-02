import { notFound } from "next/navigation";
import { createMetadata } from "@/lib/seo";
import {
  getCategoryBySlug,
  getPackagesByCategorySlug,
} from "@/lib/categories";
import { UMRAH_DEALS_ROOT_SLUG } from "@/lib/category-roots";
import { pickPackageCover } from "@/lib/package-cover-images";
import { listingCardTitle } from "@/lib/package-card-title";
import { categoryListingHref } from "@/lib/package-paths";
import { CategoryListingHero } from "@/components/packages/CategoryListingHero";
import { PackageSection } from "@/components/packages/PackageSection";
import { DealFiltersBar } from "@/components/packages/DealFiltersBar";
import { CustomQuote } from "@/components/home/CustomQuote";
import { Testimonials } from "@/components/home/Testimonials";
import { SeoContent } from "@/components/content/SeoContent";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return createMetadata({
      title: "Category",
      description: "Umrah packages by category.",
      path: categoryListingHref(slug),
    });
  }

  return createMetadata({
    title: `${category.name} | ${category.parent.name}`,
    description:
      category.description?.trim() ||
      `${category.name} packages from Haram Travel — UK departures, ATOL protected.`,
    path: categoryListingHref(category.slug),
  });
}

export default async function CategoryPackagesPage({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const packages = await getPackagesByCategorySlug(slug);
  const isDeal = category.parent.slug === UMRAH_DEALS_ROOT_SLUG;
  const seoCover = pickPackageCover(category.slug);
  const imageSrc = category.coverImageUrl?.trim() || seoCover.url;
  const description =
    category.description?.trim() ||
    (isDeal
      ? `Seasonal ${category.name} Umrah deals from the UK with flights, hotels and visas.`
      : `${category.name} Umrah packages from the UK with flights included and ATOL protection.`);

  return (
    <>
      <CategoryListingHero
        title={category.name}
        description={description}
        eyebrow={category.parent.name}
        breadcrumbs={[
          { label: "Home", href: "/" },
          {
            label: category.parent.name,
            href: "/umrah-packages",
          },
          { label: category.name },
        ]}
        imageSrc={imageSrc}
        imageAlt={category.coverImageAlt || category.name}
        pageUrl={categoryListingHref(category.slug)}
      />

      {packages.length ? (
        isDeal ? (
          <DealFiltersBar
            season={category.slug}
            packages={packages}
            eyebrow={category.parent.name}
            titleOverride={listingCardTitle(category.name)}
          />
        ) : (
          <PackageSection
            eyebrow={category.parent.name}
            title={`${category.name} packages`}
            description={`Browse published packages in ${category.name}.`}
            packages={packages}
            titleOverride={listingCardTitle(category.name)}
          />
        )
      ) : (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <p className="text-muted">
              No published packages in this category yet. Please check back soon or contact our
              advisors for a bespoke quote.
            </p>
          </div>
        </section>
      )}

      <SeoContent
        html={category.seoContent}
        imageSrc={category.coverImageUrl || seoCover.url}
        imageAlt={category.coverImageAlt || seoCover.alt}
      />
      <CustomQuote />
      <Testimonials />
    </>
  );
}
