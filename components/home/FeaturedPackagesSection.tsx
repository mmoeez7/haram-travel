import { getUmrahByStars } from "@/lib/packages";
import { FeaturedPackages } from "@/components/home/FeaturedPackages";
import type { HomeContent } from "@/lib/home-content-shared";

export async function FeaturedPackagesSection({
  heading,
}: {
  heading?: HomeContent["featured"];
}) {
  const [threeStar, fourStar, fiveStar] = await Promise.all([
    getUmrahByStars(3),
    getUmrahByStars(4),
    getUmrahByStars(5),
  ]);

  return (
    <FeaturedPackages
      threeStar={threeStar}
      fourStar={fourStar}
      fiveStar={fiveStar}
      heading={heading}
    />
  );
}
