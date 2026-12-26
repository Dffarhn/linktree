import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import Home from "../page";
import RootLayout, { metadata } from "../layout";
import { Preferences, PreferencesScript } from "@/components/Preferences";

export const revalidate = 60;

async function findStyles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return findStyles(full);
      return entry.name.endsWith(".css") ? [full] : [];
    }),
  );
  return files.flat();
}

async function getAssets() {
  const root = path.join(process.cwd(), ".next");
  const staticDir = path.join(root, "static");
  const styles: string[] = [];

  for (const file of await findStyles(staticDir)) {
    const css = await readFile(file, "utf8");
    if (css.includes("@font-face") && css.includes(".hero{")) {
      styles.push("/_next/static/" + path.relative(staticDir, file).split(path.sep).join("/"));
    }
  }
  if (styles.length === 0) throw new Error("CSS halaman utama tidak ditemukan.");

  const manifest = JSON.parse(
    await readFile(path.join(root, "server", "next-font-manifest.json"), "utf8"),
  ) as { app: Record<string, string[]> };
  const fonts = [
    ...new Set(
      Object.entries(manifest.app)
        .filter(([key]) => key.endsWith("/src/app/page"))
        .flatMap(([, files]) => files),
    ),
  ].map((file) => `/_next/${file}`);

  return { styles, fonts };
}

export async function GET() {
  const require = createRequire(path.join(process.cwd(), "package.json"));
  const { renderToStaticMarkup } = require("react-dom/server") as typeof import("react-dom/server");
  const [{ styles, fonts }, home] = await Promise.all([getAssets(), Home()]);

  const title = String(metadata.title);
  const description = metadata.description ?? "";
  const site = "https://linktree.daffaraihan.my.id";
  const image = `${site}/opengraph-image`;
  const imageAlt = "Daffa Raihan · Links — Untangle it. Then ship it.";

  const head = (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      {fonts.map((font) => (
        <link key={font} rel="preload" href={font} as="font" type="font/woff2" crossOrigin="" />
      ))}
      {styles.map((style) => (
        <link key={style} rel="stylesheet" href={style} />
      ))}
      <meta name="next-size-adjust" content="" />
      <meta name="theme-color" content="#f2f0e8" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#0e0f0c" media="(prefers-color-scheme: dark)" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="application-name" content={title} />
      <link rel="author" href="https://www.daffaraihan.my.id" />
      <meta name="author" content="Daffa Raihan" />
      <link rel="canonical" href={site} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={site} />
      <meta property="og:site_name" content="Daffa Raihan" />
      <meta property="og:locale" content="id_ID" />
      <meta property="og:image" content={image} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:type" content="image/png" />
      <meta name="twitter:image:width" content="1200" />
      <meta name="twitter:image:height" content="630" />
      <meta name="twitter:image:alt" content={imageAlt} />
      <link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any" />
    </>
  );

  const layout = RootLayout({ children: home });
  const html =
    "<!DOCTYPE html>" +
    renderToStaticMarkup(
      <html lang="id" className={layout.props.className}>
        <head>{head}</head>
        <body>
          <PreferencesScript />
          <Preferences />
          {home}
        </body>
      </html>,
    );

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
