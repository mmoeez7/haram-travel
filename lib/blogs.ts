import "server-only";

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { CACHE_TAGS } from "@/lib/cache-tags";

export type PublicBlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  publishedAt: Date | null;
};

export function formatBlogDate(value: Date | string | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export type PublicBlogCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  publishedAt: Date | null;
};

export async function getPublishedPosts(limit?: number): Promise<PublicBlogCard[]> {
  const keyLimit = limit ?? "all";
  return unstable_cache(
    async () => {
      const posts = await prisma.blogPost.findMany({
        where: { deletedAt: null, published: true },
        orderBy: [
          { publishedAt: "desc" },
          { sortOrder: "asc" },
          { updatedAt: "desc" },
        ],
        ...(limit ? { take: limit } : {}),
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImageUrl: true,
          coverImageAlt: true,
          publishedAt: true,
        },
      });
      return posts;
    },
    [`published-posts-${keyLimit}`],
    { revalidate: 300, tags: [CACHE_TAGS.blogs] }
  )();
}

export async function getPostBySlug(slug: string): Promise<PublicBlogPost | null> {
  const post = await prisma.blogPost.findFirst({
    where: { slug, deletedAt: null, published: true },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      content: true,
      coverImageUrl: true,
      coverImageAlt: true,
      metaTitle: true,
      metaDescription: true,
      publishedAt: true,
    },
  });

  return post;
}
