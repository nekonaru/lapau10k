// Checks that no sensitive file is served from a deployment.
// Usage: node scripts/check-exposed.mjs https://your-own-domain
// Only run this against a domain you own.

const base = process.argv[2];
if (!base) {
  console.error("Usage: node scripts/check-exposed.mjs https://your-own-domain");
  process.exit(1);
}

const paths = [
  "/.env",
  "/.env.local",
  "/.env.production",
  "/.env.development",
  "/.env.backup",
  "/.env.bak",
  "/.env.old",
  "/.git/config",
  "/.git/HEAD",
  "/.gitignore",
  "/.DS_Store",
  "/.vscode/settings.json",
  "/.idea/workspace.xml",
  "/backup.zip",
  "/backup.tar.gz",
  "/db.sql",
  "/dump.sql",
  "/database.sql",
  "/database.sqlite",
  "/data.db",
  "/config.json",
  "/config.yml",
  "/docker-compose.yml",
  "/.npmrc",
  "/phpinfo.php",
  "/server-status",
  "/swagger.json",
  "/openapi.json",
  "/graphql",
];

let exposed = 0;
for (const path of paths) {
  try {
    const response = await fetch(new URL(path, base), { redirect: "manual" });
    const flag = response.status === 200 ? "EXPOSED" : "";
    if (response.status === 200) exposed += 1;
    console.log(`${String(response.status).padEnd(4)} ${path} ${flag}`);
  } catch {
    console.log(`ERR  ${path}`);
  }
}

if (exposed > 0) {
  console.error(`\n${exposed} file terlihat publik. Periksa segera sebelum rilis.`);
  process.exit(1);
}
console.log("\nTidak ada file sensitif yang terbuka.");
