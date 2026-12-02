import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { safeRedirectPath } from '@/lib/authz'
import { isSupabaseConfigured } from '@/lib/env'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const type = searchParams.get('type')
  const fallback = type === 'recovery' ? '/sifre-sifirla' : '/ogrenci/panel'
  const next = safeRedirectPath(searchParams.get('next'), fallback)

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/giris?error=not_configured`)
  }

  if (code) {
    try {
      const supabase = await createClient()
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) {
        return NextResponse.redirect(`${origin}${next}`)
      }
    } catch {
      return NextResponse.redirect(`${origin}/giris?error=auth_callback_error`)
    }
  }

  return NextResponse.redirect(`${origin}/giris?error=auth_callback_error`)
}
