/** Shared Next.js cache tags for public data. */

export const CACHE_TAGS = {
  nav: "nav",
  packages: "packages",
  categories: "categories",
  testimonials: "testimonials",
  videoReviews: "video-reviews",
  blogs: "blogs",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
