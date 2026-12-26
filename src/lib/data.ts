import { fallbackLinks, type LinkItem } from "@/data/fallback-links";
import { BASE_LINK_COLUMNS, isAllowedUrl, LINK_COLUMNS } from "./links";
import { createPublicClient } from "./supabase/public";

export async function getPublicLinks(): Promise<LinkItem[]> {
  let links: LinkItem[];
  try {
    const supabase = createPublicClient();
    const query = (columns: string) =>
      supabase
        .from("lt_links")
        .select(columns)
        .eq("is_active", true)
        .order("position", { ascending: true })
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });

    let { data, error } = await query(LINK_COLUMNS);
    // Tetap membaca data jika migrasi terjemahan belum diterapkan.
    if (error?.code === "42703") ({ data, error } = await query(BASE_LINK_COLUMNS));
    if (error || !data) throw error ?? new Error("Data link kosong.");
    links = data as unknown as LinkItem[];
  } catch {
    links = fallbackLinks;
  }
  return links.filter((link) => link.is_active && isAllowedUrl(link.url));
}
