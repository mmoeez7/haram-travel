"use client";

import toast from "react-hot-toast";
import { ExternalLink, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import {
  ADMIN_PAGE_SIZE,
  type AdminPaginationMeta,
} from "@/lib/admin-pagination";
import { SITE } from "@/lib/constants";
import {
  departureLabel,
  effectiveInquiryPageUrl,
  hotelTierLabel,
  inquiryPageLabel,
  inquirySourceBadgeLabel,
  passengersLabel,
  seasonLabel,
} from "@/lib/package-inquiry";
import {
  AdminCard,
  AdminPageHeader,
  AdminTableSkeleton,
  adminDangerButtonClass,
  adminListCardClass,
  adminListPageClass,
  adminTableHeadClass,
  adminTableScrollClass,
} from "@/components/admin/admin-ui";
import { AdminAsyncButton } from "@/components/admin/AdminAsyncButton";
import { useAdminConfirm } from "@/components/admin/AdminConfirmDialog";
import { AdminPagination } from "@/components/admin/AdminPagination";

const filterControlClass =
  "h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-ink outline-none ring-gold transition focus:ring-2";

const filterSelectClass =
  "admin-select h-10 w-full rounded-xl border border-border px-3.5 text-sm text-ink outline-none ring-gold transition focus:ring-2";

type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  season: string | null;
  departure: string | null;
  nights: number | null;
  hotelTier: string | null;
  passengers: string | null;
  message: string | null;
  pageUrl: string | null;
  source: string;
  status: string;
  createdAt: string;
};

type Summary = {
  total: number;
  monthPages: number;
  homeHero: number;
  popupForm: number;
  packageContact: number;
};

type TopPage = {
  pageUrl: string;
  count: number;
  label: string;
};

const emptyMeta: AdminPaginationMeta = {
  page: 1,
  pageSize: ADMIN_PAGE_SIZE,
  total: 0,
  totalPages: 1,
};

const emptySummary: Summary = {
  total: 0,
  monthPages: 0,
  homeHero: 0,
  popupForm: 0,
  packageContact: 0,
};

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function absolutePageUrl(pagePath: string) {
  if (pagePath.startsWith("http")) return pagePath;
  return `${SITE.url}${pagePath.startsWith("/") ? pagePath : `/${pagePath}`}`;
}

function badgeClass(
  source: string,
  pageUrl: string | null,
  message?: string | null
) {
  const label = inquirySourceBadgeLabel(source, pageUrl, message);
  if (label === "Popup Modal") {
    return "bg-gold-dark/15 text-gold-dark";
  }
  if (label === "Home Hero") {
    return "bg-forest/15 text-forest";
  }
  if (label === "Contact") {
    return "bg-sky-50 text-sky-800";
  }
  if (label === "Package Matcher") {
    return "bg-amber-50 text-amber-800";
  }
  return "bg-gold/20 text-gold-dark";
}

function detailsFor(row: InquiryRow) {
  if (row.source === "CONTACT") return "—";
  if (row.source === "HERO" || row.source === "POPUP") {
    return row.passengers ? `${row.passengers} passengers` : "—";
  }
  return [
    seasonLabel(row.season),
    departureLabel(row.departure),
    [
      row.nights != null ? `${row.nights} nights` : null,
      hotelTierLabel(row.hotelTier),
      passengersLabel(row.passengers),
    ]
      .filter(Boolean)
      .join(" · "),
  ]
    .filter((part) => part && part !== "—")
    .join(" · ") || "—";
}

export function AdminInquiriesClient() {
  const confirm = useAdminConfirm();
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [pagination, setPagination] = useState<AdminPaginationMeta>(emptyMeta);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [topPages, setTopPages] = useState<TopPage[]>([]);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [source, setSource] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [group, setGroup] = useState("");
  const [date, setDate] = useState("all");
  const [loading, setLoading] = useState(true);

  async function load(
    nextQ = q,
    nextSource = source,
    nextPageUrl = pageUrl,
    nextGroup = group,
    nextDate = date,
    nextPage = page
  ) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", String(ADMIN_PAGE_SIZE));
      if (nextQ) params.set("q", nextQ);
      if (nextSource) params.set("source", nextSource);
      if (nextPageUrl) params.set("pageUrl", nextPageUrl);
      if (nextGroup) params.set("group", nextGroup);
      if (nextDate && nextDate !== "all") params.set("date", nextDate);

      const data = await adminFetch<{
        inquiries: InquiryRow[];
        pagination: AdminPaginationMeta;
        summary?: Summary;
        topPages?: TopPage[];
      }>(`/api/admin/inquiries?${params.toString()}`);

      setInquiries(data.inquiries);
      setPagination(data.pagination ?? emptyMeta);
      setSummary(data.summary ?? emptySummary);
      setTopPages(data.topPages ?? []);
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
      title: "Delete inquiry",
      message: "Delete this inquiry? This cannot be undone.",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    await adminFetch(`/api/admin/inquiries/${id}`, { method: "DELETE" });
    toast.success("Inquiry deleted");
    const nextPage = inquiries.length === 1 && page > 1 ? page - 1 : page;
    setPage(nextPage);
    await load(q, source, pageUrl, group, date, nextPage);
  }

  function resetFilters() {
    setQ("");
    setSource("");
    setPageUrl("");
    setGroup("");
    setDate("all");
    setPage(1);
    void load("", "", "", "", "all", 1);
  }

  function applyGroup(nextGroup: string) {
    const value = group === nextGroup ? "" : nextGroup;
    setGroup(value);
    setSource("");
    setPageUrl("");
    setPage(1);
    void load(q, "", "", value, date, 1);
  }

  function applyTopPage(path: string) {
    const next = pageUrl === path ? "" : path;
    setPageUrl(next);
    setGroup("");
    setSource("");
    setPage(1);
    void load(q, "", next, "", date, 1);
  }

  const cards = [
    {
      key: "total",
      label: "Total Leads",
      value: summary.total,
      hint: "All sources",
      active: !group && !pageUrl && !source,
      featured: true,
      onClick: () => {
        setGroup("");
        setSource("");
        setPageUrl("");
        setPage(1);
        void load(q, "", "", "", date, 1);
      },
    },
    {
      key: "month",
      label: "Month Pages",
      value: summary.monthPages,
      hint: "Jan / Oct / Dec",
      active: group === "month",
      featured: false,
      onClick: () => applyGroup("month"),
    },
    {
      key: "home_hero",
      label: "Home Hero",
      value: summary.homeHero,
      hint: "Homepage form",
      active: group === "home_hero",
      featured: false,
      onClick: () => applyGroup("home_hero"),
    },
    {
      key: "popup",
      label: "Popup Form",
      value: summary.popupForm,
      hint: "Modal leads",
      active: group === "popup",
      featured: false,
      onClick: () => applyGroup("popup"),
    },
    {
      key: "package_contact",
      label: "Package / Contact",
      value: summary.packageContact,
      hint: "Direct inquiries",
      active: group === "package_contact",
      featured: false,
      onClick: () => applyGroup("package_contact"),
    },
  ] as const;

  return (
    <div className={adminListPageClass}>
      <AdminPageHeader
        className="mb-3 shrink-0"
        title="Inquiries"
        actions={
          <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Date:
            <select
              value={date}
              onChange={(e) => {
                const nextDate = e.target.value;
                setDate(nextDate);
                setPage(1);
                void load(q, source, pageUrl, group, nextDate, 1);
              }}
              className={`${filterSelectClass} min-w-[140px] normal-case tracking-normal`}
              aria-label="Filter by date"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="month">This month</option>
            </select>
          </label>
        }
      />

      <div className="admin-enter admin-enter-delay-1 mb-2 grid shrink-0 gap-1.5 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={card.onClick}
            className={`rounded-lg border px-2.5 py-1.5 text-left shadow-sm transition hover:-translate-y-0.5 ${
              card.featured
                ? "border-charcoal bg-charcoal text-white hover:border-charcoal"
                : card.active
                  ? "border-gold bg-gold/10"
                  : "border-border bg-white hover:border-gold/40"
            }`}
          >
            <p
              className={`text-[9px] font-semibold uppercase tracking-[0.12em] ${
                card.featured ? "text-gold-soft" : "text-muted"
              }`}
            >
              {card.label}
            </p>
            <p
              className={`mt-0.5 font-display text-xl font-semibold leading-none ${
                card.featured ? "text-white" : "text-charcoal"
              }`}
            >
              {card.value}
            </p>
            <p
              className={`mt-0.5 text-[10px] leading-tight ${
                card.featured ? "text-white/70" : "text-muted"
              }`}
            >
              {card.hint}
            </p>
          </button>
        ))}
      </div>

      <div className="admin-enter admin-enter-delay-1 mb-3 shrink-0 rounded-xl border border-border bg-white px-3 py-2 shadow-sm">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
          Top Pages:
        </p>
        {topPages.length ? (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {topPages.map((item) => {
              const active = pageUrl === item.pageUrl;
              return (
                <button
                  key={item.pageUrl}
                  type="button"
                  onClick={() => applyTopPage(item.pageUrl)}
                  title={item.pageUrl}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-gold bg-gold/15 text-gold-dark"
                      : "border-border bg-ivory text-charcoal hover:border-gold/50"
                  }`}
                >
                  {item.label}{" "}
                  <span className={active ? "text-gold-dark" : "text-muted"}>
                    ({item.count})
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2.5 text-xs text-muted">
            Top pages appear once inquiries are linked to a page path.
          </p>
        )}
        <button
          type="button"
          onClick={resetFilters}
          className="mt-3 text-xs font-semibold text-gold-dark hover:underline"
        >
          Reset Filters
        </button>
      </div>

      <form
        className="admin-enter admin-enter-delay-1 mb-4 flex shrink-0 flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          void load(q, source, pageUrl, group, date, 1);
        }}
      >
        <label className="relative block min-w-[240px] max-w-xl flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone, or page URL..."
            className={`${filterControlClass} pl-9`}
          />
        </label>
        <select
          value={source}
          onChange={(e) => {
            const nextSource = e.target.value;
            setSource(nextSource);
            setGroup("");
            setPage(1);
            void load(q, nextSource, pageUrl, "", date, 1);
          }}
          className={`${filterSelectClass} max-w-[180px]`}
          aria-label="Filter by source"
        >
          <option value="">All form sources</option>
          <option value="HERO">Home Hero / Package</option>
          <option value="POPUP">Popup Modal</option>
          <option value="HOME_MATCHER">Package Matcher</option>
          <option value="CONTACT">Contact</option>
        </select>
        <button
          type="submit"
          className="h-10 rounded-xl bg-charcoal px-4 text-sm font-semibold text-white transition hover:bg-ink"
        >
          Search
        </button>
      </form>

      <AdminCard className={`admin-enter admin-enter-delay-2 ${adminListCardClass}`}>
        {loading ? (
          <AdminTableSkeleton rows={6} cols={6} />
        ) : inquiries.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-muted">
            No inquiries yet.
          </p>
        ) : (
          <>
            <div className={adminTableScrollClass}>
              <table className="min-w-full text-left text-sm">
                <thead className={adminTableHeadClass}>
                  <tr>
                    <th className="px-2 py-2">Date</th>
                    <th className="px-2 py-2">Source &amp; Page Link</th>
                    <th className="px-2 py-2">Client</th>
                    <th className="px-2 py-2">Details</th>
                    <th className="px-2 py-2">Message</th>
                    <th className="px-2 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((row) => {
                    const badge = inquirySourceBadgeLabel(
                      row.source,
                      row.pageUrl,
                      row.message
                    );
                    const pagePath = effectiveInquiryPageUrl(
                      row.source,
                      row.pageUrl,
                      row.message
                    );
                    const pageName = pagePath
                      ? inquiryPageLabel(pagePath)
                      : null;
                    const href = pagePath ? absolutePageUrl(pagePath) : null;
                    return (
                      <tr
                        key={row.id}
                        className="border-b border-border/60"
                      >
                        <td className="whitespace-nowrap px-2 py-2 text-xs text-muted">
                          {formatDate(row.createdAt)}
                        </td>
                        <td className="px-2 py-2">
                          <div className="flex flex-col gap-0.5">
                            <span
                              className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none ${badgeClass(
                                row.source,
                                row.pageUrl,
                                row.message
                              )}`}
                            >
                              {badge}
                            </span>
                            {href && pagePath && pageName ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex max-w-[280px] flex-col gap-0.5 text-gold-dark hover:underline"
                                title={pagePath}
                              >
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold leading-tight">
                                  <span className="truncate">{pageName}</span>
                                  <ExternalLink
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden
                                  />
                                </span>
                                <span className="truncate text-[10px] font-medium text-muted">
                                  {pagePath}
                                </span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-muted">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-2 py-2">
                          <p className="font-semibold leading-tight text-charcoal">
                            {row.name}
                          </p>
                          <p className="text-xs leading-tight text-muted">
                            {row.phone}
                          </p>
                          <p className="text-xs leading-tight text-muted">
                            {row.email}
                          </p>
                        </td>
                        <td className="px-2 py-2 text-xs text-muted">
                          {detailsFor(row)}
                        </td>
                        <td className="max-w-xs px-2 py-2 text-xs text-muted">
                          {row.message ? (
                            <p className="line-clamp-2" title={row.message}>
                              {row.message}
                            </p>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-2 py-2">
                          <div className="flex justify-center">
                            <AdminAsyncButton
                              onClick={() => remove(row.id)}
                              pendingLabel="Deleting…"
                              idleIcon={<Trash2 className="h-3.5 w-3.5" />}
                              className={adminDangerButtonClass}
                              aria-label={`Delete inquiry from ${row.name}`}
                              title="Delete"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="shrink-0">
              <AdminPagination
                meta={pagination}
                disabled={loading}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  void load(q, source, pageUrl, group, date, nextPage);
                }}
              />
            </div>
          </>
        )}
      </AdminCard>
    </div>
  );
}
