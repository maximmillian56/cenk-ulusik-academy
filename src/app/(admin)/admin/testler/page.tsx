import { requireAdmin } from '@/lib/auth'
import { listQuizzesAdmin } from '@/services/admin'
import { QuizzesListClient } from '@/features/admin/quizzes-list-client'

export default async function AdminQuizzesPage() {
  const session = await requireAdmin('/admin/testler')
  const quizzes = await listQuizzesAdmin()

  return <QuizzesListClient initialQuizzes={quizzes} isDemo={Boolean(session.isDemo)} />
}
