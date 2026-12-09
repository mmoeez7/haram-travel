const fs = require("fs");
const path = require("path");

// cPanel leaves NODE_ENV unset. That used to boot `next dev`, which then
// crashed with "routesManifest.dataRoutes is not iterable".
if (process.env.NODE_ENV !== "development") {
  process.env.NODE_ENV = "production";
}

/**
 * Load .env* into process.env if cPanel Node selector vars did not inject.
 * Does not override keys already set by the hosting panel.
 */
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, "utf8");
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!key) continue;
    // Allow file to fill empty panel values
    if (process.env[key] != null && String(process.env[key]).trim() !== "") {
      continue;
    }
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

const envRoots = [
  __dirname,
  process.cwd(),
  path.join(process.cwd(), "haram-travel-main"),
  path.join(__dirname, ".."),
];
for (const root of envRoots) {
  loadEnvFile(path.join(root, ".env.production"));
  loadEnvFile(path.join(root, ".env.local"));
  loadEnvFile(path.join(root, ".env"));
}
console.log(
  `[smtp] cwd=${process.cwd()} __dirname=${__dirname} SMTP_HOST=${process.env.SMTP_HOST ? "set" : "missing"}`
);

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const hostname = "127.0.0.1";
const port = parseInt(process.env.PORT || "3000", 10);

if (!dev) {
  const manifestPath = path.join(__dirname, ".next", "routes-manifest.json");
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch {
    console.error(
      "Missing production build. In the app folder run: npm install --include=dev && npm run build",
    );
    process.exit(1);
  }
  if (!Array.isArray(manifest.dataRoutes)) {
    console.error(
      ".next is from next dev, not next build. Delete .next, then run: npm run build",
    );
    process.exit(1);
  }
}

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const smtpReady = Boolean(
      process.env["SMTP_HOST"]?.trim() &&
        process.env["SMTP_USER"]?.trim() &&
        process.env["SMTP_PASS"]?.trim()
    );
    console.log(
      `[smtp] env ${smtpReady ? "ready" : "MISSING"} host=${process.env["SMTP_HOST"] || "-"} user=${process.env["SMTP_USER"] || "-"} to=${process.env["INQUIRY_NOTIFY_TO"] || "-"}`
    );

    createServer((req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    }).listen(port, hostname, () => {
      console.log(`Ready on http://${hostname}:${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start Next.js server:", err);
    process.exit(1);
  });
