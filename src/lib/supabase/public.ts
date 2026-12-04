import { createClient as createSupabaseClient } from '@supabase/supabase-js'

let cachedClient: ReturnType<typeof createSupabaseClient> | null = null

/**
 * Cookie-free public anon client for read-only catalog data inside Next.js `unstable_cache`.
 * Respects all public RLS policies without calling `cookies()`.
 */
export function createPublicClient() {
  if (cachedClient) return cachedClient
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  cachedClient = createSupabaseClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
  return cachedClient
}
