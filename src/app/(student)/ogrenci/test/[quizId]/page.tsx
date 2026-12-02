import { requireStudent } from '@/lib/auth'
import { QuizEngineClient } from '@/features/learning/quiz-engine-client'

interface PageProps {
  params: Promise<{ quizId: string }>
}

export default async function StudentTakeQuizPage({ params }: PageProps) {
  const { quizId } = await params
  const session = await requireStudent(`/ogrenci/test/${quizId}`)

  return <QuizEngineClient quizId={quizId} isDemo={Boolean(session.isDemo)} />
}
