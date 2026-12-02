import { AdminSidebar } from '@/components/layout/admin-sidebar'
import { AdminNavbar } from '@/components/layout/admin-navbar'
import { DemoBanner } from '@/components/shared/demo-banner'
import { requireAdmin } from '@/lib/auth'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireAdmin()

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar role={session.role} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminNavbar
          userName={session.profile.full_name || session.profile.email}
          role={session.role}
        />
        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto space-y-6">
          {session.isDemo && (
            <DemoBanner message="Demo Yönetici Konsolu aktif. Yapılan değişiklikler çevrimdışı önizleme modundadır." />
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
