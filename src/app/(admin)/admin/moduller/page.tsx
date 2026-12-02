import { requireAdmin } from '@/lib/auth'
import { listCourseOptions, listModulesAdmin } from '@/services/admin'
import { ModulesClient } from '@/features/admin/modules-client'

export default async function AdminModulesPage() {
  const session = await requireAdmin('/admin/moduller')
  const [modules, courses] = await Promise.all([listModulesAdmin(), listCourseOptions()])

  return <ModulesClient initialModules={modules} courses={courses} isDemo={Boolean(session.isDemo)} />
}
