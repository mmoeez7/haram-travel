/**
 * Create or update an admin user.
 *
 * Usage:
 *   npx tsx scripts/create-admin-user.ts --email editor@example.com --password 'Secret123!' --role EDITOR --name "Content Editor"
 *
 * Roles:
 *   SUPER_ADMIN / ADMIN → full access including Inquiries
 *   EDITOR → CMS access, no Inquiries
 */
import bcrypt from "bcryptjs";
import { PrismaClient, type UserRole } from "@prisma/client";

const prisma = new PrismaClient();

function arg(flag: string) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

async function main() {
  const email = arg("--email")?.trim().toLowerCase();
  const password = arg("--password");
  const name = arg("--name")?.trim() || "Content Editor";
  const roleRaw = (arg("--role")?.trim().toUpperCase() || "EDITOR") as UserRole;
  const roles: UserRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR"];

  if (!email || !password) {
    console.error(
      "Required: --email and --password\nExample: npx tsx scripts/create-admin-user.ts --email editor@haramtravel.uk --password 'ChangeMe!' --role EDITOR"
    );
    process.exit(1);
  }
  if (!roles.includes(roleRaw)) {
    console.error(`Invalid --role. Use one of: ${roles.join(", ")}`);
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.adminUser.upsert({
    where: { email },
    update: {
      passwordHash,
      name,
      role: roleRaw,
      isActive: true,
      deletedAt: null,
    },
    create: {
      email,
      passwordHash,
      name,
      role: roleRaw,
      isActive: true,
    },
  });

  console.log(
    `OK: ${user.email} → role=${user.role} (inquiries: ${
      user.role === "EDITOR" ? "hidden" : "allowed"
    })`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
