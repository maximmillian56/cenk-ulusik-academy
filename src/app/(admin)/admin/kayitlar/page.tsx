import { requireAdmin } from '@/lib/auth'
import { listCourseOptions, listEnrollmentsAdmin, listStudents } from '@/services/admin'
import { EnrollmentsClient } from '@/features/admin/enrollments-client'

export default async function AdminEnrollmentsPage() {
  const session = await requireAdmin('/admin/kayitlar')
  const [items, studentsRes, courses] = await Promise.all([
    listEnrollmentsAdmin(),
    listStudents({ page: 1 }),
    listCourseOptions(),
  ])

  return (
    <EnrollmentsClient
      initialItems={items}
      students={studentsRes.rows.map((s) => ({ id: s.id, full_name: s.full_name, email: s.email }))}
      courses={courses}
      isDemo={Boolean(session.isDemo)}
    />
  )
}
