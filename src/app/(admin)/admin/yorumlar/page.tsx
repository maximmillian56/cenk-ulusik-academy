import { requireAdmin } from '@/lib/auth'
import { listCourseOptions, listTestimonialsAdmin } from '@/services/admin'
import { TestimonialsAdminClient } from '@/features/admin/testimonials-client'

export default async function AdminTestimonialsPage() {
  const session = await requireAdmin('/admin/yorumlar')
  const [items, courses] = await Promise.all([listTestimonialsAdmin(), listCourseOptions()])

  return (
    <TestimonialsAdminClient
      initialItems={items}
      courses={courses}
      isDemo={Boolean(session.isDemo)}
    />
  )
}
