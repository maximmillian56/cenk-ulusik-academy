import { requireAdmin } from '@/lib/auth'
import { listCourseOptions, listLessonsAdmin, listModulesAdmin } from '@/services/admin'
import { LessonsClient } from '@/features/admin/lessons-client'

export default async function AdminLessonsPage() {
  const session = await requireAdmin('/admin/dersler')
  const [lessons, courses, modules] = await Promise.all([
    listLessonsAdmin(),
    listCourseOptions(),
    listModulesAdmin(),
  ])

  return (
    <LessonsClient
      initialLessons={lessons}
      courses={courses}
      modules={modules.map((m) => ({ id: m.id, course_id: m.course_id, title: m.title }))}
      isDemo={Boolean(session.isDemo)}
    />
  )
}
