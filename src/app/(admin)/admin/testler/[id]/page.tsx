import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { requireAdmin } from '@/lib/auth'
import {
  getQuizWithQuestions,
  listCourseOptions,
  listLessonOptions,
  listQuizAttempts,
} from '@/services/admin'
import { QuizFormClient } from '@/features/admin/quiz-form-client'
import { formatDate, formatDuration } from '@/lib/utils'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminEditQuizPage({ params }: PageProps) {
  const { id } = await params
  const session = await requireAdmin(`/admin/testler/${id}`)
  const [{ quiz, questions }, courses, lessons, attempts] = await Promise.all([
    getQuizWithQuestions(id),
    listCourseOptions(),
    listLessonOptions(),
    listQuizAttempts(id),
  ])

  if (!quiz) notFound()

  return (
    <div className="max-w-4xl space-y-8">
      <Link
        href="/admin/testler"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600"
      >
        <ArrowLeft className="h-4 w-4" /> Test Listesine Dön
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Testi Düzenle
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{quiz.title}</p>
        </div>
        <Button asChild variant="outline" className="rounded-xl shrink-0">
          <Link href={`/admin/sorular?quizId=${quiz.id}`}>
            <ListChecks className="h-4 w-4 mr-1.5" /> Soruları Yönet ({questions.length})
          </Link>
        </Button>
      </div>

      <QuizFormClient
        quiz={quiz}
        courses={courses}
        lessons={lessons}
        isDemo={Boolean(session.isDemo)}
      />

      {/* Attempts History for this quiz */}
      <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
        <h2 className="font-display font-bold text-lg text-foreground">
          Son Öğrenci Denemeleri ({attempts.length})
        </h2>
        {attempts.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4">Henüz bu testi çözen öğrenci yok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground border-b border-border/60">
                <tr>
                  <th className="py-2.5 pr-4">Öğrenci</th>
                  <th className="py-2.5 pr-4">Puan</th>
                  <th className="py-2.5 pr-4">Durum</th>
                  <th className="py-2.5 pr-4">Süre</th>
                  <th className="py-2.5">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-foreground">{a.student?.full_name || 'Öğrenci'}</p>
                      <p className="text-[11px] text-muted-foreground">{a.student?.email}</p>
                    </td>
                    <td className="py-3 pr-4 font-bold">%{Math.round(Number(a.score))}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={a.passed ? 'success' : 'destructive'}>
                        {a.passed ? 'Başarılı' : 'Başarısız'}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {formatDuration(a.time_spent_seconds || 0)}
                    </td>
                    <td className="py-3 text-muted-foreground">{formatDate(a.completed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
