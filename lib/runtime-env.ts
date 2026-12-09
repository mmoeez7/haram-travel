/**
 * Read process.env at runtime (bracket access avoids Next.js build-time inlining
 * of missing SMTP_* keys as undefined on cPanel).
 */
export function runtimeEnv(name: string): string | undefined {
  const value = process.env[name];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}
