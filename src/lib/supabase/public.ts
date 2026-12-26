import { createClient } from "@supabase/supabase-js";

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export function timedFetch(timeout = 3000): typeof fetch {
  return (input, init) => {
    const signal = AbortSignal.timeout(timeout);
    return fetch(input, {
      ...init,
      signal: init?.signal ? AbortSignal.any([init.signal, signal]) : signal,
    });
  };
}

export function createPublicClient(timeout = 3000) {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase belum dikonfigurasi.");
  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    db: { retry: false },
    global: { fetch: timedFetch(timeout) },
  });
}
