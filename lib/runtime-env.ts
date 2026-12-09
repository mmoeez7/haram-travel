import fs from "fs";
import path from "path";

const SMTP_KEYS = [
  "SMTP_HOST",
  "SMTP_USER",
  "SMTP_PASS",
  "SMTP_PORT",
  "SMTP_SECURE",
  "INQUIRY_NOTIFY_TO",
  "INQUIRY_NOTIFY_FROM",
] as const;

let fileEnvLoaded = false;
let lastEnvFileUsed: string | null = null;

function parseEnvText(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!key) continue;
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function candidateEnvPaths() {
  const cwd = process.cwd();
  const roots = [
    cwd,
    path.resolve(cwd, ".."),
    path.resolve(cwd, "haram-travel-main"),
    path.resolve(cwd, "..", "haram-travel-main"),
  ];

  // When Next compiles routes, cwd is usually the app root; also try common cPanel homes.
  const home = process.env.HOME || process.env.HOME_DIR;
  if (home) {
    roots.push(path.join(home, "haram-travel-main"));
  }

  const files = [".env.production", ".env.local", ".env"];
  const paths: string[] = [];
  for (const root of roots) {
    for (const file of files) {
      paths.push(path.join(root, file));
    }
  }
  return paths;
}

/** Load SMTP-related keys from disk into process.env (once per process). */
export function ensureSmtpEnvFromFiles() {
  if (fileEnvLoaded) return lastEnvFileUsed;
  fileEnvLoaded = true;

  const needed = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"] as const;
  const alreadyOk = needed.every((k) => {
    const v = process.env[k];
    return typeof v === "string" && v.trim().length > 0;
  });
  if (alreadyOk) {
    lastEnvFileUsed = "(process.env)";
    return lastEnvFileUsed;
  }

  for (const filePath of candidateEnvPaths()) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const parsed = parseEnvText(fs.readFileSync(filePath, "utf8"));
      let applied = 0;
      for (const key of SMTP_KEYS) {
        const value = parsed[key]?.trim();
        if (!value) continue;
        const current = process.env[key];
        if (typeof current === "string" && current.trim().length > 0) continue;
        process.env[key] = value;
        applied += 1;
      }
      if (applied > 0 || needed.every((k) => parsed[k]?.trim())) {
        lastEnvFileUsed = filePath;
        // Apply any missing needed keys from this file
        for (const key of SMTP_KEYS) {
          const value = parsed[key]?.trim();
          if (!value) continue;
          if (!process.env[key]?.trim()) process.env[key] = value;
        }
        return lastEnvFileUsed;
      }
    } catch {
      // try next path
    }
  }

  lastEnvFileUsed = null;
  return null;
}

export function smtpEnvDebug() {
  ensureSmtpEnvFromFiles();
  return {
    cwd: process.cwd(),
    envFile: lastEnvFileUsed,
    SMTP_HOST: Boolean(process.env["SMTP_HOST"]?.trim()),
    SMTP_USER: Boolean(process.env["SMTP_USER"]?.trim()),
    SMTP_PASS: Boolean(process.env["SMTP_PASS"]?.trim()),
  };
}

/**
 * Read process.env at runtime (bracket access avoids Next.js build-time inlining).
 * Also tries loading from .env.production on disk (cPanel often does not inject panel env).
 */
export function runtimeEnv(name: string): string | undefined {
  ensureSmtpEnvFromFiles();
  const value = process.env[name];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}
