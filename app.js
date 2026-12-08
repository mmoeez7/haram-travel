const fs = require("fs");
const path = require("path");

// cPanel leaves NODE_ENV unset. That used to boot `next dev`, which then
// crashed with "routesManifest.dataRoutes is not iterable".
if (process.env.NODE_ENV !== "development") {
  process.env.NODE_ENV = "production";
}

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
      process.env.SMTP_HOST?.trim() &&
        process.env.SMTP_USER?.trim() &&
        process.env.SMTP_PASS?.trim()
    );
    console.log(
      `[smtp] env ${smtpReady ? "ready" : "MISSING"} host=${process.env.SMTP_HOST || "-"} user=${process.env.SMTP_USER || "-"} to=${process.env.INQUIRY_NOTIFY_TO || "-"}`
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
