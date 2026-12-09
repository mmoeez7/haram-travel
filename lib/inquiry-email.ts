import "server-only";

import nodemailer from "nodemailer";
import { inquirySourceBadgeLabel } from "@/lib/package-inquiry";
import { runtimeEnv, smtpEnvDebug } from "@/lib/runtime-env";

export type InquiryEmailPayload = {
  name: string;
  email: string;
  phone: string;
  message?: string | null;
  source: string;
  pageUrl?: string | null;
  passengers?: string | number | null;
  season?: string | null;
  departure?: string | null;
  nights?: number | null;
  hotelTier?: string | null;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string) {
  return `<tr>
  <td style="padding:8px 12px;color:#666;font-size:13px;vertical-align:top;width:140px;">${escapeHtml(label)}</td>
  <td style="padding:8px 12px;color:#1a1a1a;font-size:14px;font-weight:500;">${escapeHtml(value)}</td>
</tr>`;
}

function buildBodies(payload: InquiryEmailPayload) {
  const sourceLabel = inquirySourceBadgeLabel(
    payload.source,
    payload.pageUrl,
    payload.message
  );
  const message = payload.message?.trim() || "—";
  const page = payload.pageUrl?.trim() || "—";
  const extras: Array<[string, string]> = [];
  if (payload.passengers != null && String(payload.passengers).trim()) {
    extras.push(["Passengers", String(payload.passengers)]);
  }
  if (payload.season) extras.push(["Season", payload.season]);
  if (payload.departure) extras.push(["Departure", payload.departure]);
  if (payload.nights != null) extras.push(["Nights", String(payload.nights)]);
  if (payload.hotelTier) extras.push(["Hotel", payload.hotelTier]);

  const text = [
    `New inquiry from ${payload.name}`,
    "",
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    `Email: ${payload.email}`,
    `Message: ${message}`,
    `Source: ${sourceLabel}`,
    `Page: ${page}`,
    ...(extras.length
      ? ["", ...extras.map(([label, value]) => `${label}: ${value}`)]
      : []),
  ].join("\n");

  const html = `<!DOCTYPE html>
<html><body style="font-family:Arial,sans-serif;background:#f7f4ef;padding:24px;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #eadfce;">
    <div style="background:#1a1a1a;color:#fff;padding:16px 20px;">
      <p style="margin:0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#c5a038;">Haram Travel</p>
      <h1 style="margin:6px 0 0;font-size:20px;">New inquiry from ${escapeHtml(payload.name)}</h1>
    </div>
    <table style="width:100%;border-collapse:collapse;">
      ${row("Name", payload.name)}
      ${row("Phone", payload.phone)}
      ${row("Email", payload.email)}
      ${row("Message", message)}
      ${row("Source", sourceLabel)}
      ${row("Page", page)}
      ${extras.map(([label, value]) => row(label, value)).join("")}
    </table>
  </div>
</body></html>`;

  return { text, html };
}

export function getSmtpConfig() {
  const host = runtimeEnv("SMTP_HOST");
  const user = runtimeEnv("SMTP_USER");
  // Gmail App Passwords are often copied with spaces — strip them.
  const pass = runtimeEnv("SMTP_PASS")?.replace(/\s+/g, "");
  if (!host || !user || !pass) return null;

  const port = Number(runtimeEnv("SMTP_PORT") || 465);
  const secureRaw = runtimeEnv("SMTP_SECURE");
  const secure =
    secureRaw === "true" || secureRaw === "1" || port === 465;

  return { host, port, secure, user, pass };
}

export function getInquiryNotifyAddresses(smtpUser: string) {
  const rawFrom = runtimeEnv("INQUIRY_NOTIFY_FROM");
  let from = `Haram Travel <${smtpUser}>`;
  if (rawFrom) {
    // Accept bare email or already-formatted "Name <email>"
    from = rawFrom.includes("<")
      ? rawFrom
      : rawFrom.includes("@")
        ? `Haram Travel <${rawFrom}>`
        : `Haram Travel <${smtpUser}>`;
  }
  const to = runtimeEnv("INQUIRY_NOTIFY_TO") || "enquiriesharamtravel@gmail.com";
  return { from, to };
}

export type InquiryEmailResult = {
  sent: boolean;
  error?: string;
};

/**
 * Best-effort notify via SMTP + Nodemailer.
 * Delivers to INQUIRY_NOTIFY_TO (default: enquiriesharamtravel@gmail.com).
 * Never throws — inquiry DB save must still succeed.
 */
export async function sendInquiryNotificationEmail(
  payload: InquiryEmailPayload
): Promise<InquiryEmailResult> {
  const smtp = getSmtpConfig();
  if (!smtp) {
    const debug = smtpEnvDebug();
    console.warn(
      "[inquiry-email] SMTP_HOST/SMTP_USER/SMTP_PASS not set; skipping notification email.",
      debug
    );
    const missing = (
      [
        ["SMTP_HOST", debug.SMTP_HOST],
        ["SMTP_USER", debug.SMTP_USER],
        ["SMTP_PASS", debug.SMTP_PASS],
      ] as const
    )
      .filter(([, ok]) => !ok)
      .map(([k]) => k);
    return {
      sent: false,
      error: `SMTP env missing (${missing.join(", ") || "unknown"}); cwd=${debug.cwd}; envFile=${debug.envFile ?? "not found"}`,
    };
  }

  const { from, to } = getInquiryNotifyAddresses(smtp.user);
  const { text, html } = buildBodies(payload);

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    await transporter.sendMail({
      from,
      to,
      replyTo: payload.email,
      subject: `New inquiry from ${payload.name}`,
      text,
      html,
    });
    return { sent: true };
  } catch (err) {
    const e = err as {
      code?: string;
      responseCode?: number;
      response?: string;
      message?: string;
    };
    console.error("[inquiry-email] Failed to send notification:", {
      code: e.code,
      responseCode: e.responseCode,
      response: e.response,
      message: e.message,
      host: smtp.host,
      port: smtp.port,
      user: smtp.user,
      to,
    });
    return {
      sent: false,
      error: e.message || e.code || "SMTP send failed",
    };
  }
}
