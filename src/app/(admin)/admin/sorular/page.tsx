import { requireAdmin } from '@/lib/auth'
import { getQuizWithQuestions, listQuizzesAdmin } from '@/services/admin'
import { QuestionsClient } from '@/features/admin/questions-client'

interface PageProps {
  searchParams: Promise<{ quizId?: string }>
}

export default async function AdminQuestionsPage({ searchParams }: PageProps) {
  const session = await requireAdmin('/admin/sorular')
  const { quizId } = await searchParams
  const quizzes = await listQuizzesAdmin()
  const activeQuizId = (quizId && quizzes.some((q) => q.id === quizId) ? quizId : quizzes[0]?.id) ?? ''
  const { questions } = activeQuizId ? await getQuizWithQuestions(activeQuizId) : { questions: [] }

  return (
    <QuestionsClient
      quizzes={quizzes.map((q) => ({ id: q.id, title: q.title }))}
      selectedQuizId={activeQuizId}
      initialQuestions={questions}
      isDemo={Boolean(session.isDemo)}
    />
  )
}
