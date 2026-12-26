export const BASE_LINK_COLUMNS =
  "id, group_name, label, description, url, position, is_featured, is_active";

export const LINK_COLUMNS = BASE_LINK_COLUMNS + ", group_name_en, label_en, description_en";

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function isAllowedUrl(value: string): boolean {
  if (/[\u0000-\u0020\u007f]/.test(value)) return false;
  try {
    if (value.startsWith("https://")) {
      const url = new URL(value);
      return url.protocol === "https:" && Boolean(url.hostname);
    }
    if (value.startsWith("mailto:")) {
      const url = new URL(value);
      return url.protocol === "mailto:" && url.pathname.length > 0;
    }
  } catch {
    return false;
  }
  return false;
}

export type IconKind =
  | "instagram"
  | "github"
  | "linkedin"
  | "maps"
  | "tiktok"
  | "portfolio"
  | "article"
  | "generic";

export function getIconKind(value: string): IconKind {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const matches = (domain: string) => host === domain || host.endsWith(`.${domain}`);
    if (matches("instagram.com")) return "instagram";
    if (matches("github.com")) return "github";
    if (matches("linkedin.com")) return "linkedin";
    if (matches("tiktok.com")) return "tiktok";
    if (
      matches("maps.google.com") ||
      host === "maps.app.goo.gl" ||
      ((/(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host)) &&
        (url.pathname === "/maps" || url.pathname.startsWith("/maps/"))) ||
      (host === "goo.gl" && url.pathname.startsWith("/maps"))
    ) {
      return "maps";
    }
    if (matches("daffaraihan.my.id") && (host === "daffaraihan.my.id" || host === "www.daffaraihan.my.id")) {
      if (url.pathname === "/") return "portfolio";
      if (url.pathname === "/articles" || url.pathname.startsWith("/articles/")) return "article";
    }
  } catch {
    // mailto: dan URL lain memakai ikon umum.
  }
  return "generic";
}
