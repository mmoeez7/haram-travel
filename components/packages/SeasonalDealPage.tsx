import {
  getCategoryBySlug,
  getCategorySeoBlock,
  getPackagesByCategorySlug,
} from "@/lib/categories";
import { getSeasonalPackages, type DealSeason } from "@/lib/packages";
import { categoryListingHref } from "@/lib/package-paths";
import { pickPackageCover } from "@/lib/package-cover-images";
import {
  seasonPageDescription,
  seasonPageEyebrow,
  type DealSeasonKey,
} from "@/lib/package-page-copy";
import { CategoryListingHero } from "@/components/packages/CategoryListingHero";
import { DealFiltersBar } from "@/components/packages/DealFiltersBar";
import { CustomQuote } from "@/components/home/CustomQuote";
import { SeoContent } from "@/components/content/SeoContent";

type SeasonalDealPageProps = {
  title: string;
  description: string;
  pathLabel: string;
  season: DealSeason;
};

export async function SeasonalDealPage({
  title,
  description,
  pathLabel,
  season,
}: SeasonalDealPageProps) {
  const [seo, category] = await Promise.all([
    getCategorySeoBlock(season),
    getCategoryBySlug(season),
  ]);
  let packages = await getPackagesByCategorySlug(season);
  if (!packages.length) {
    packages = await getSeasonalPackages(season);
  }

  const fallback = pickPackageCover(season);
  const imageSrc = category?.coverImageUrl?.trim() || seo.imageSrc || fallback.url;
  const imageAlt =
    category?.coverImageAlt?.trim() || seo.imageAlt || fallback.alt;
  const pageUrl = categoryListingHref(season);
  const eyebrow = seasonPageEyebrow(season as DealSeasonKey);

  return (
    <>
      <CategoryListingHero
        title={title}
        description={description || seasonPageDescription(season as DealSeasonKey)}
        eyebrow={eyebrow}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Umrah Packages", href: "/umrah-packages" },
          { label: pathLabel },
        ]}
        imageSrc={imageSrc}
        imageAlt={imageAlt}
        pageUrl={pageUrl}
      />

      {packages.length ? (
        <DealFiltersBar season={season} packages={packages} eyebrow="Umrah Deals" />
      ) : (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <p className="text-muted">
              No published packages in this deal yet. Please check back soon or contact our
              advisors for a bespoke quote.
            </p>
          </div>
        </section>
      )}

      <SeoContent html={seo.html} imageSrc={seo.imageSrc} imageAlt={seo.imageAlt} />
      <CustomQuote />
    </>
  );
}
