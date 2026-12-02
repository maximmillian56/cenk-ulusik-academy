import { requireAdmin } from '@/lib/auth'
import { listStudents } from '@/services/admin'
import { StudentsClient } from '@/features/admin/students-client'

export default async function AdminStudentsPage() {
  const session = await requireAdmin('/admin/ogrenciler')
  const { rows } = await listStudents({ page: 1 })

  return <StudentsClient initialRows={rows} isDemo={Boolean(session.isDemo)} />
}
