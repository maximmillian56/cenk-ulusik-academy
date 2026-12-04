import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - api/health, sitemap.xml, robots.txt, manifest.webmanifest (health & crawler endpoints)
     * - favicon.ico & public image assets
     */
    '/((?!_next/static|_next/image|api/health|sitemap\\.xml|robots\\.txt|manifest\\.webmanifest|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
