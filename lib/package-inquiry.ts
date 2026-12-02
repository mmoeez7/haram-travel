/** Ramadan VIP label year — bump after May so the next season stays current. */
export function getRamadanSeasonYear(now = new Date()) {
  const year = now.getFullYear();
  return now.getMonth() >= 5 ? year + 1 : year;
}

export const INQUIRY_SEASONS = [
  { value: "winter", label: "Winter (Nov - Feb)" },
  { value: "ramadan", label: () => `Ramadan ${getRamadanSeasonYear()}` },
  { value: "spring", label: "Spring / Easter" },
  { value: "flexible", label: "Flexible Annual" },
] as const;

export const INQUIRY_DEPARTURES = [
  { value: "london", label: "London Airports" },
  { value: "manchester", label: "Manchester" },
  { value: "birmingham", label: "Birmingham" },
  { value: "scotland", label: "Scotland" },
] as const;

export const INQUIRY_NIGHTS = [7, 10, 12, 14] as const;

export const INQUIRY_HOTEL_TIERS = [
  { value: "clock_tower_5", label: "5★ Clock Tower" },
  { value: "footsteps_4", label: "4★ Footsteps (3-5m)" },
  { value: "shuttle_3", label: "3★ Shuttle Comfort" },
] as const;

export const INQUIRY_PASSENGERS = [
  { value: "1", label: "1 Pax" },
  { value: "2", label: "2 Pax" },
  { value: "3", label: "3 Pax" },
  { value: "4_plus", label: "4+ Pax" },
] as const;

export const INQUIRY_STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;

export type InquirySeason = (typeof INQUIRY_SEASONS)[number]["value"];
export type InquiryDeparture = (typeof INQUIRY_DEPARTURES)[number]["value"];
export type InquiryHotelTier = (typeof INQUIRY_HOTEL_TIERS)[number]["value"];
export type InquiryPassengers = (typeof INQUIRY_PASSENGERS)[number]["value"];
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export function seasonLabel(value: string | null | undefined) {
  if (!value) return "—";
  const option = INQUIRY_SEASONS.find((s) => s.value === value);
  if (!option) return value;
  return resolveSeasonOptionLabel(option);
}

export function departureLabel(value: string | null | undefined) {
  if (!value) return "—";
  return INQUIRY_DEPARTURES.find((d) => d.value === value)?.label ?? value;
}

export function hotelTierLabel(value: string | null | undefined) {
  if (!value) return "—";
  return INQUIRY_HOTEL_TIERS.find((h) => h.value === value)?.label ?? value;
}

export function passengersLabel(value: string | null | undefined) {
  if (!value) return "—";
  return INQUIRY_PASSENGERS.find((p) => p.value === value)?.label ?? value;
}

export function inquirySourceLabel(value: string | null | undefined) {
  if (value === "CONTACT") return "Contact";
  if (value === "HOME_MATCHER") return "Package Matcher";
  if (value === "HERO") return "Hero";
  if (value === "POPUP") return "Popup Modal";
  return value || "—";
}

/** Badge label for the Source & Page Link column. */
export function inquirySourceBadgeLabel(
  source: string | null | undefined,
  pageUrl: string | null | undefined,
  message?: string | null
) {
  if (source === "POPUP") return "Popup Modal";
  if (source === "CONTACT") return "Contact";
  if (source === "HOME_MATCHER") return "Package Matcher";
  if (source === "HERO") {
    const path = normalizeInquiryPageUrl(pageUrl);
    if (path && path !== "/") return "Package Inquiry";
    if ((message || "").trim().toLowerCase().startsWith("package:")) {
      return "Package Inquiry";
    }
    return "Home Hero";
  }
  return inquirySourceLabel(source);
}

/** Store/compare as a site path only (`/slug/`), never a full domain URL. */
export function normalizeInquiryPageUrl(value: string | null | undefined) {
  const raw = (value || "").trim();
  if (!raw) return null;

  let path = raw;
  try {
    if (/^https?:\/\//i.test(raw)) {
      path = new URL(raw).pathname || "/";
    }
  } catch {
    path = raw;
  }

  path = path.split(/[?#]/)[0] || "/";
  if (!path.startsWith("/")) path = `/${path}`;
  path = path.replace(/\/{2,}/g, "/");

  if (path === "/" || path === "") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

/**
 * Page used for Top Pages + Source link.
 * Falls back when older rows have a null pageUrl.
 */
export function effectiveInquiryPageUrl(
  source: string | null | undefined,
  pageUrl: string | null | undefined,
  message?: string | null
) {
  const normalized = normalizeInquiryPageUrl(pageUrl);
  if (normalized) return normalized;

  if (source === "CONTACT") return "/contact/";
  if (source === "POPUP" || source === "HOME_MATCHER") return "/";
  if (source === "HERO") {
    // Package detail form without a saved path — don't pretend it's Homepage.
    if ((message || "").trim().toLowerCase().startsWith("package:")) {
      return null;
    }
    return "/";
  }
  return null;
}

export function isHomePath(pageUrl: string | null | undefined) {
  const path = normalizeInquiryPageUrl(pageUrl);
  return !path || path === "/";
}

export function isMonthPagePath(pageUrl: string | null | undefined) {
  const path = (normalizeInquiryPageUrl(pageUrl) || "").toLowerCase();
  return /(january|february|easter|ramadan|september|october|november|december)/.test(
    path
  );
}

/** Short label for Top Pages pills / Source page line. */
export function inquiryPageLabel(pageUrl: string | null | undefined) {
  const path = normalizeInquiryPageUrl(pageUrl) || "/";
  if (path === "/") return "Homepage";

  const slug = path.replace(/^\/+|\/+$/g, "");
  if (!slug) return "Homepage";

  const monthMatch = slug.match(
    /^(january|february|easter|ramadan|september|october|november|december)/i
  );
  if (monthMatch) {
    const month = monthMatch[1];
    const titled = month.charAt(0).toUpperCase() + month.slice(1).toLowerCase();
    if (/umrah-package/.test(slug) && !/nights/.test(slug)) {
      return `${titled} Umrah`;
    }
  }

  const starMatch = slug.match(/0?([345])-star/);
  const nightsMatch = slug.match(/(\d+)-nights?/);
  if (starMatch && nightsMatch) {
    const monthPrefix = monthMatch
      ? `${monthMatch[1].charAt(0).toUpperCase()}${monthMatch[1].slice(1).toLowerCase().slice(0, 2)} `
      : "";
    return `${monthPrefix}${starMatch[1]}-Star ${nightsMatch[1]}N`.trim();
  }

  if (slug.includes("contact")) return "Contact Page";
  if (slug === "umrah-packages") return "Umrah Packages";

  return slug
    .split("-")
    .slice(0, 4)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Filter that matches a page path, including null fallbacks for older rows. */
export function inquiryPageUrlFilter(pageUrl: string) {
  const normalized = normalizeInquiryPageUrl(pageUrl);
  if (!normalized) return null;

  if (normalized === "/") {
    return {
      OR: [
        { pageUrl: "/" },
        { pageUrl: "" },
        {
          AND: [
            { pageUrl: null },
            { source: { in: ["HERO", "POPUP", "HOME_MATCHER"] } },
          ],
        },
      ],
    };
  }

  const withSlash = normalized;
  const withoutSlash = normalized.replace(/\/$/, "") || "/";
  const contactFallback =
    withoutSlash === "/contact"
      ? [{ AND: [{ pageUrl: null }, { source: "CONTACT" as const }] }]
      : [];

  return {
    OR: [
      { pageUrl: withSlash },
      { pageUrl: withoutSlash },
      ...contactFallback,
    ],
  };
}

export function resolveSeasonOptionLabel(
  option: (typeof INQUIRY_SEASONS)[number]
) {
  return typeof option.label === "function" ? option.label() : option.label;
}
