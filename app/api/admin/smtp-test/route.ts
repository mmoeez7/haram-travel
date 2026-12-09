import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { ADMIN_SETTINGS_ROLES, requireAdminApi } from "@/lib/admin-api-auth";
import {
  getInquiryNotifyAddresses,
  getSmtpConfig,
} from "@/lib/inquiry-email";
import { runtimeEnv } from "@/lib/runtime-env";

/**
 * SUPER_ADMIN / ADMIN only — verifies SMTP + sends one test message.
 * Use this on live after setting cPanel env vars + restarting the Node app.
 */
export async function POST() {
  const { error } = await requireAdminApi({ roles: ADMIN_SETTINGS_ROLES });
  if (error) return error;

  const smtp = getSmtpConfig();
  if (!smtp) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "SMTP_HOST / SMTP_USER / SMTP_PASS missing in process env. Save cPanel env vars and Restart the Node.js app.",
        present: {
          SMTP_HOST: Boolean(runtimeEnv("SMTP_HOST")),
          SMTP_USER: Boolean(runtimeEnv("SMTP_USER")),
          SMTP_PASS: Boolean(runtimeEnv("SMTP_PASS")),
          SMTP_PORT: runtimeEnv("SMTP_PORT") ?? null,
          INQUIRY_NOTIFY_TO: runtimeEnv("INQUIRY_NOTIFY_TO") ?? null,
        },
      },
      { status: 400 }
    );
  }

  const { from, to } = getInquiryNotifyAddresses(smtp.user);

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
      connectionTimeout: 12_000,
      greetingTimeout: 12_000,
      socketTimeout: 20_000,
    });

    await transporter.verify();
    const info = await transporter.sendMail({
      from,
      to,
      subject: "Haram Travel SMTP test (live)",
      text: "SMTP is working. Inquiry emails can be delivered to this inbox.",
    });

    return NextResponse.json({
      ok: true,
      host: smtp.host,
      port: smtp.port,
      user: smtp.user,
      from,
      to,
      messageId: info.messageId,
    });
  } catch (err) {
    const e = err as {
      code?: string;
      responseCode?: number;
      response?: string;
      message?: string;
    };
    return NextResponse.json(
      {
        ok: false,
        error: e.message || "SMTP failed",
        code: e.code ?? null,
        responseCode: e.responseCode ?? null,
        response: e.response ?? null,
        host: smtp.host,
        port: smtp.port,
        user: smtp.user,
        to,
        hint:
          e.code === "ETIMEDOUT" || e.code === "ESOCKET" || e.code === "ECONNREFUSED"
            ? "Host may block outbound SMTP to Gmail. Prefer Namecheap mail.privateemail.com as SMTP_HOST and set INQUIRY_NOTIFY_TO to the Gmail inbox."
            : e.responseCode === 535
              ? "Auth failed — check SMTP_USER / App Password (no spaces)."
              : null,
      },
      { status: 502 }
    );
  }
}
