import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig, timedFetch } from "@/lib/supabase/public";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config = getSupabaseConfig();

  if (config) {
    try {
      const supabase = createServerClient(config.url, config.key, {
        global: { fetch: timedFetch(5000) },
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet, headers) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            const previous = response.cookies.getAll();
            const previousHeaders = new Headers(response.headers);
            response = NextResponse.next({ request });
            previousHeaders.forEach((value, key) => {
              if (key === "cache-control" || key === "expires" || key === "pragma") {
                response.headers.set(key, value);
              }
            });
            previous.forEach((cookie) => response.cookies.set(cookie));
            cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
            Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
          },
        },
      });
      await supabase.auth.getClaims();
    } catch {
      // Pemeriksaan otorisasi tetap dilakukan di halaman dan setiap server action.
    }
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
