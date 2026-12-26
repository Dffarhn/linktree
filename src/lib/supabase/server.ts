import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { getSupabaseConfig, timedFetch } from "./public";

export async function createSessionClient() {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase belum dikonfigurasi.");
  const cookieStore = await cookies();

  return createServerClient(config.url, config.key, {
    db: { retry: false },
    global: { fetch: timedFetch(5000) },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Component tidak dapat menulis cookie; proxy memperbarui sesi.
        }
      },
    },
  });
}

export const getAdmin = cache(async () => {
  if (!getSupabaseConfig()) return { status: "unavailable" as const };
  try {
    const supabase = await createSessionClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return { status: "anonymous" as const };
    const result = await supabase.rpc("lt_is_admin");
    if (result.error) return { status: "unavailable" as const };
    if (result.data !== true) return { status: "forbidden" as const };
    return { status: "admin" as const, supabase, user };
  } catch {
    return { status: "unavailable" as const };
  }
});
