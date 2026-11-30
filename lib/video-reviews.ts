import "server-only";

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  VIDEO_REVIEWS_PAGE_SIZE,
  type PublicVideoReview,
  type VideoReviewsPage,
} from "@/lib/video-review-types";

export type { PublicVideoReview, VideoReviewsPage };
export { VIDEO_REVIEWS_PAGE_SIZE };

const publishedWhere = { deletedAt: null, published: true } as const;

const videoSelect = {
  id: true,
  youtubeId: true,
  title: true,
  description: true,
  cta: true,
} as const;

export async function getPublishedVideoReviews(
  limit?: number
): Promise<PublicVideoReview[]> {
  const keyLimit = limit ?? "all";
  return unstable_cache(
    () =>
      prisma.videoReview.findMany({
        where: publishedWhere,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        ...(limit ? { take: limit } : {}),
        select: videoSelect,
      }),
    [`video-reviews-${keyLimit}`],
    { revalidate: 300, tags: [CACHE_TAGS.videoReviews] }
  )();
}

export async function getPublishedVideoReviewsPage({
  offset = 0,
  limit = VIDEO_REVIEWS_PAGE_SIZE,
}: {
  offset?: number;
  limit?: number;
} = {}): Promise<VideoReviewsPage> {
  const safeOffset = Math.max(0, Math.floor(offset));
  const safeLimit = Math.min(20, Math.max(1, Math.floor(limit)));

  const [total, rows] = await Promise.all([
    prisma.videoReview.count({ where: publishedWhere }),
    prisma.videoReview.findMany({
      where: publishedWhere,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      skip: safeOffset,
      take: safeLimit,
      select: videoSelect,
    }),
  ]);

  const reviews = Array.isArray(rows) ? rows : [];
  return {
    reviews,
    total,
    offset: safeOffset,
    limit: safeLimit,
    hasMore: safeOffset + reviews.length < total,
  };
}
