import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Package as DbPackage, SeasonType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { makkahFirstRank } from "@/lib/hotel-rank";
import { toPublicHotel } from "@/lib/hotels";
import type { PackageHotelCard } from "@/lib/public-hotel";

/** Columns needed for public package cards / mapPackageToItem. */
export const packageCardSelect = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  stars: true,
  nights: true,
  makkahNights: true,
  madinahNights: true,
  priceFrom: true,
  deposit: true,
  badge: true,
  features: true,
  season: true,
  journeyType: true,
  coverImageUrl: true,
  sortOrder: true,
} as const;

export type PackageCardRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  stars: number;
  nights: number;
  makkahNights: number;
  madinahNights: number;
  priceFrom: DbPackage["priceFrom"];
  deposit: DbPackage["deposit"];
  badge: string | null;
  features: string[];
  season: SeasonType;
  journeyType: DbPackage["journeyType"];
  coverImageUrl: string | null;
  sortOrder: number;
};

export type PackageItem = {
  id: string;
  title: string;
  subtitle: string;
  stars: 3 | 4 | 5;
  nights: number;
  makkahNights: number;
  madinahNights: number;
  priceFrom: number;
  deposit: number;
  badge: string;
  features: string[];
  season?: DealSeason | "all";
  category: "umrah" | "hajj";
  image: string;
};

export type DealSeason =
  | "january"
  | "february"
  | "easter"
  | "ramadan"
  | "september"
  | "october"
  | "november"
  | "december";

function seasonToUi(season: SeasonType): PackageItem["season"] {
  switch (season) {
    case "JANUARY":
      return "january";
    case "FEBRUARY":
      return "february";
    case "EASTER":
      return "easter";
    case "RAMADAN":
      return "ramadan";
    case "SEPTEMBER":
      return "september";
    case "OCTOBER":
      return "october";
    case "NOVEMBER":
      return "november";
    case "DECEMBER":
      return "december";
    default:
      return "all";
  }
}

function seasonToDb(season: DealSeason): SeasonType {
  switch (season) {
    case "january":
      return "JANUARY";
    case "february":
      return "FEBRUARY";
    case "easter":
      return "EASTER";
    case "ramadan":
      return "RAMADAN";
    case "september":
      return "SEPTEMBER";
    case "october":
      return "OCTOBER";
    case "november":
      return "NOVEMBER";
    case "december":
      return "DECEMBER";
  }
}

export function mapPackageToItem(pkg: PackageCardRow | DbPackage): PackageItem {
  const stars = (pkg.stars === 4 || pkg.stars === 5 ? pkg.stars : 3) as 3 | 4 | 5;
  return {
    id: pkg.slug || pkg.id,
    title: pkg.title,
    subtitle: pkg.subtitle,
    stars,
    nights: pkg.nights,
    makkahNights: pkg.makkahNights,
    madinahNights: pkg.madinahNights,
    priceFrom: Number(pkg.priceFrom),
    deposit: Number(pkg.deposit),
    badge: pkg.badge ?? "",
    features: pkg.features,
    season: seasonToUi(pkg.season),
    category: pkg.journeyType === "HAJJ" ? "hajj" : "umrah",
    image: pkg.coverImageUrl ?? "",
  };
}

const publicWhere = {
  deletedAt: null,
  published: true,
} as const;

async function fetchUmrahByStars(stars: 3 | 4 | 5): Promise<PackageItem[]> {
  const packages = await prisma.package.findMany({
    where: {
      ...publicWhere,
      journeyType: "UMRAH",
      stars,
      season: "ALL",
    },
    orderBy: [{ sortOrder: "asc" }, { priceFrom: "asc" }],
    select: packageCardSelect,
  });
  return packages.map(mapPackageToItem);
}

export async function getUmrahByStars(stars: 3 | 4 | 5): Promise<PackageItem[]> {
  return unstable_cache(
    () => fetchUmrahByStars(stars),
    [`umrah-by-stars-${stars}`],
    { revalidate: 300, tags: [CACHE_TAGS.packages] }
  )();
}

export async function getSeasonalPackages(
  season: DealSeason
): Promise<PackageItem[]> {
  return unstable_cache(
    async () => {
      const packages = await prisma.package.findMany({
        where: {
          ...publicWhere,
          journeyType: "UMRAH",
          season: seasonToDb(season),
        },
        orderBy: [{ sortOrder: "asc" }, { priceFrom: "asc" }, { stars: "asc" }],
        select: packageCardSelect,
      });
      return packages.map(mapPackageToItem);
    },
    [`seasonal-packages-${season}`],
    { revalidate: 300, tags: [CACHE_TAGS.packages] }
  )();
}

export async function getHajjPackages(): Promise<PackageItem[]> {
  return unstable_cache(
    async () => {
      const packages = await prisma.package.findMany({
        where: {
          ...publicWhere,
          journeyType: "HAJJ",
        },
        orderBy: [{ sortOrder: "asc" }, { priceFrom: "asc" }],
        select: packageCardSelect,
      });
      return packages.map(mapPackageToItem);
    },
    ["hajj-packages"],
    { revalidate: 300, tags: [CACHE_TAGS.packages] }
  )();
}

export async function getPackageBySlug(slug: string): Promise<PackageItem | null> {
  const pkg = await prisma.package.findFirst({
    where: {
      ...publicWhere,
      slug,
    },
  });
  return pkg ? mapPackageToItem(pkg) : null;
}

export type PackageHotelRef = {
  hotelId: string;
  nights: number | null;
  notes: string | null;
  role: "MAKKAH" | "MADINAH";
};

export type PackageDetailCategory = {
  name: string;
  slug: string;
  parentName: string | null;
  parentSlug: string | null;
};

export type PackageDetail = PackageItem & {
  slug: string;
  shortDescription: string | null;
  description: string | null;
  coverImageAlt: string | null;
  makkahHotelRef: PackageHotelRef | null;
  madinahHotelRef: PackageHotelRef | null;
  hotelRefs: PackageHotelRef[];
  hotels: PackageHotelCard[];
  linkedCategory: PackageDetailCategory | null;
};

export const getPackageDetailBySlug = cache(async function getPackageDetailBySlug(
  slug: string
): Promise<PackageDetail | null> {
  const pkg = await prisma.package.findFirst({
    where: {
      ...publicWhere,
      slug,
    },
    include: {
      hotels: {
        where: {
          hotel: { deletedAt: null, published: true },
        },
        include: {
          hotel: {
            include: {
              images: { orderBy: { sortOrder: "asc" } },
            },
          },
        },
      },
      categories: {
        include: {
          category: {
            include: {
              parent: { select: { name: true, slug: true, deletedAt: true } },
            },
          },
        },
      },
    },
  });

  if (!pkg) return null;

  const toHotelRef = (link: (typeof pkg.hotels)[number]): PackageHotelRef => ({
    hotelId: link.hotelId,
    nights: link.nights,
    notes: link.notes,
    role: link.role,
  });
  const orderedLinks = [...pkg.hotels].sort(
    (a, b) => makkahFirstRank(a.role) - makkahFirstRank(b.role)
  );
  const hotelRefs = orderedLinks.map(toHotelRef);
  const hotels: PackageHotelCard[] = orderedLinks.map((link) => ({
    ...toPublicHotel(link.hotel),
    nights: link.nights,
    notes: link.notes,
    role: link.role,
  }));

  const linkedCategory = pkg.categories
    .map((c) => c.category)
    .find((c) => c.deletedAt === null && c.published && c.parentId);

  return {
    ...mapPackageToItem(pkg),
    slug: pkg.slug,
    shortDescription: pkg.shortDescription,
    description: pkg.description,
    coverImageAlt: pkg.coverImageAlt,
    makkahHotelRef: hotelRefs.find((hotel) => hotel.role === "MAKKAH") ?? null,
    madinahHotelRef: hotelRefs.find((hotel) => hotel.role === "MADINAH") ?? null,
    hotelRefs,
    hotels,
    linkedCategory: linkedCategory
      ? {
          name: linkedCategory.name,
          slug: linkedCategory.slug,
          parentName: linkedCategory.parent?.deletedAt
            ? null
            : (linkedCategory.parent?.name ?? null),
          parentSlug: linkedCategory.parent?.deletedAt
            ? null
            : (linkedCategory.parent?.slug ?? null),
        }
      : null,
  };
});

/** @deprecated Prefer getHajjPackages() */
export const hajjPackages: PackageItem[] = [];
