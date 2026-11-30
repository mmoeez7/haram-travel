-- Soft-delete filter indexes for hot public/admin queries
CREATE INDEX IF NOT EXISTS "categories_deleted_at_published_sort_order_idx" ON "categories"("deleted_at", "published", "sort_order");
CREATE INDEX IF NOT EXISTS "hotels_deleted_at_published_sort_order_idx" ON "hotels"("deleted_at", "published", "sort_order");
CREATE INDEX IF NOT EXISTS "packages_deleted_at_published_sort_order_idx" ON "packages"("deleted_at", "published", "sort_order");
CREATE INDEX IF NOT EXISTS "package_inquiries_deleted_at_status_created_at_idx" ON "package_inquiries"("deleted_at", "status", "created_at");
CREATE INDEX IF NOT EXISTS "admin_users_deleted_at_is_active_idx" ON "admin_users"("deleted_at", "is_active");
