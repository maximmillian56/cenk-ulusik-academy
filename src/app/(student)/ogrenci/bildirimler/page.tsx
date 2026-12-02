import { requireStudent } from '@/lib/auth'
import { getNotifications } from '@/services/student'
import { NotificationsClient } from '@/features/learning/notifications-client'

export default async function StudentNotificationsPage() {
  const session = await requireStudent('/ogrenci/bildirimler')
  const notifications = await getNotifications(session.user.id, 100)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Bildirimler
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kurs güncellemeleri, duyurular ve eğitmen bildirimleriniz.
        </p>
      </div>

      <NotificationsClient initialItems={notifications} isDemo={Boolean(session.isDemo)} />
    </div>
  )
}
