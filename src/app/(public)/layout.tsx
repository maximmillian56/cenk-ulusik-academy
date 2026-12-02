import { PublicNavbar } from '@/components/layout/public-navbar'
import { PublicFooter } from '@/components/layout/public-footer'
import { getSession } from '@/lib/auth'
import { getPublicSiteSettings } from '@/services/catalog'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [session, settings] = await Promise.all([getSession(), getPublicSiteSettings()])
  const showDemoPortalLinks = !isSupabaseConfigured() && isDemoContentEnabled()

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar
        user={
          session
            ? {
                name: session.profile.full_name || session.profile.email,
                role: session.role,
              }
            : null
        }
        demoMode={showDemoPortalLinks}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter
        contact={settings.contact}
        showAdminLink={showDemoPortalLinks || session?.role === 'admin' || session?.role === 'teacher'}
      />
    </div>
  )
}
