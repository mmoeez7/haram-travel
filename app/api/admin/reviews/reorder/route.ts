import { NextResponse } from "next/server";
import { revalidateVideoReviewsPublic } from "@/lib/revalidate-public";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminApi, jsonError } from "@/lib/admin-api-auth";
import { writeAuditLog } from "@/lib/admin";

const reorderSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

/**
 * Reorder video reviews on the current admin page.
 * Updates `sortOrder` so the public site shows them in this sequence.
 * (Neon HTTP adapter — no $transaction; only updates changed rows on the page slice.)
 */
export async function PUT(request: Request) {
  const { session, error } = await requireAdminApi();
  if (error || !session) return error;

  const body = await request.json().catch(() => null);
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid reorder payload");
  }

  const { ids, page, pageSize } = parsed.data;
  const start = (page - 1) * pageSize;

  // Only load the current page slice (+ neighbors for validation) via offset query
  const pageRows = await prisma.videoReview.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    skip: start,
    take: ids.length,
    select: { id: true, sortOrder: true },
  });

  const expectedIds = pageRows.map((row) => row.id);
  if (
    expectedIds.length !== ids.length ||
    expectedIds.some((id) => !ids.includes(id)) ||
    ids.some((id) => !expectedIds.includes(id))
  ) {
    return jsonError("List changed — refresh and try again.");
  }

  // Write only rows whose sortOrder on this page actually changed
  for (let i = 0; i < ids.length; i += 1) {
    const id = ids[i]!;
    const absoluteOrder = start + i;
    const current = pageRows.find((row) => row.id === id);
    if (current?.sortOrder === absoluteOrder) continue;
    await prisma.videoReview.update({
      where: { id },
      data: { sortOrder: absoluteOrder },
    });
  }

  await writeAuditLog({
    adminUserId: session.user.id,
    action: "VIDEO_REVIEW_REORDER",
    entityType: "video_review",
    entityId: ids[0]!,
    metadata: { count: ids.length, page },
  });

  revalidateVideoReviewsPublic();

  return NextResponse.json({ ok: true });
}
