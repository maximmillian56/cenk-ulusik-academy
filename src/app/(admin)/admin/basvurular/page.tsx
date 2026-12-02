import { requireAdmin } from '@/lib/auth'
import { listApplicationsAdmin } from '@/services/admin'
import { ApplicationsClient } from '@/features/admin/applications-client'

export default async function AdminApplicationsPage() {
  const session = await requireAdmin('/admin/basvurular')
  const apps = await listApplicationsAdmin()

  return <ApplicationsClient initialApps={apps} isDemo={Boolean(session.isDemo)} />
}
