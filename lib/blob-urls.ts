/** Shared (client-safe) helpers for recognizing Vercel Blob URLs. */

const ALLOWED_FOLDERS = new Set(["packages", "hotels", "categories", "blogs"]);

export function isVercelBlobUrl(url: string) {
  try {
    const host = new URL(url).hostname;
    return (
      host.endsWith(".public.blob.vercel-storage.com") ||
      host.endsWith(".blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

/**
 * Only allow deletes under known upload folders for this app.
 * Vercel Blob pathnames look like: /<optional-store-prefix>/<folder>/<file>
 */
export function isAllowedAppBlobUrl(url: string) {
  if (!isVercelBlobUrl(url)) return false;
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    // folder is usually the first or second segment
    if (parts.some((part) => ALLOWED_FOLDERS.has(part))) {
      const folderIndex = parts.findIndex((part) => ALLOWED_FOLDERS.has(part));
      // require a filename after the folder segment
      return folderIndex >= 0 && folderIndex < parts.length - 1;
    }
    return false;
  } catch {
    return false;
  }
}
