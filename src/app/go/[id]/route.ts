import { fallbackLinks } from "@/data/fallback-links";
import { isAllowedUrl, isUuid } from "@/lib/links";
import { createPublicClient } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

function redirect(location: string) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function hostOf(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:", "android-app:"].includes(url.protocol)) return null;
    return url.hostname.toLowerCase().slice(0, 100) || null;
  } catch {
    return null;
  }
}

async function handle(request: Request, context: Context, record: boolean) {
  const { id } = await context.params;
  if (!isUuid(id)) return redirect("/");

  let supabase: ReturnType<typeof createPublicClient> | null = null;
  let link: { url: string; is_active: boolean } | null = null;
  let unavailable = false;

  try {
    supabase = createPublicClient(2000);
    const { data, error } = await supabase
      .from("lt_links")
      .select("url, is_active")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    link = data;
  } catch {
    unavailable = true;
    link = fallbackLinks.find((item) => item.id === id.toLowerCase()) ?? null;
  }

  if (!link || !link.is_active || !isAllowedUrl(link.url)) return redirect("/");

  const userAgent = request.headers.get("user-agent") ?? "";
  const purpose = `${request.headers.get("purpose") ?? ""} ${request.headers.get("sec-purpose") ?? ""}`;
  const isPrefetch = /prefetch|prerender/i.test(purpose);

  if (
    record &&
    !unavailable &&
    supabase &&
    !/bot|crawler|spider|preview/i.test(userAgent) &&
    !isPrefetch
  ) {
    try {
      const params = new URL(request.url).searchParams;
      let referrer = hostOf(request.headers.get("referer"));
      if (params.has("ref")) {
        const forwarded = params.get("ref") ?? "";
        referrer = forwarded ? hostOf(`https://${forwarded}`) : null;
      }
      const device = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
        userAgent,
      )
        ? "mobile"
        : "desktop";

      await supabase.from("lt_clicks").insert({
        link_id: id,
        referrer_host: referrer,
        device,
      });
    } catch {
      // Kegagalan pencatatan tidak menghalangi redirect.
    }
  }

  return redirect(new URL(link.url).href);
}

export async function GET(request: Request, context: Context) {
  return handle(request, context, true);
}

export async function HEAD(request: Request, context: Context) {
  return handle(request, context, false);
}
