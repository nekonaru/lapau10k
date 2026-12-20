import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const port = process.env.SMOKE_PORT ?? "3111";
const base = `http://127.0.0.1:${port}`;
const isWindows = process.platform === "win32";
const nextBin = path.join("node_modules", "next", "dist", "bin", "next");

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: "inherit" });
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`next exited with ${code}`)),
    );
  });
}

async function waitFor(url, timeoutMs = 90_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // server not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`Server tidak siap di ${url}`);
}

if (!existsSync(".next/BUILD_ID")) {
  console.log("Belum ada build, menjalankan next build...");
  await run([nextBin, "build"]);
}

const server = spawn(process.execPath, [nextBin, "start", "-p", port], {
  stdio: "inherit",
});

function stop() {
  if (isWindows) {
    spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"]);
  } else {
    server.kill("SIGTERM");
  }
}

try {
  await waitFor(`${base}/`);

  const home = await fetch(`${base}/`);
  const requiredHeaders = [
    "content-security-policy",
    "strict-transport-security",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
  ];
  for (const header of requiredHeaders) {
    if (!home.headers.get(header)) throw new Error(`Header ${header} tidak ada`);
  }
  if (home.headers.get("x-powered-by")) throw new Error("X-Powered-By masih dikirim");
  console.log("ok security headers");

  const paths = [
    "/",
    "/katalog",
    "/katalog?kategori=minuman",
    "/keranjang",
    "/checkout",
    "/jadi-mitra",
    "/tentang",
    "/pesanan",
    "/admin/login",
    "/admin/lupa-password",
    "/admin/reset-password",
    "/robots.txt",
    "/sitemap.xml",
    "/opengraph-image",
  ];
  for (const page of paths) {
    const response = await fetch(`${base}${page}`);
    if (!response.ok) throw new Error(`${page} mengembalikan ${response.status}`);
    console.log(`ok ${page} (${response.status})`);
  }

  const katalog = await (await fetch(`${base}/katalog`)).text();
  const productLink = katalog.match(/href="\/produk\/([a-z0-9-]+)"/);
  if (productLink) {
    const response = await fetch(`${base}/produk/${productLink[1]}`);
    if (!response.ok) {
      throw new Error(`/produk/${productLink[1]} mengembalikan ${response.status}`);
    }
    console.log(`ok /produk/${productLink[1]} (${response.status})`);
  } else {
    console.log("skip detail produk (katalog kosong)");
  }

  const sensitive = ["/.env", "/.env.local", "/.git/config", "/backup.zip", "/db.sql"];
  for (const path of sensitive) {
    const response = await fetch(`${base}${path}`);
    if (response.status === 200) throw new Error(`${path} terbuka untuk publik`);
    console.log(`ok ${path} tertutup (${response.status})`);
  }
  console.log("Smoke test lulus.");
} finally {
  stop();
}
