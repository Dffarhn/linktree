import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Mono } from "next/font/google";
import { Preferences, PreferencesScript } from "@/components/Preferences";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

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
  return (
    <html lang="id" className={`${bricolage.variable} ${dmMono.variable}`} suppressHydrationWarning>
      <body>
        <PreferencesScript />
        <Preferences />
        {children}
      </body>
    </html>
  );
}
