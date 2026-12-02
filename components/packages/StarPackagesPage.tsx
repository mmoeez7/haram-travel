import { getUmrahByStars } from "@/lib/packages";
import { starListingCardTitle } from "@/lib/package-card-title";
import {
  getCategoryBySlug,
  getCategorySeoBlock,
} from "@/lib/categories";
import { categoryListingHref } from "@/lib/package-paths";
import { pickPackageCover } from "@/lib/package-cover-images";
import { starPageEyebrow } from "@/lib/package-page-copy";
import { CategoryListingHero } from "@/components/packages/CategoryListingHero";
import { PackageSection } from "@/components/packages/PackageSection";
import { CustomQuote } from "@/components/home/CustomQuote";
import { SeoContent } from "@/components/content/SeoContent";

type StarPackagesPageProps = {
  stars: 3 | 4 | 5;
  title: string;
  description: string;
  pathLabel: string;
};

const STAR_SLUG: Record<3 | 4 | 5, string> = {
  3: "3-star",
  4: "4-star",
  5: "5-star",
};

const STAR_SECTION: Record<3 | 4 | 5, { title: string; description: string }> = {
  3: {
    title: "Explore 3 Star Packages",
    description:
      "Choose from affordable Umrah packages with comfortable hotels in Makkah and Madinah. Select your preferred trip duration.",
  },
  4: {
    title: "Explore 4 Star Packages",
    description:
      "Discover quality hotels in Makkah and Madinah, with comfortable accommodation and convenient travel arrangements.",
  },
  5: {
    title: "Explore 5 Star Packages",
    description:
      "Discover premium hotels in Makkah and Madinah, offering luxury, exceptional hospitality and superior comfort.",
  },
};

export async function StarPackagesPage({
  stars,
  title,
  description,
  pathLabel,
}: StarPackagesPageProps) {
  const slug = STAR_SLUG[stars];
  const [packages, seo, category] = await Promise.all([
    getUmrahByStars(stars),
    getCategorySeoBlock(slug),
    getCategoryBySlug(slug),
  ]);

  const fallback = pickPackageCover(slug);
  const imageSrc = category?.coverImageUrl?.trim() || seo.imageSrc || fallback.url;
  const imageAlt =
    category?.coverImageAlt?.trim() || seo.imageAlt || fallback.alt;
  const pageUrl = categoryListingHref(slug);

  return (
    <>
      <CategoryListingHero
        title={title}
        description={description}
        eyebrow={starPageEyebrow(stars)}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Umrah Packages", href: "/umrah-packages" },
          { label: pathLabel },
        ]}
        imageSrc={imageSrc}
        imageAlt={imageAlt}
        pageUrl={pageUrl}
      />
      <PackageSection
        title={STAR_SECTION[stars].title}
        description={STAR_SECTION[stars].description}
        packages={packages}
        titleOverride={starListingCardTitle(stars)}
      />
      <SeoContent html={seo.html} imageSrc={seo.imageSrc} imageAlt={seo.imageAlt} />
      <CustomQuote />
    </>
  );
}
