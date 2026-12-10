-- CreateTable
CREATE TABLE "site_pages" (
    "id" TEXT NOT NULL,
    "meta_title" TEXT,
    "meta_description" TEXT,
    "content" JSONB NOT NULL DEFAULT '{}',
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_pages_pkey" PRIMARY KEY ("id")
);
