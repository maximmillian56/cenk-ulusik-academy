import Link from 'next/link'
import { ArrowLeft, CheckCircle2, XCircle, Award } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { requireStudent } from '@/lib/auth'
import { getAttemptReview } from '@/features/learning/actions'
import { DEMO_QUIZZES } from '@/lib/demo-data'
import type { AttemptReview } from '@/types/models'

interface PageProps {
  params: Promise<{ attemptId: string }>
}

export default async function StudentAttemptReviewPage({ params }: PageProps) {
  const { attemptId } = await params
  const session = await requireStudent(`/ogrenci/sonuclarim/${attemptId}`)

  let review: AttemptReview | null = null
  let errorMsg: string | null = null

  if (session.isDemo) {
    const dq = DEMO_QUIZZES['q-a1-1']
    review = {
      hidden: false,
      score: attemptId === 'demo-att-2' ? 66.67 : 100,
      passed: attemptId !== 'demo-att-2',
      quiz_title: dq.title,
      correct_answers: attemptId === 'demo-att-2' ? 2 : 3,
      total_questions: dq.questions.length,
      items: dq.questions.map((q, idx) => {
        const wrongDemo = attemptId === 'demo-att-2' && idx === 2
        const selectedId = wrongDemo ? q.options[0].id : q.correct_option_id
        return {
          question_id: q.id,
          question_text: q.question_text,
          explanation: q.explanation,
          selected_option_id: selectedId,
          is_correct: selectedId === q.correct_option_id,
          options: q.options.map((o) => ({
            id: o.id,
            option_text: o.option_text,
            is_correct: o.id === q.correct_option_id,
          })),
        }
      }),
    }
  } else {
    const res = await getAttemptReview(attemptId)
    if (res.ok && res.data) {
      review = res.data
    } else if (!res.ok) {
      errorMsg = res.error
    }
  }

  if (!review) {
    return (
      <div className="max-w-lg mx-auto p-10 rounded-3xl border border-border/70 bg-card text-center space-y-4">
        <h1 className="font-display font-bold text-xl text-foreground">Deneme İncelemesi Bulunamadı</h1>
        <p className="text-sm text-muted-foreground">{errorMsg || 'Kayıt erişilebilir değil.'}</p>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/ogrenci/sonuclarim">Sonuçlarıma Dön</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Link
        href="/ogrenci/sonuclarim"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600"
      >
        <ArrowLeft className="h-4 w-4" /> Tüm Sonuçlara Dön
      </Link>

      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant={review.passed ? 'success' : 'destructive'}>
            {review.passed ? 'Başarılı' : 'Başarısız'}
          </Badge>
          <h1 className="font-display text-2xl font-extrabold text-foreground">
            {review.quiz_title || 'Sınav İncelemesi'}
          </h1>
          {review.total_questions ? (
            <p className="text-xs sm:text-sm text-muted-foreground">
              {review.correct_answers ?? 0} / {review.total_questions} doğru yanıt
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <Award className="h-8 w-8 text-gold-500" />
          <span className="font-display text-3xl font-black text-royal-600 dark:text-royal-400">
            %{Math.round(Number(review.score))}
          </span>
        </div>
      </div>

      {review.hidden ? (
        <div className="p-8 rounded-3xl border border-border/70 bg-muted/40 text-center text-sm text-muted-foreground">
          Bu sınavda soru-cevap anahtarı eğitmen ayarı nedeniyle gizlenmiştir.
        </div>
      ) : (
        <div className="space-y-4">
          {(review.items ?? []).map((item, idx) => {
            const selectedOpt = item.options.find((o) => o.id === item.selected_option_id)
            const correctOpt = item.options.find((o) => o.is_correct)
            return (
              <div
                key={item.question_id}
                className="p-5 sm:p-6 rounded-2xl border border-border/70 bg-card space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-sm sm:text-base text-foreground">
                    {idx + 1}. {item.question_text}
                  </p>
                  <Badge variant={item.is_correct ? 'success' : 'destructive'} className="shrink-0">
                    {item.is_correct ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Doğru
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <XCircle className="h-3.5 w-3.5" /> Yanlış
                      </span>
                    )}
                  </Badge>
                </div>

                <div className="text-xs sm:text-sm space-y-1">
                  <p className="text-muted-foreground">
                    Seçiminiz:{' '}
                    <strong className={item.is_correct ? 'text-green-600 dark:text-green-400' : 'text-destructive'}>
                      {selectedOpt?.option_text || 'Boş bırakıldı'}
                    </strong>
                  </p>
                  {!item.is_correct && correctOpt && (
                    <p className="text-muted-foreground">
                      Doğru cevap:{' '}
                      <strong className="text-green-600 dark:text-green-400">
                        {correctOpt.option_text}
                      </strong>
                    </p>
                  )}
                </div>

                {item.explanation && (
                  <p className="text-xs text-muted-foreground bg-muted/50 p-3.5 rounded-xl leading-relaxed">
                    <strong>Açıklama:</strong> {item.explanation}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
