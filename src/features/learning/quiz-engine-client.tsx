'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Clock,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Send,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import {
  getAttemptReview,
  saveQuizAnswer,
  startQuiz,
  submitQuiz,
} from '@/features/learning/actions'
import { DEMO_QUIZZES } from '@/lib/demo-data'
import { formatDuration } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { AttemptReview, StudentQuizPayload } from '@/types/models'

interface QuizEngineClientProps {
  quizId: string
  isDemo: boolean
}

export function QuizEngineClient({ quizId, isDemo }: QuizEngineClientProps) {
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [payload, setPayload] = React.useState<StudentQuizPayload | null>(null)
  const [answers, setAnswers] = React.useState<Record<string, string | null>>({})
  const [currentIdx, setCurrentIdx] = React.useState(0)
  const [remainingSecs, setRemainingSecs] = React.useState<number | null>(null)
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [review, setReview] = React.useState<AttemptReview | null>(null)
  const autoSubmittedRef = React.useRef(false)

  // Load or start quiz attempt
  React.useEffect(() => {
    let active = true
    async function init() {
      setLoading(true)
      setError(null)
      if (isDemo) {
        const dq = DEMO_QUIZZES[quizId] || DEMO_QUIZZES['q-a1-1']
        const expiresAt =
          dq.time_limit_minutes > 0
            ? new Date(Date.now() + dq.time_limit_minutes * 60_000).toISOString()
            : null
        const demoPayload: StudentQuizPayload = {
          attempt_id: `demo-attempt-${Date.now()}`,
          expires_at: expiresAt,
          quiz: {
            id: dq.id,
            title: dq.title,
            description: dq.description,
            difficulty: dq.difficulty,
            time_limit_minutes: dq.time_limit_minutes,
            passing_percentage: dq.passing_percentage,
          },
          questions: dq.questions.map((q) => ({
            id: q.id,
            question_text: q.question_text,
            options: q.options,
          })),
          saved_answers: {},
        }
        if (active) {
          setPayload(demoPayload)
          setAnswers({})
          if (expiresAt) {
            setRemainingSecs(Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)))
          }
          setLoading(false)
        }
        return
      }

      const res = await startQuiz(quizId)
      if (!active) return
      if (!res.ok || !res.data) {
        setError(res.ok ? 'Test başlatılamadı.' : res.error)
        setLoading(false)
        return
      }
      setPayload(res.data)
      setAnswers(res.data.saved_answers ?? {})
      if (res.data.expires_at) {
        setRemainingSecs(
          Math.max(0, Math.floor((new Date(res.data.expires_at).getTime() - Date.now()) / 1000))
        )
      }
      setLoading(false)
    }
    void init()
    return () => {
      active = false
    }
  }, [quizId, isDemo])

  const handleSubmit = React.useCallback(async () => {
    if (!payload || submitting) return
    setConfirmOpen(false)
    setSubmitting(true)

    if (isDemo) {
      const dq = DEMO_QUIZZES[quizId] || DEMO_QUIZZES['q-a1-1']
      const items = dq.questions.map((q) => {
        const sel = answers[q.id] ?? null
        const isCorrect = sel === q.correct_option_id
        return {
          question_id: q.id,
          question_text: q.question_text,
          explanation: q.explanation,
          selected_option_id: sel,
          is_correct: isCorrect,
          options: q.options.map((o) => ({
            id: o.id,
            option_text: o.option_text,
            is_correct: o.id === q.correct_option_id,
          })),
        }
      })
      const correct = items.filter((i) => i.is_correct).length
      const score = items.length ? Math.round((correct * 10000) / items.length) / 100 : 0
      setReview({
        hidden: false,
        score,
        passed: score >= dq.passing_percentage,
        quiz_title: dq.title,
        correct_answers: correct,
        total_questions: items.length,
        items,
      })
      setSubmitting(false)
      return
    }

    const res = await submitQuiz(payload.attempt_id)
    if (!res.ok || !res.data) {
      setSubmitting(false)
      toast({
        title: 'Test Gönderilemedi',
        description: res.ok ? 'Hata oluştu.' : res.error,
        variant: 'destructive',
      })
      return
    }

    const rev = await getAttemptReview(payload.attempt_id)
    setSubmitting(false)
    if (rev.ok && rev.data) {
      setReview(rev.data)
    } else {
      setReview({
        hidden: !res.data.show_results,
        score: res.data.score,
        passed: res.data.passed,
        quiz_title: payload.quiz.title,
        correct_answers: res.data.correct_answers,
        total_questions: res.data.total_questions,
      })
    }
  }, [payload, submitting, isDemo, quizId, answers])

  // Countdown timer with automatic submit on expiry
  React.useEffect(() => {
    if (remainingSecs === null || review) return
    if (remainingSecs <= 0) {
      if (!autoSubmittedRef.current) {
        autoSubmittedRef.current = true
        toast({ title: 'Süre Doldu', description: 'Yanıtlarınız otomatik olarak gönderiliyor.' })
        void handleSubmit()
      }
      return
    }
    const timer = setInterval(() => {
      setRemainingSecs((prev) => (prev !== null ? Math.max(0, prev - 1) : null))
    }, 1000)
    return () => clearInterval(timer)
  }, [remainingSecs, review, handleSubmit])

  const handleSelectOption = async (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
    if (!isDemo && payload) {
      const res = await saveQuizAnswer(payload.attempt_id, questionId, optionId)
      if (!res.ok) {
        toast({ title: 'Cevap Kaydedilemedi', description: res.error, variant: 'destructive' })
      }
    }
  }

  if (loading) {
    return (
      <div className="p-12 rounded-3xl border border-border/70 bg-card text-center text-sm text-muted-foreground">
        Test hazırlanıyor...
      </div>
    )
  }

  if (error || !payload) {
    return (
      <div className="max-w-lg mx-auto p-10 rounded-3xl border border-destructive/30 bg-card text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
        <h1 className="font-display font-bold text-xl text-foreground">Test Başlatılamadı</h1>
        <p className="text-sm text-muted-foreground">{error || 'Test bulunamadı.'}</p>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/ogrenci/testlerim">Testlerime Dön</Link>
        </Button>
      </div>
    )
  }

  if (review) {
    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="p-8 sm:p-10 rounded-3xl border border-border/80 bg-card shadow-xl text-center space-y-5">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
              review.passed
                ? 'bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400'
                : 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
            }`}
          >
            <Award className="h-9 w-9" />
          </div>
          <div className="space-y-1">
            <Badge variant={review.passed ? 'success' : 'destructive'}>
              {review.passed ? 'Başarılı' : 'Geçme Sınırının Altında'}
            </Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground pt-1">
              {review.quiz_title || payload.quiz.title}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="p-4 rounded-2xl bg-muted/50">
              <div className="font-display text-2xl font-black text-royal-600 dark:text-royal-400">
                %{Math.round(review.score)}
              </div>
              <div className="text-xs text-muted-foreground">Puan</div>
            </div>
            <div className="p-4 rounded-2xl bg-muted/50">
              <div className="font-display text-2xl font-black text-foreground">
                {review.correct_answers ?? 0}/{review.total_questions ?? payload.questions.length}
              </div>
              <div className="text-xs text-muted-foreground">Doğru</div>
            </div>
            <div className="p-4 rounded-2xl bg-muted/50">
              <div className="font-display text-2xl font-black text-foreground">
                %{payload.quiz.passing_percentage}
              </div>
              <div className="text-xs text-muted-foreground">Baraj</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
              <Link href="/ogrenci/sonuclarim">Tüm Sonuçlarım</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl">
              <Link href="/ogrenci/testlerim">Testlere Dön</Link>
            </Button>
          </div>
        </div>

        {review.hidden ? (
          <div className="p-6 rounded-2xl border border-border/70 bg-muted/40 text-center text-sm text-muted-foreground">
            Bu test için detaylı soru-cevap incelemesi eğitmen tarafından kapalı tutulmuştur.
          </div>
        ) : (
          review.items && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl text-foreground">Soru İncelemesi</h2>
              {review.items.map((item, idx) => {
                const selectedOpt = item.options.find((o) => o.id === item.selected_option_id)
                const correctOpt = item.options.find((o) => o.is_correct)
                return (
                  <div
                    key={item.question_id}
                    className="p-5 rounded-2xl border border-border/70 bg-card space-y-2.5"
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
                        Sizin cevabınız:{' '}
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
                      <p className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-xl leading-relaxed">
                        <strong>Açıklama:</strong> {item.explanation}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )
        )}
      </div>
    )
  }

  const questions = payload.questions
  const current = questions[currentIdx]
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length
  const progressPct = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header bar */}
      <div className="p-5 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {payload.quiz.difficulty && <Badge variant="gold">{payload.quiz.difficulty}</Badge>}
            <span className="text-xs text-muted-foreground">
              Geçme barajı: %{payload.quiz.passing_percentage}
            </span>
          </div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-foreground mt-1">
            {payload.quiz.title}
          </h1>
        </div>

        {remainingSecs !== null && (
          <div
            className={`px-4 py-2 rounded-2xl font-mono font-bold text-sm inline-flex items-center gap-2 shrink-0 ${
              remainingSecs < 60
                ? 'bg-destructive/10 text-destructive'
                : 'bg-royal-50 dark:bg-royal-950 text-royal-700 dark:text-royal-300'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatDuration(remainingSecs)}</span>
          </div>
        )}
      </div>

      {/* Progress & Question Jump Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>
            Soru {currentIdx + 1} / {questions.length}
          </span>
          <span>
            {answeredCount} / {questions.length} yanıtlandı
          </span>
        </div>
        <Progress value={progressPct} className="h-2" />
        <div className="flex flex-wrap gap-1.5 pt-1">
          {questions.map((q, idx) => {
            const answered = Boolean(answers[q.id])
            const active = idx === currentIdx
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  active
                    ? 'bg-royal-600 text-white shadow'
                    : answered
                      ? 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-800'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {idx + 1}
              </button>
            )
          })}
        </div>
      </div>

      {/* Active Question Card */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-lg space-y-6">
        <h2 className="font-display text-lg sm:text-2xl font-bold text-foreground leading-snug">
          {currentIdx + 1}. {current.question_text}
        </h2>

        <div className="space-y-3" role="radiogroup" aria-label="Soru seçenekleri">
          {current.options.map((opt, oIdx) => {
            const selected = answers[current.id] === opt.id
            const letter = String.fromCharCode(65 + oIdx)
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => void handleSelectOption(current.id, opt.id)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                  selected
                    ? 'border-royal-600 bg-royal-50 dark:bg-royal-950/60 text-foreground font-semibold'
                    : 'border-border/70 bg-background hover:border-royal-400/60 text-foreground/90'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    selected ? 'bg-royal-600 text-white' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {letter}
                </span>
                <span className="text-sm sm:text-base">{opt.option_text}</span>
              </button>
            )
          })}
        </div>

        <p className="text-[11px] text-muted-foreground">
          {isDemo
            ? 'Demo modunda yanıtlarınız bu oturum boyunca geçici olarak saklanır.'
            : 'Seçtiğiniz cevaplar otomatik olarak sunucuya kaydedilir.'}
        </p>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/60">
          <Button
            type="button"
            variant="outline"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="rounded-xl"
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Önceki
          </Button>

          <div className="flex items-center gap-2.5">
            {currentIdx < questions.length - 1 ? (
              <Button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
              >
                Sonraki <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            ) : null}

            <Button
              type="button"
              variant={currentIdx === questions.length - 1 ? 'default' : 'gold'}
              onClick={() => setConfirmOpen(true)}
              className={
                currentIdx === questions.length - 1
                  ? 'bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold'
                  : 'text-navy-900 rounded-xl font-bold'
              }
            >
              <Send className="h-4 w-4 mr-1.5" /> Testi Bitir
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Testi Göndermek İstiyor musunuz?"
        description={
          answeredCount < questions.length
            ? `${questions.length - answeredCount} soruyu henüz yanıtlamadınız. Yine de testi sonlandırıp değerlendirmeye göndermek istiyor musunuz?`
            : 'Tüm soruları yanıtladınız. Testi gönderip puanınızı görmek istiyor musunuz?'
        }
        confirmLabel="Evet, Testi Bitir"
        loading={submitting}
        onConfirm={handleSubmit}
      />
    </div>
  )
}
