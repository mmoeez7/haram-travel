import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS, type CacheTag } from "@/lib/cache-tags";

export function revalidatePublicTags(...tags: CacheTag[]) {
  for (const tag of tags) {
    revalidateTag(tag);
  }
}

/** Invalidate homepage + nav after package/category/content changes. */
export function revalidateHomeAndNav() {
  revalidatePublicTags(CACHE_TAGS.nav, CACHE_TAGS.packages);
  revalidatePath("/", "layout");
}

export function revalidatePackagesPublic() {
  revalidatePublicTags(CACHE_TAGS.packages, CACHE_TAGS.nav, CACHE_TAGS.categories);
  revalidatePath("/", "layout");
  revalidatePath("/umrah-packages");
  revalidatePath("/3-star-umrah-packages");
  revalidatePath("/4-star-umrah-packages");
  revalidatePath("/5-star-umrah-packages");
  revalidatePath("/hajj-packages");
  revalidatePath("/categories", "layout");
}

export function revalidateBlogsPublic() {
  revalidatePublicTags(CACHE_TAGS.blogs);
  revalidatePath("/blogs");
  revalidatePath("/", "layout");
}

export function revalidateTestimonialsPublic() {
  revalidatePublicTags(CACHE_TAGS.testimonials);
  revalidatePath("/");
  revalidatePath("/pilgrim-reviews");
  revalidatePath("/customer-reviews");
}

export function revalidateVideoReviewsPublic() {
  revalidatePublicTags(CACHE_TAGS.videoReviews);
  revalidatePath("/");
  revalidatePath("/reviews");
  revalidatePath("/pilgrim-reviews");
  revalidatePath("/customer-video-reviews");
}

export function revalidateCategoriesPublic() {
  revalidatePublicTags(CACHE_TAGS.categories, CACHE_TAGS.nav, CACHE_TAGS.packages);
  revalidatePath("/", "layout");
}
