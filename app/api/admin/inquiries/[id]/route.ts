import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  ADMIN_DELETE_ROLES,
  requireAdminApi,
  jsonError,
  parseJsonBody,
} from "@/lib/admin-api-auth";
import { writeAuditLog } from "@/lib/admin";
import { packageInquiryStatusSchema } from "@/lib/admin-schemas";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { session, error } = await requireAdminApi({
    roles: ADMIN_DELETE_ROLES,
  });
  if (error || !session) return error;
  const { id } = await params;

  const existing = await prisma.packageInquiry.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) return jsonError("Inquiry not found", 404);

  const parsedBody = await parseJsonBody(request);
  if (!parsedBody.ok) return parsedBody.error;

  const parsed = packageInquiryStatusSchema.safeParse(parsedBody.body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid status");
  }

  const inquiry = await prisma.packageInquiry.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  await writeAuditLog({
    adminUserId: session.user.id,
    action: "PACKAGE_INQUIRY_UPDATE",
    entityType: "package_inquiry",
    entityId: inquiry.id,
    metadata: { status: inquiry.status },
  });

  return NextResponse.json({ inquiry });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { session, error } = await requireAdminApi({
    roles: ADMIN_DELETE_ROLES,
  });
  if (error || !session) return error;
  const { id } = await params;

  const existing = await prisma.packageInquiry.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) return jsonError("Inquiry not found", 404);

  await prisma.packageInquiry.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await writeAuditLog({
    adminUserId: session.user.id,
    action: "PACKAGE_INQUIRY_DELETE",
    entityType: "package_inquiry",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
