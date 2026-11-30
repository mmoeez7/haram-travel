import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

/** Roles that may permanently delete content / PII. */
export const ADMIN_DELETE_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN"];

/** Roles that may create/update CMS content. */
export const ADMIN_WRITE_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR"];

type RequireOptions = {
  /** If set, session role must be one of these. Missing role ⇒ Forbidden. */
  roles?: UserRole[];
  /** Re-check DB that admin is still active (default true). */
  verifyActive?: boolean;
};

export async function requireAdminApi(options: RequireOptions = {}) {
  const { roles, verifyActive = true } = options;
  const session = await auth();
  if (!session?.user?.id) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (verifyActive) {
    const admin = await prisma.adminUser.findFirst({
      where: {
        id: session.user.id,
        deletedAt: null,
        isActive: true,
      },
      select: { id: true, role: true },
    });
    if (!admin) {
      return {
        session: null,
        error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      };
    }
    session.user.role = admin.role;
  }

  if (roles?.length) {
    const role = session.user.role as UserRole | undefined;
    if (!role || !roles.includes(role)) {
      return {
        session: null,
        error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      };
    }
  }

  return { session, error: null };
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function parseJsonBody(request: Request): Promise<
  { ok: true; body: unknown } | { ok: false; error: NextResponse }
> {
  try {
    const body = await request.json();
    return { ok: true, body };
  } catch {
    return { ok: false, error: jsonError("Invalid request body") };
  }
}
