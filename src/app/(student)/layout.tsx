import { StudentSidebar } from '@/components/layout/student-sidebar'
import { StudentNavbar } from '@/components/layout/student-navbar'
import { DemoBanner } from '@/components/shared/demo-banner'
import { requireStudent } from '@/lib/auth'
import { getUnreadNotificationCount } from '@/services/student'

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireStudent()
  const unreadCount = await getUnreadNotificationCount(session.user.id)

  return (
    <div className="flex min-h-screen bg-background">
      <StudentSidebar role={session.role} />
      <div className="flex-1 flex flex-col min-w-0">
        <StudentNavbar
          userName={session.profile.full_name || session.profile.email}
          userEmail={session.profile.email}
          role={session.role}
          unreadCount={unreadCount}
        />
        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto space-y-6">
          {session.isDemo && (
            <DemoBanner message="Demo Öğrenci Portalı aktif. Dersler ve testler çevrimdışı önizleme modundadır." />
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
