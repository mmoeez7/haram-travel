export type AdminRoleName = "SUPER_ADMIN" | "ADMIN" | "EDITOR";

/** Roles that may permanently delete content / PII. */
export const ADMIN_DELETE_ROLES: AdminRoleName[] = ["SUPER_ADMIN", "ADMIN"];

/** Roles that may create/update CMS content. */
export const ADMIN_WRITE_ROLES: AdminRoleName[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
];

/** Roles that may view / manage customer inquiries (PII). */
export const ADMIN_INQUIRY_ROLES: AdminRoleName[] = ["SUPER_ADMIN", "ADMIN"];

/** Roles that may open account settings (email / password). */
export const ADMIN_SETTINGS_ROLES: AdminRoleName[] = ["SUPER_ADMIN", "ADMIN"];

export function canViewInquiries(role?: string | null) {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canAccessSettings(role?: string | null) {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}
