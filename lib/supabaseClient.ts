import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Singleton — created once on first use (client-side only)
let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      '[Supabase] Missing credentials.\n' +
      'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local\n' +
      'Get them from: Supabase Dashboard → your project → Settings → API'
    );
  }

  client = createClient(url, key);
  return client;
}

// Proxy object — every property access goes through getClient() so
// createClient() is NEVER called during Next.js static rendering (no window,
// no network), only when real browser code actually uses supabase.
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop: string) {
    return getClient()[prop as keyof SupabaseClient];
  },
});
