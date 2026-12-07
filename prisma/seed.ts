import { PrismaClient, type JourneyType, type SeasonType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { hajjPackages, umrahPackages } from "../lib/packages-seed-data";
import { pickPackageCover } from "../lib/package-cover-images";
import { legacyPackageSlug } from "../lib/package-paths";
import {
  defaultIncludesForStars,
  shouldBackfillIncludes,
} from "../lib/package-includes";

const prisma = new PrismaClient();

function toSlug(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function mapSeason(season?: string): SeasonType {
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
    default:
      return "ALL";
  }
}

async function main() {
  const email = process.env.ADMIN_SEED_EMAIL ?? "admin@haramtravel.co.uk";
  const password = process.env.ADMIN_SEED_PASSWORD ?? "ChangeMeNow!2026";
  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: {
      passwordHash,
      name: "Haram Travel Admin",
      role: "SUPER_ADMIN",
      isActive: true,
      deletedAt: null,
    },
    create: {
      email,
      passwordHash,
      name: "Haram Travel Admin",
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  // Optional content-only admin (no Inquiries). Set EDITOR_SEED_EMAIL + EDITOR_SEED_PASSWORD.
  const editorEmail = process.env.EDITOR_SEED_EMAIL?.trim().toLowerCase();
  const editorPassword = process.env.EDITOR_SEED_PASSWORD;
  if (editorEmail && editorPassword) {
    const editorHash = await bcrypt.hash(editorPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: editorEmail },
      update: {
        passwordHash: editorHash,
        name: process.env.EDITOR_SEED_NAME?.trim() || "Content Editor",
        role: "EDITOR",
        isActive: true,
        deletedAt: null,
      },
      create: {
        email: editorEmail,
        passwordHash: editorHash,
        name: process.env.EDITOR_SEED_NAME?.trim() || "Content Editor",
        role: "EDITOR",
        isActive: true,
      },
    });
  }

  const umrahPackagesRoot = await prisma.category.upsert({
    where: { slug: "umrah-packages" },
    update: {
      name: "Umrah Packages",
      kind: "CUSTOM",
      sortOrder: 0,
      published: true,
      parentId: null,
      deletedAt: null,
    },
    create: {
      name: "Umrah Packages",
      slug: "umrah-packages",
      kind: "CUSTOM",
      sortOrder: 0,
      published: true,
    },
  });

  const umrahDealsRoot = await prisma.category.upsert({
    where: { slug: "umrah-deals" },
    update: {
      name: "Umrah Deals",
      kind: "CUSTOM",
      sortOrder: 1,
      published: true,
      parentId: null,
      deletedAt: null,
    },
    create: {
      name: "Umrah Deals",
      slug: "umrah-deals",
      kind: "CUSTOM",
      sortOrder: 1,
      published: true,
    },
  });

  const categories = [
    {
      name: "3 Star Umrah Packages",
      slug: "3-star",
      kind: "STAR" as const,
      sortOrder: 10,
      parentId: umrahPackagesRoot.id,
    },
    {
      name: "4 Star Umrah Packages",
      slug: "4-star",
      kind: "STAR" as const,
      sortOrder: 20,
      parentId: umrahPackagesRoot.id,
    },
    {
      name: "5 Star Umrah Packages",
      slug: "5-star",
      kind: "STAR" as const,
      sortOrder: 30,
      parentId: umrahPackagesRoot.id,
    },
    {
      name: "January Umrah Package",
      slug: "january",
      kind: "SEASON" as const,
      sortOrder: 10,
      parentId: umrahDealsRoot.id,
    },
    {
      name: "February Umrah Package",
      slug: "february",
      kind: "SEASON" as const,
      sortOrder: 20,
      parentId: umrahDealsRoot.id,
    },
    {
      name: "Easter Umrah Package",
      slug: "easter",
      kind: "SEASON" as const,
      sortOrder: 30,
      parentId: umrahDealsRoot.id,
    },
    {
      name: "Ramadan Umrah Package",
      slug: "ramadan",
      kind: "SEASON" as const,
      sortOrder: 40,
      parentId: umrahDealsRoot.id,
    },
    {
      name: "September Umrah Package",
      slug: "september",
      kind: "SEASON" as const,
      sortOrder: 50,
      parentId: umrahDealsRoot.id,
    },
    {
      name: "October Umrah Package",
      slug: "october",
      kind: "SEASON" as const,
      sortOrder: 60,
      parentId: umrahDealsRoot.id,
    },
    {
      name: "November Umrah Package",
      slug: "november",
      kind: "SEASON" as const,
      sortOrder: 70,
      parentId: umrahDealsRoot.id,
    },
    {
      name: "December Umrah Package",
      slug: "december",
      kind: "SEASON" as const,
      sortOrder: 80,
      parentId: umrahDealsRoot.id,
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        kind: category.kind,
        sortOrder: category.sortOrder,
        parentId: category.parentId,
        published: true,
        deletedAt: null,
      },
      create: {
        ...category,
        published: true,
      },
    });
  }

  const hotelsSeed = [
    {
      name: "Haram Courtyard Economy",
      slug: "haram-courtyard-economy",
      city: "MAKKAH" as const,
      stars: 3,
      walkingMinutes: 8,
      distanceToHaramM: 450,
      amenities: ["WiFi", "Family rooms", "Breakfast option"],
      coverImageUrl:
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    },
    {
      name: "Ajyad Executive Near Haram",
      slug: "ajyad-executive-near-haram",
      city: "MAKKAH" as const,
      stars: 4,
      walkingMinutes: 5,
      distanceToHaramM: 280,
      amenities: ["WiFi", "Restaurant", "Family rooms"],
      coverImageUrl:
        "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80",
    },
    {
      name: "Clock Tower VIP Stay",
      slug: "clock-tower-vip-stay",
      city: "MAKKAH" as const,
      stars: 5,
      walkingMinutes: 2,
      distanceToHaramM: 80,
      amenities: ["WiFi", "Luxury dining", "Haram view rooms"],
      coverImageUrl:
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
    },
    {
      name: "Madinah Quiet Comfort",
      slug: "madinah-quiet-comfort",
      city: "MADINAH" as const,
      stars: 3,
      walkingMinutes: 10,
      distanceToHaramM: 600,
      amenities: ["WiFi", "Family rooms"],
      coverImageUrl:
        "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&q=80",
    },
    {
      name: "Madinah Executive Near Masjid",
      slug: "madinah-executive-near-masjid",
      city: "MADINAH" as const,
      stars: 4,
      walkingMinutes: 6,
      distanceToHaramM: 350,
      amenities: ["WiFi", "Restaurant", "Quiet rooms"],
      coverImageUrl:
        "https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?w=800&q=80",
    },
    {
      name: "Madinah Premium Courtyard",
      slug: "madinah-premium-courtyard",
      city: "MADINAH" as const,
      stars: 5,
      walkingMinutes: 3,
      distanceToHaramM: 150,
      amenities: ["WiFi", "Premium dining", "Near Prophet's Mosque"],
      coverImageUrl:
        "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
    },
  ];

  const hotelByKey = new Map<string, string>();

  for (const [index, hotel] of hotelsSeed.entries()) {
    const saved = await prisma.hotel.upsert({
      where: { slug: hotel.slug },
      update: {
        name: hotel.name,
        city: hotel.city,
        stars: hotel.stars,
        walkingMinutes: hotel.walkingMinutes,
        distanceToHaramM: hotel.distanceToHaramM,
        amenities: hotel.amenities,
        coverImageUrl: hotel.coverImageUrl,
        coverImageAlt: hotel.name,
        shortDescription: `${hotel.stars}-star walking-distance stay in ${hotel.city === "MAKKAH" ? "Makkah" : "Madinah"}.`,
        published: true,
        sortOrder: index,
        deletedAt: null,
      },
      create: {
        name: hotel.name,
        slug: hotel.slug,
        city: hotel.city,
        stars: hotel.stars,
        walkingMinutes: hotel.walkingMinutes,
        distanceToHaramM: hotel.distanceToHaramM,
        amenities: hotel.amenities,
        coverImageUrl: hotel.coverImageUrl,
        coverImageAlt: hotel.name,
        shortDescription: `${hotel.stars}-star walking-distance stay in ${hotel.city === "MAKKAH" ? "Makkah" : "Madinah"}.`,
        published: true,
        sortOrder: index,
      },
    });
    hotelByKey.set(`${hotel.city}-${hotel.stars}`, saved.id);
  }

  const allSeedPackages = [...umrahPackages, ...hajjPackages];

  for (const [index, pkg] of allSeedPackages.entries()) {
    const journeyType: JourneyType = pkg.category === "hajj" ? "HAJJ" : "UMRAH";
    const season = mapSeason(pkg.season);
    const slug = toSlug(pkg.id);
    const legacySlug = toSlug(
      legacyPackageSlug({
        season: pkg.season,
        stars: pkg.stars,
        nights: pkg.nights,
      })
    );
    if (legacySlug !== slug) {
      const legacyRow = await prisma.package.findUnique({
        where: { slug: legacySlug },
      });
      if (legacyRow) {
        const conflict = await prisma.package.findUnique({ where: { slug } });
        if (!conflict) {
          await prisma.package.update({
            where: { id: legacyRow.id },
            data: { slug },
          });
        }
      }
    }

    const cover = pkg.image
      ? { url: pkg.image, alt: pkg.title }
      : pickPackageCover(slug);

    const created = await prisma.package.upsert({
      where: { slug },
      update: {
        title: pkg.title,
        subtitle: pkg.subtitle,
        journeyType,
        stars: pkg.stars,
        nights: pkg.nights,
        makkahNights: pkg.makkahNights,
        madinahNights: pkg.madinahNights,
        priceFrom: pkg.priceFrom,
        deposit: pkg.deposit,
        badge: pkg.badge,
        season,
        features: pkg.features,
        coverImageUrl: cover.url,
        coverImageAlt: cover.alt,
        published: true,
        featured: pkg.stars === 5 && season === "ALL",
        sortOrder: index,
        publishedAt: new Date(),
        deletedAt: null,
        updatedById: admin.id,
      },
      create: {
        title: pkg.title,
        subtitle: pkg.subtitle,
        slug,
        journeyType,
        stars: pkg.stars,
        nights: pkg.nights,
        makkahNights: pkg.makkahNights,
        madinahNights: pkg.madinahNights,
        priceFrom: pkg.priceFrom,
        deposit: pkg.deposit,
        badge: pkg.badge,
        season,
        features: pkg.features,
        coverImageUrl: cover.url,
        coverImageAlt: cover.alt,
        published: true,
        featured: pkg.stars === 5 && season === "ALL",
        sortOrder: index,
        publishedAt: new Date(),
        createdById: admin.id,
        updatedById: admin.id,
      },
    });

    await prisma.packageImage.deleteMany({
      where: { packageId: created.id, isCover: true },
    });
    await prisma.packageImage.create({
      data: {
        packageId: created.id,
        url: cover.url,
        alt: cover.alt,
        isCover: true,
        sortOrder: 0,
      },
    });

    // One child category per package: seasonal deals → season slug; else star slug / hajj
    const primarySlug =
      journeyType === "HAJJ"
        ? "hajj"
        : pkg.season && pkg.season !== "all"
          ? pkg.season
          : `${pkg.stars}-star`;

    const category = await prisma.category.findUnique({ where: { slug: primarySlug } });
    await prisma.packageCategory.deleteMany({ where: { packageId: created.id } });
    if (category) {
      await prisma.packageCategory.create({
        data: {
          packageId: created.id,
          categoryId: category.id,
        },
      });
    }

    const makkahHotelId = hotelByKey.get(`MAKKAH-${pkg.stars}`);
    const madinahHotelId = hotelByKey.get(`MADINAH-${pkg.stars}`);

    await prisma.packageHotel.deleteMany({ where: { packageId: created.id } });
    if (makkahHotelId) {
      await prisma.packageHotel.create({
        data: {
          packageId: created.id,
          hotelId: makkahHotelId,
          role: "MAKKAH",
          nights: pkg.makkahNights,
        },
      });
    }
    if (madinahHotelId) {
      await prisma.packageHotel.create({
        data: {
          packageId: created.id,
          hotelId: madinahHotelId,
          role: "MADINAH",
          nights: pkg.madinahNights,
        },
      });
    }
  }

  const keptSlugs = allSeedPackages.map((pkg) => toSlug(pkg.id));
  await prisma.package.updateMany({
    where: { slug: { notIn: keptSlugs }, deletedAt: null },
    data: { deletedAt: new Date(), published: false },
  });

  // Upgrade empty / legacy "Flight & Visa Included"-only includes to star defaults.
  const packagesForIncludes = await prisma.package.findMany({
    where: { deletedAt: null, stars: { in: [3, 4, 5] } },
    select: { id: true, stars: true, features: true },
  });
  for (const row of packagesForIncludes) {
    if (!shouldBackfillIncludes(row.features)) continue;
    const nextFeatures = defaultIncludesForStars(row.stars);
    if (!nextFeatures.length) continue;
    await prisma.package.update({
      where: { id: row.id },
      data: { features: nextFeatures },
    });
  }

  await prisma.category.updateMany({
    where: { slug: { in: ["hajj", "umrah"] }, deletedAt: null },
    data: { deletedAt: new Date(), published: false },
  });

  const videoReviews = [
    {
      youtubeId: "T5TI-APFLsc",
      videoUrl: "https://www.youtube.com/watch?v=T5TI-APFLsc",
      title: "Customer Umrah Experience",
      description: "Recorded Live in Madinah Munawwarah — British Pilgrim Review",
      cta: "Watch Story",
      sortOrder: 0,
    },
    {
      youtubeId: "KB2xbX5nvxU",
      videoUrl: "https://www.youtube.com/watch?v=KB2xbX5nvxU",
      title: "Customer Review of Umrah (Series)",
      description: "Family Reviews & Sacred Journey Highlights — #umrah #islam",
      cta: "Watch Playlist",
      sortOrder: 1,
    },
  ];

  for (const item of videoReviews) {
    const existing = await prisma.videoReview.findFirst({
      where: { youtubeId: item.youtubeId, deletedAt: null },
      select: { id: true },
    });
    if (existing) {
      await prisma.videoReview.update({
        where: { id: existing.id },
        data: { ...item, published: true },
      });
    } else {
      await prisma.videoReview.create({
        data: { ...item, published: true },
      });
    }
  }

  const textReviews = [
    {
      title: "Exceptional Experience from Start to End!",
      name: "Asma Faisal",
      initial: "A",
      text: "Every detail was handled with care — hotels truly near the Haram, and the UK team stayed reachable throughout. Our parents felt safe and supported from departure to return.",
      sortOrder: 0,
    },
    {
      title: "Booking with them was a Fuss-Free Process",
      name: "Fiza Yousefzai",
      initial: "F",
      text: "Clear pricing, ATOL protection explained properly, and our elderly parents managed the walking distance easily. The advisors were honest and never pushed unnecessary upgrades.",
      sortOrder: 1,
    },
    {
      title: "I am 100% Satisfied with Haram Travel",
      name: "Alizeh Kamran",
      initial: "A",
      text: "From deposit to return, the advisors were honest and responsive. Highly recommend for UK families looking for a peaceful, well-organised Umrah journey.",
      sortOrder: 2,
    },
  ];

  for (const item of textReviews) {
    const existing = await prisma.textReview.findFirst({
      where: { name: item.name, title: item.title, deletedAt: null },
      select: { id: true },
    });
    if (existing) {
      await prisma.textReview.update({
        where: { id: existing.id },
        data: { ...item, published: true },
      });
    } else {
      await prisma.textReview.create({
        data: { ...item, published: true },
      });
    }
  }

  console.log(
    `Seeded admin ${email}, ${allSeedPackages.length} packages, ${hotelsSeed.length} hotels, 2 roots + ${categories.length} child categories, ${videoReviews.length} video reviews, ${textReviews.length} text reviews.`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
