"use client";

import toast from "react-hot-toast";
import Link from "next/link";
import { Copy, Pencil, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import {
  ADMIN_PAGE_SIZE,
  type AdminPaginationMeta,
} from "@/lib/admin-pagination";
import {
  AdminCard,
  AdminPageHeader,
  AdminTableSkeleton,
  adminDangerButtonClass,
  adminDuplicateButtonClass,
  adminEditLinkClass,
  adminListCardClass,
  adminListPageClass,
  adminStatusDraftClass,
  adminStatusPublishedClass,
  adminTableHeadClass,
  adminTableScrollClass,
  adminTitleLinkClass,
} from "@/components/admin/admin-ui";
import { AdminLoadingLink } from "@/components/admin/AdminLoadingLink";
import { AdminAsyncButton } from "@/components/admin/AdminAsyncButton";
import { useAdminConfirm } from "@/components/admin/AdminConfirmDialog";
import { AdminPagination } from "@/components/admin/AdminPagination";

const filterControlClass =
  "h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-ink outline-none ring-gold transition focus:ring-2";

const filterSelectClass =
  "admin-select h-10 w-full rounded-xl border border-border px-3.5 text-sm text-ink outline-none ring-gold transition focus:ring-2";

type PackageRow = {
  id: string;
  title: string;
  subtitle: string;
  journeyType: string;
  stars: number;
  priceFrom: string | number;
  published: boolean;
  categories?: Array<{
    category: {
      id: string;
      name: string;
      slug: string;
      parent: { id: string; name: string; slug: string } | null;
    };
  }>;
};

function packageCategoryLabel(pkg: PackageRow) {
  const linked = pkg.categories?.[0]?.category;
  if (!linked) return "—";
  return linked.parent?.name
    ? `${linked.parent.name} › ${linked.name}`
    : linked.name;
}

const emptyMeta: AdminPaginationMeta = {
  page: 1,
  pageSize: ADMIN_PAGE_SIZE,
  total: 0,
  totalPages: 1,
};

export function AdminPackagesClient() {
  const confirm = useAdminConfirm();
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [pagination, setPagination] = useState<AdminPaginationMeta>(emptyMeta);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(nextQ = q, nextStatus = status, nextPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", String(ADMIN_PAGE_SIZE));
      if (nextQ) params.set("q", nextQ);
      if (nextStatus) params.set("status", nextStatus);
      const data = await adminFetch<{
        packages: PackageRow[];
        pagination: AdminPaginationMeta;
      }>(`/api/admin/packages?${params.toString()}`);
      setPackages(data.packages);
      setPagination(data.pagination ?? emptyMeta);
      setPage(data.pagination?.page ?? nextPage);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function remove(id: string) {
    const ok = await confirm({
      title: "Delete package",
      message: "Delete this package? This cannot be undone.",
    });
    if (!ok) return;
    await adminFetch(`/api/admin/packages/${id}`, { method: "DELETE" });
    toast.success("Package deleted");
    const nextPage =
      packages.length === 1 && page > 1 ? page - 1 : page;
    setPage(nextPage);
    await load(q, status, nextPage);
  }

  async function duplicate(id: string) {
    try {
      await adminFetch(`/api/admin/packages/${id}/duplicate`, {
        method: "POST",
      });
      toast.success("Package duplicated");
      setPage(1);
      await load(q, status, 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Duplicate failed");
    }
  }

  return (
    <div className={adminListPageClass}>
      <AdminPageHeader
        className="shrink-0"
        title="Packages"
        description="Create and publish Umrah and Hajj packages."
      />

      <form
        className="admin-enter admin-enter-delay-1 mb-4 flex shrink-0 flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          void load(q, status, 1);
        }}
      >
        <label className="relative block min-w-[220px] max-w-xs flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search packages"
            className={`${filterControlClass} pl-9`}
          />
        </label>
        <select
          value={status}
          onChange={(e) => {
            const nextStatus = e.target.value;
            setStatus(nextStatus);
            setPage(1);
            void load(q, nextStatus, 1);
          }}
          className={`${filterSelectClass} max-w-[180px]`}
          aria-label="Filter by status"
        >
          <option value="">All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <div className="ml-auto">
          <AdminLoadingLink href="/admin/packages/new" pendingLabel="Opening…">
            Add package
          </AdminLoadingLink>
        </div>
      </form>

      <AdminCard className={`admin-enter admin-enter-delay-2 ${adminListCardClass}`}>
        {loading ? (
          <AdminTableSkeleton rows={7} cols={7} />
        ) : (
          <>
            <div className={adminTableScrollClass}>
              <table className="min-w-full text-left text-sm">
                <thead className={adminTableHeadClass}>
                  <tr>
                    <th className="px-2 py-2">Subtitle</th>
                    <th className="px-2 py-2">Category</th>
                    <th className="px-2 py-2">Type</th>
                    <th className="px-2 py-2">Stars</th>
                    <th className="px-2 py-2">Price</th>
                    <th className="px-2 py-2">Status</th>
                    <th className="px-2 py-2 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg) => (
                    <tr key={pkg.id} className="border-b border-border/60">
                      <td className="px-2 py-3">
                        <Link
                          href={`/admin/packages/${pkg.id}/view`}
                          className={adminTitleLinkClass}
                        >
                          {pkg.subtitle}
                        </Link>
                      </td>
                      <td className="px-2 py-3 text-muted">
                        {packageCategoryLabel(pkg)}
                      </td>
                      <td className="px-2 py-3">{pkg.journeyType}</td>
                      <td className="px-2 py-3">{pkg.stars}★</td>
                      <td className="px-2 py-3">
                        £{Number(pkg.priceFrom).toLocaleString()}
                      </td>
                      <td className="px-2 py-3">
                        <span
                          className={
                            pkg.published
                              ? adminStatusPublishedClass
                              : adminStatusDraftClass
                          }
                        >
                          {pkg.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`/admin/packages/${pkg.id}`}
                            className={adminEditLinkClass}
                            aria-label={`Edit ${pkg.title}`}
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden />
                          </Link>
                          <AdminAsyncButton
                            onClick={() => duplicate(pkg.id)}
                            pendingLabel="Copying…"
                            idleIcon={<Copy className="h-3.5 w-3.5" />}
                            className={adminDuplicateButtonClass}
                            aria-label={`Duplicate ${pkg.title}`}
                            title="Copy"
                          />
                          <AdminAsyncButton
                            onClick={() => remove(pkg.id)}
                            pendingLabel="Deleting…"
                            idleIcon={<Trash2 className="h-3.5 w-3.5" />}
                            className={adminDangerButtonClass}
                            aria-label={`Delete ${pkg.title}`}
                            title="Delete"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="shrink-0">
              <AdminPagination
                meta={pagination}
                disabled={loading}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  void load(q, status, nextPage);
                }}
              />
            </div>
          </>
        )}
      </AdminCard>
    </div>
  );
}
