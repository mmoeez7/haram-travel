import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/admin-api-auth";
import {
  contactInquirySchema,
  heroInquirySchema,
  packageInquirySchema,
  popupInquirySchema,
} from "@/lib/admin-schemas";
import { checkRateLimit, clientIpFromRequest } from "@/lib/rate-limit";
import { normalizeInquiryPageUrl } from "@/lib/package-inquiry";
import { sendInquiryNotificationEmail } from "@/lib/inquiry-email";

const MAX_BODY_BYTES = 16_384;
const INQUIRY_LIMIT = 8;
const INQUIRY_WINDOW_MS = 15 * 60 * 1000;

function normalizePageUrl(value: string | undefined) {
  return normalizeInquiryPageUrl(value);
}

async function enforceEmailLimit(email: string) {
  const emailLimit = checkRateLimit(
    `inquiry-email:${email.toLowerCase()}`,
    5,
    INQUIRY_WINDOW_MS
  );
  if (!emailLimit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(emailLimit.retryAfterSec) },
      }
    );
  }
  return null;
}

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit(`inquiry:${ip}`, INQUIRY_LIMIT, INQUIRY_WINDOW_MS);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonError("Request body too large");
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return jsonError("Request body too large");
    }
    body = text ? JSON.parse(text) : null;
  } catch {
    return jsonError("Invalid request body");
  }

  const bodyType =
    typeof body === "object" && body !== null && "type" in body
      ? (body as { type?: string }).type
      : undefined;

  if (bodyType === "contact") {
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid inquiry");
    }

    const data = parsed.data;
    const limitedEmail = await enforceEmailLimit(data.email);
    if (limitedEmail) return limitedEmail;

    const pageUrl = normalizePageUrl(data.pageUrl);
    const message = data.message?.trim() || null;

    await prisma.packageInquiry.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        message,
        pageUrl,
        status: "NEW",
        source: "CONTACT",
      },
    });

    const email = await sendInquiryNotificationEmail({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      message,
      pageUrl,
      source: "CONTACT",
    });

    return NextResponse.json(
      { ok: true, emailSent: email.sent, emailError: email.error ?? null },
      { status: 201 }
    );
  }

  if (bodyType === "popup") {
    const parsed = popupInquirySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid inquiry");
    }

    const data = parsed.data;
    const limitedEmail = await enforceEmailLimit(data.email);
    if (limitedEmail) return limitedEmail;

    const pageUrl = normalizePageUrl(data.pageUrl);

    await prisma.packageInquiry.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        passengers: String(data.passengers),
        pageUrl,
        status: "NEW",
        source: "POPUP",
      },
    });

    const email = await sendInquiryNotificationEmail({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      passengers: data.passengers,
      pageUrl,
      source: "POPUP",
    });

    return NextResponse.json(
      { ok: true, emailSent: email.sent, emailError: email.error ?? null },
      { status: 201 }
    );
  }

  if (bodyType === "hero") {
    const parsed = heroInquirySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid inquiry");
    }

    const data = parsed.data;
    const limitedEmail = await enforceEmailLimit(data.email);
    if (limitedEmail) return limitedEmail;

    const pageUrl = normalizePageUrl(data.pageUrl);
    const message = data.packageTitle ? `Package: ${data.packageTitle}` : null;

    await prisma.packageInquiry.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        passengers: String(data.passengers),
        message,
        pageUrl,
        status: "NEW",
        source: "HERO",
      },
    });

    const email = await sendInquiryNotificationEmail({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      passengers: data.passengers,
      message,
      pageUrl,
      source: "HERO",
    });

    return NextResponse.json(
      { ok: true, emailSent: email.sent, emailError: email.error ?? null },
      { status: 201 }
    );
  }

  const parsed = packageInquirySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid inquiry");
  }

  const data = parsed.data;
  const limitedEmail = await enforceEmailLimit(data.email);
  if (limitedEmail) return limitedEmail;

  const pageUrl = normalizePageUrl(data.pageUrl);

  await prisma.packageInquiry.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      season: data.season,
      departure: data.departure,
      nights: data.nights,
      hotelTier: data.hotelTier,
      passengers: data.passengers,
      pageUrl,
      status: "NEW",
      source: "HOME_MATCHER",
    },
  });

  const email = await sendInquiryNotificationEmail({
    name: data.name,
    email: data.email.toLowerCase(),
    phone: data.phone,
    season: data.season,
    departure: data.departure,
    nights: data.nights,
    hotelTier: data.hotelTier,
    passengers: data.passengers,
    pageUrl,
    source: "HOME_MATCHER",
  });

  return NextResponse.json(
    { ok: true, emailSent: email.sent, emailError: email.error ?? null },
    { status: 201 }
  );
}
