import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi, jsonError, parseJsonBody } from "@/lib/admin-api-auth";
import { writeAuditLog, slugify, isSlugTaken } from "@/lib/admin";
import { csvToArray, hotelSchema } from "@/lib/admin-schemas";
import { syncHotelImages } from "@/lib/hotel-images";
import {
  buildPaginationMeta,
  parseAdminPage,
  parseAdminPageSize,
} from "@/lib/admin-pagination";

export async function GET(request: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const page = parseAdminPage(searchParams);
  const pageSize = parseAdminPageSize(searchParams);
  const picker = searchParams.get("picker") === "1";

  const where = { deletedAt: null } as const;

  // Slim picker payload for package forms (id/name/city/stars only).
  if (picker || page === null) {
    const hotels = await prisma.hotel.findMany({
      where,
      select: {
        id: true,
        name: true,
        city: true,
        stars: true,
        slug: true,
        published: true,
        sortOrder: true,
      },
      orderBy: [{ stars: "asc" }, { city: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ hotels });
  }

  const total = await prisma.hotel.count({ where });
  const pagination = buildPaginationMeta(total, page, pageSize);
  const hotels = await prisma.hotel.findMany({
    where,
    include: {
      images: { orderBy: { sortOrder: "asc" }, select: { id: true, url: true } },
    },
    orderBy: [{ stars: "asc" }, { city: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    skip: (pagination.page - 1) * pagination.pageSize,
    take: pagination.pageSize,
  });
  return NextResponse.json({ hotels, pagination });
}

export async function POST(request: Request) {
  const { session, error } = await requireAdminApi({
    roles: ["SUPER_ADMIN", "ADMIN", "EDITOR"],
  });
  if (error || !session) return error;

  const parsedBody = await parseJsonBody(request);
  if (!parsedBody.ok) return parsedBody.error;
  const body = parsedBody.body as Record<string, unknown>;

  const parsed = hotelSchema.safeParse({
    ...body,
    slug: body.slug || slugify(String(body.name || "")),
    amenities: Array.isArray(body.amenities)
      ? body.amenities.join(", ")
      : body.amenities,
    imageUrls: body.imageUrls ?? [],
  });
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid hotel");
  }
  if (await isSlugTaken("hotel", parsed.data.slug)) {
    return jsonError("Slug is already in use");
  }

  const created = await prisma.hotel.create({
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      city: parsed.data.city,
      stars: parsed.data.stars,
      walkingMinutes: parsed.data.walkingMinutes ?? null,
      distanceToHaramM: parsed.data.distanceToHaramM ?? null,
      address: parsed.data.address || null,
      shortDescription: parsed.data.shortDescription || null,
      description: parsed.data.description || null,
      amenities: csvToArray(parsed.data.amenities),
      coverImageUrl: null,
      coverImageAlt: null,
      sortOrder: parsed.data.sortOrder,
      published: parsed.data.published,
    },
  });

  const synced = await syncHotelImages(
    prisma,
    created.id,
    parsed.data.imageUrls,
    parsed.data.name
  );

  await prisma.hotel.update({
    where: { id: created.id },
    data: {
      coverImageUrl: synced.coverImageUrl,
      coverImageAlt: synced.coverImageAlt,
    },
  });

  const hotel = await prisma.hotel.findFirstOrThrow({
    where: { id: created.id },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  await writeAuditLog({
    adminUserId: session.user.id,
    action: "HOTEL_CREATE",
    entityType: "hotel",
    entityId: hotel.id,
    metadata: { slug: hotel.slug, imageCount: hotel.images.length },
  });

  return NextResponse.json({ hotel }, { status: 201 });
}
