// Mengubah model/*.sculta menjadi public/model/*.glb. Jalankan: npm run model
import { execSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const sumber = import.meta.dirname;
const tujuan = join(sumber, "../public/model");
mkdirSync(tujuan, { recursive: true });
for (const f of readdirSync(sumber).filter((f) => f.endsWith(".sculta"))) {
  const hasil = join(tujuan, f.replace(".sculta", ".glb"));
  execSync(`npx -y sculta-3d@0.5.1 eval --no-strict --scene --out "${hasil}" "${join(sumber, f)}"`, {
    stdio: ["ignore", "ignore", "inherit"],
  });
  console.log("jadi:", hasil);
}
