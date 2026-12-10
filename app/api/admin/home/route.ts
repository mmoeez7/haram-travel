import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  ADMIN_WRITE_ROLES,
  jsonError,
  parseJsonBody,
  requireAdminApi,
} from "@/lib/admin-api-auth";
import { writeAuditLog } from "@/lib/admin";
import { sanitizeSeoHtml } from "@/lib/sanitize-html";
import {
  DEFAULT_HOME_CONTENT,
  getHomeContent,
  homeContentToDbPayload,
  type HomeContent,
} from "@/lib/home-content";

export async function GET() {
  const { error } = await requireAdminApi({ roles: ADMIN_WRITE_ROLES });
  if (error) return error;

  const content = await getHomeContent();
  return NextResponse.json({ content });
}

export async function PUT(request: Request) {
  const { session, error } = await requireAdminApi({ roles: ADMIN_WRITE_ROLES });
  if (error || !session) return error;

  const parsedBody = await parseJsonBody(request);
  if (!parsedBody.ok) return parsedBody.error;

  const body = parsedBody.body as { content?: HomeContent };
  if (!body.content || typeof body.content !== "object") {
    return jsonError("Invalid home content");
  }

  const incoming = body.content;
  const content: HomeContent = {
    ...DEFAULT_HOME_CONTENT,
    ...incoming,
    hero: { ...DEFAULT_HOME_CONTENT.hero, ...incoming.hero },
    featured: { ...DEFAULT_HOME_CONTENT.featured, ...incoming.featured },
    whyUs: {
      ...DEFAULT_HOME_CONTENT.whyUs,
      ...incoming.whyUs,
      items: Array.isArray(incoming.whyUs?.items)
        ? incoming.whyUs.items
        : DEFAULT_HOME_CONTENT.whyUs.items,
    },
    steps: {
      ...DEFAULT_HOME_CONTENT.steps,
      ...incoming.steps,
      items: Array.isArray(incoming.steps?.items)
        ? incoming.steps.items
        : DEFAULT_HOME_CONTENT.steps.items,
    },
    faq: {
      ...DEFAULT_HOME_CONTENT.faq,
      ...incoming.faq,
      items: Array.isArray(incoming.faq?.items)
        ? incoming.faq.items
        : DEFAULT_HOME_CONTENT.faq.items,
    },
    seoHtml: sanitizeSeoHtml(incoming.seoHtml || "") || DEFAULT_HOME_CONTENT.seoHtml,
    metaTitle: String(incoming.metaTitle || DEFAULT_HOME_CONTENT.metaTitle).trim(),
    metaDescription: String(
      incoming.metaDescription || DEFAULT_HOME_CONTENT.metaDescription
    ).trim(),
  };

  if (content.hero.titleBefore.trim().length < 2) {
    return jsonError("Hero title is required");
  }

  const payload = homeContentToDbPayload(content);
  const page = await prisma.sitePage.upsert({
    where: { id: "home" },
    create: {
      id: "home",
      metaTitle: payload.metaTitle,
      metaDescription: payload.metaDescription,
      content: payload.content,
    },
    update: {
      metaTitle: payload.metaTitle,
      metaDescription: payload.metaDescription,
      content: payload.content,
    },
  });

  await writeAuditLog({
    adminUserId: session.user.id,
    action: "update",
    entityType: "site_page",
    entityId: "home",
    metadata: { id: page.id },
  });

  revalidatePath("/");
  return NextResponse.json({ ok: true, content });
}
