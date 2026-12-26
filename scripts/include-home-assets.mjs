import fs from "node:fs";
import path from "node:path";

// Next.js menulis aset ini setelah proses tracing, jadi tambahkan setelah build
// agar regenerasi ISR di Vercel tetap memiliki CSS dan font.
const root = process.cwd();
const tracePath = path.join(root, ".next", "server", "app", "lt-home", "route.js.nft.json");
const trace = JSON.parse(fs.readFileSync(tracePath, "utf8"));

function cssFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(full);
    return entry.name.endsWith(".css") ? [full] : [];
  });
}

const assets = [
  ...cssFiles(path.join(root, ".next", "static", "chunks")),
  path.join(root, ".next", "server", "next-font-manifest.json"),
];

for (const asset of assets) {
  if (!fs.existsSync(asset)) throw new Error(`Aset tidak ditemukan: ${asset}`);
}

const files = new Set(trace.files);
for (const asset of assets) {
  files.add(path.relative(path.dirname(tracePath), asset).split(path.sep).join("/"));
}

fs.writeFileSync(
  tracePath,
  JSON.stringify({
    version: trace.version,
    files: [...files],
    ...(trace.symlinks ? { symlinks: trace.symlinks } : {}),
  }),
);
