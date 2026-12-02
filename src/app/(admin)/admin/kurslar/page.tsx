import { requireAdmin } from '@/lib/auth'
import { listCoursesAdmin } from '@/services/admin'
import { CoursesListClient } from '@/features/admin/courses-list-client'

export default async function AdminCoursesPage() {
  const session = await requireAdmin('/admin/kurslar')
  const courses = await listCoursesAdmin()

  return <CoursesListClient initialCourses={courses} isDemo={Boolean(session.isDemo)} />
}
