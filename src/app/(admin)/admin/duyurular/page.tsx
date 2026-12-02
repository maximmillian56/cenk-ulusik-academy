import { requireAdmin } from '@/lib/auth'
import { listAnnouncementsAdmin, listCourseOptions } from '@/services/admin'
import { AnnouncementsClient } from '@/features/admin/announcements-client'

export default async function AdminAnnouncementsPage() {
  const session = await requireAdmin('/admin/duyurular')
  const [items, courses] = await Promise.all([listAnnouncementsAdmin(), listCourseOptions()])

  return (
    <AnnouncementsClient
      initialItems={items}
      courses={courses}
      isDemo={Boolean(session.isDemo)}
    />
  )
}
