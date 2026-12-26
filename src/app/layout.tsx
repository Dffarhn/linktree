import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { Preferences, PreferencesScript } from "@/components/Preferences";
import { fontPreloads } from "@/lib/fonts";
import "./fonts.css";
import "./globals.css";

const title = "Daffa Raihan · Links";
const description =
  "Daffa Raihan, full-stack developer. Web, backend, dan produk yang dipakai orang.";

export const metadata: Metadata = {
  metadataBase: new URL("https://linktree.daffaraihan.my.id"),
  title,
  description,
  applicationName: "Daffa Raihan · Links",
  authors: [{ name: "Daffa Raihan", url: "https://www.daffaraihan.my.id" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://linktree.daffaraihan.my.id",
    siteName: "Daffa Raihan",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f0e8" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f0c" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  for (const font of fontPreloads) {
    preload(font, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <PreferencesScript />
        <Preferences />
        {children}
      </body>
    </html>
  );
}
