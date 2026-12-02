-- AlterTable
ALTER TABLE "package_inquiries" ADD COLUMN IF NOT EXISTS "page_url" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "package_inquiries_page_url_created_at_idx" ON "package_inquiries"("page_url", "created_at");
