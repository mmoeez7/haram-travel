import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ADMIN_INQUIRY_ROLES, requireAdminApi } from "@/lib/admin-api-auth";
import {
  buildPaginationMeta,
  parseAdminPage,
  parseAdminPageSize,
} from "@/lib/admin-pagination";
import {
  effectiveInquiryPageUrl,
  inquiryPageLabel,
  inquiryPageUrlFilter,
  isHomePath,
  isMonthPagePath,
} from "@/lib/package-inquiry";

function dateRange(preset: string | null): Prisma.DateTimeFilter | undefined {
  if (!preset || preset === "all") return undefined;

  const now = new Date();
  const start = new Date(now);

  if (preset === "today") {
    start.setHours(0, 0, 0, 0);
    return { gte: start };
  }

  if (preset === "7d") {
    start.setDate(start.getDate() - 7);
    return { gte: start };
  }

  if (preset === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    return { gte: start };
  }

  return undefined;
}

function isPackageDetailHero(source: string, pageUrl: string | null) {
  return source === "HERO" && !isHomePath(pageUrl);
}

function groupFilter(
  group: string | undefined
): Prisma.PackageInquiryWhereInput | null {
  if (group === "month") {
    return {
      OR: [
        { pageUrl: { contains: "january", mode: "insensitive" } },
        { pageUrl: { contains: "february", mode: "insensitive" } },
        { pageUrl: { contains: "easter", mode: "insensitive" } },
        { pageUrl: { contains: "ramadan", mode: "insensitive" } },
        { pageUrl: { contains: "september", mode: "insensitive" } },
        { pageUrl: { contains: "october", mode: "insensitive" } },
        { pageUrl: { contains: "november", mode: "insensitive" } },
        { pageUrl: { contains: "december", mode: "insensitive" } },
      ],
    };
  }
  if (group === "home_hero") {
    return {
      source: "HERO",
      OR: [{ pageUrl: "/" }, { pageUrl: "" }, { pageUrl: null }],
    };
  }
  if (group === "popup") {
    return { source: "POPUP" };
  }
  if (group === "package_contact") {
    return {
      OR: [
        { source: "HOME_MATCHER" },
        { source: "CONTACT" },
        {
          AND: [
            { source: "HERO" },
            { pageUrl: { not: null } },
            { NOT: { pageUrl: { in: ["/", ""] } } },
          ],
        },
      ],
    };
  }
  return null;
}

export async function GET(request: Request) {
  const { error } = await requireAdminApi({ roles: ADMIN_INQUIRY_ROLES });
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim();
  const source = searchParams.get("source")?.trim();
  const pageUrl = searchParams.get("pageUrl")?.trim();
  const group = searchParams.get("group")?.trim();
  const date = searchParams.get("date")?.trim() || "all";
  const q = searchParams.get("q")?.trim();
  const page = parseAdminPage(searchParams);
  const pageSize = parseAdminPageSize(searchParams);

  const createdAt = dateRange(date);

  const baseWhere: Prisma.PackageInquiryWhereInput = {
    deletedAt: null,
    ...(createdAt ? { createdAt } : {}),
  };

  const andParts: Prisma.PackageInquiryWhereInput[] = [];

  if (status) andParts.push({ status });
  if (source) andParts.push({ source });
  if (pageUrl) {
    const pageFilter = inquiryPageUrlFilter(pageUrl);
    if (pageFilter) andParts.push(pageFilter);
  }
  if (q) {
    andParts.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { message: { contains: q, mode: "insensitive" } },
        { pageUrl: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  const grouped = groupFilter(group);
  if (grouped) andParts.push(grouped);

  const tableWhere: Prisma.PackageInquiryWhereInput = {
    ...baseWhere,
    ...(andParts.length ? { AND: andParts } : {}),
  };

  const summaryRows = await prisma.packageInquiry.findMany({
    where: baseWhere,
    select: { source: true, pageUrl: true, message: true },
  });

  let monthPages = 0;
  let homeHero = 0;
  let popupForm = 0;
  let packageContact = 0;
  const pageCounts = new Map<string, number>();

  for (const row of summaryRows) {
    const path = effectiveInquiryPageUrl(
      row.source,
      row.pageUrl,
      row.message
    );
    if (isMonthPagePath(path)) monthPages += 1;
    if (row.source === "HERO" && isHomePath(row.pageUrl)) homeHero += 1;
    if (row.source === "POPUP") popupForm += 1;
    if (
      row.source === "HOME_MATCHER" ||
      row.source === "CONTACT" ||
      isPackageDetailHero(row.source, row.pageUrl)
    ) {
      packageContact += 1;
    }
    if (path) {
      pageCounts.set(path, (pageCounts.get(path) || 0) + 1);
    }
  }

  const topPages = [...pageCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, count]) => ({
      pageUrl: path,
      count,
      label: inquiryPageLabel(path),
    }));

  const summary = {
    total: summaryRows.length,
    monthPages,
    homeHero,
    popupForm,
    packageContact,
  };

  if (page === null) {
    const inquiries = await prisma.packageInquiry.findMany({
      where: tableWhere,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ inquiries, summary, topPages });
  }

  const total = await prisma.packageInquiry.count({ where: tableWhere });
  const pagination = buildPaginationMeta(total, page, pageSize);
  const inquiries = await prisma.packageInquiry.findMany({
    where: tableWhere,
    orderBy: { createdAt: "desc" },
    skip: (pagination.page - 1) * pagination.pageSize,
    take: pagination.pageSize,
  });

  return NextResponse.json({ inquiries, pagination, summary, topPages });
}
