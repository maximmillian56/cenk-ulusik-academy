import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { areaForPath, safeRedirectPath } from '@/lib/authz'
import { isSupabaseConfigured, isDemoContentEnabled } from '@/lib/env'

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((c) => c.name.startsWith('sb-') && c.name.includes('auth-token'))
}

/**
 * Fast session gate & token refresher:
 * - Zero network round-trips for anonymous visitors on public or protected routes.
 * - Zero network round-trips when the session JWT still has > 2 minutes before expiry.
 * - Full server-verified `auth.getUser()` + DB `user_roles` checks STILL run in every
 *   protected layout (`requireAdmin` / `requireStudent`) and every Server Action (`guard`).
 */
export async function updateSession(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const area = areaForPath(pathname)

  if (!isSupabaseConfigured()) {
    if (isDemoContentEnabled()) {
      return NextResponse.next({ request })
    }
    if (area !== 'public') {
      const url = request.nextUrl.clone()
      url.pathname = '/kurulum'
      url.search = ''
      return NextResponse.redirect(url)
    }
    return NextResponse.next({ request })
  }

  // Fast path: no Supabase auth cookie -> skip network completely (0ms)
  if (!hasSupabaseAuthCookie(request)) {
    if (area !== 'public') {
      const url = request.nextUrl.clone()
      url.pathname = '/giris'
      url.search = ''
      url.searchParams.set('redirectedFrom', pathname)
      return NextResponse.redirect(url)
    }
    return NextResponse.next({ request })
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Local cookie read first (0ms) — only hit Supabase Auth over the network when token is near expiry
  let userId: string | null = null
  let needsRefresh = false
  try {
    const { data } = await supabase.auth.getSession()
    const session = data.session
    if (session?.user?.id) {
      const nowSec = Math.floor(Date.now() / 1000)
      const expiresAt = session.expires_at ?? 0
      if (expiresAt - nowSec > 120) {
        userId = session.user.id
      } else {
        needsRefresh = true
      }
    } else {
      needsRefresh = true
    }
  } catch {
    needsRefresh = true
  }

  if (needsRefresh) {
    try {
      const { data } = await supabase.auth.getUser()
      userId = data.user?.id ?? null
    } catch {
      userId = null
    }
  }

  if (area !== 'public' && !userId) {
    const url = request.nextUrl.clone()
    url.pathname = '/giris'
    url.search = ''
    url.searchParams.set('redirectedFrom', pathname)
    return NextResponse.redirect(url)
  }

  if (userId && (pathname === '/giris' || pathname === '/kayit')) {
    const target = safeRedirectPath(searchParams.get('redirectedFrom'), '/ogrenci/panel')
    const url = request.nextUrl.clone()
    url.pathname = target
    url.search = ''
    return NextResponse.redirect(url)
  }

  return response
}
