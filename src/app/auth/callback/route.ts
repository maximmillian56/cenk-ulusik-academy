import { NextResponse } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { safeRedirectPath } from '@/lib/authz'
import { isSupabaseConfigured } from '@/lib/env'

const VALID_HOST_RE = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/

function resolvePublicOrigin(request: Request): string {
  const { origin } = new URL(request.url)
  if (process.env.NODE_ENV === 'development') return origin

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim()
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim()
  if (forwardedHost && VALID_HOST_RE.test(forwardedHost) && !forwardedHost.startsWith('0.0.0.0')) {
    const proto = forwardedProto === 'http' || forwardedProto === 'https' ? forwardedProto : 'https'
    return `${proto}://${forwardedHost}`
  }

  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, '')
  if (configured) return configured
  return origin
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const appOrigin = resolvePublicOrigin(request)
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const fallback = type === 'recovery' ? '/sifre-sifirla' : '/ogrenci/panel'
  const next = safeRedirectPath(searchParams.get('next'), fallback)

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${appOrigin}/giris?error=not_configured`)
  }

  if (code) {
    try {
      const supabase = await createClient()
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) {
        return NextResponse.redirect(`${appOrigin}${next}`)
      }
    } catch {
      return NextResponse.redirect(`${appOrigin}/giris?error=auth_callback_error`)
    }
  }

  if (tokenHash && type) {
    try {
      const supabase = await createClient()
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as EmailOtpType,
      })
      if (!error) {
        return NextResponse.redirect(`${appOrigin}${next}`)
      }
    } catch {
      return NextResponse.redirect(`${appOrigin}/giris?error=auth_callback_error`)
    }
  }

  return NextResponse.redirect(`${appOrigin}/giris?error=auth_callback_error`)
}
